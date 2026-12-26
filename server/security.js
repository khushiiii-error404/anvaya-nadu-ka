// ============================================================================
// ANVAYA NĀDU — PRODUCTION SECURITY, CACHING, LOGGING & RATE-LIMIT MIDDLEWARE
// ============================================================================
import crypto from 'crypto';
import path from 'path';

const LONG_CACHE_EXTENSIONS = new Set([
  '.glb',
  '.gltf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.svg',
  '.woff',
  '.woff2',
  '.ico'
]);

const MEDIUM_CACHE_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.wasm'
]);

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  // Do NOT emit X-Frame-Options so embedded preview iframes render reliably.
  next();
}

export function apiCorsGuard(req, res, next) {
  res.setHeader('Vary', 'Origin');
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';

  if (origin) {
    const requestHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    let originHost = '';
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      return res.status(403).json({
        error: 'Invalid request origin.',
        code: 'INVALID_ORIGIN_HEADER'
      });
    }

    const isSameHost = Boolean(requestHost && originHost === requestHost);
    if (!isSameHost && req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      return res.status(403).json({
        error: 'Cross-origin write requests are not permitted.',
        code: 'CORS_ORIGIN_DENIED'
      });
    }

    if (isSameHost) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
}

export function cacheControlPolicy(req, res, next) {
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return next();
  }

  const ext = path.extname(req.path).toLowerCase();
  if (LONG_CACHE_EXTENSIONS.has(ext)) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  } else if (MEDIUM_CACHE_EXTENSIONS.has(ext)) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  } else {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }

  next();
}

export function requestLogger(req, res, next) {
  const requestId = crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startMs = Date.now();
  res.on('finish', () => {
    const isApi = req.path.startsWith('/api/');
    if (!isApi && res.statusCode < 500) return;

    const durationMs = Date.now() - startMs;
    const entry = JSON.stringify({
      ts: new Date().toISOString(),
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs
    });
    if (res.statusCode >= 500) {
      console.error(entry);
    } else {
      console.info(entry);
    }
  });

  next();
}

export function createRateLimiter({
  windowMs = 60 * 1000,
  max = 60,
  keyPrefix = 'api',
  message = 'Too many requests. Please wait a moment and try again.'
} = {}) {
  const hits = new Map();

  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }, Math.max(30000, windowMs));

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${clientIp}`;

    let record = hits.get(key);
    if (!record || now >= record.resetAt) {
      record = { count: 0, resetAt: now + windowMs };
      hits.set(key, record);
    }

    record.count += 1;
    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));

    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(resetSeconds));

    if (record.count > max) {
      res.setHeader('Retry-After', String(resetSeconds));
      return res.status(429).json({
        error: message,
        code: 'RATE_LIMITED',
        retryAfterSeconds: resetSeconds
      });
    }

    next();
  };
}

export function requireJsonObject(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      error: 'Request body must be a JSON object.',
      code: 'INVALID_BODY'
    });
  }
  next();
}

export function jsonSyntaxErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Malformed JSON in request body.',
      code: 'INVALID_JSON_BODY'
    });
  }
  next(err);
}
