import compression from 'compression';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { DESTINATIONS, MONUMENTS } from './catalog.js';
import { SERVER_CONFIG, isGeminiConfigured, isMapsConfigured } from './server/config.js';
import { retrieveHeritageContext, getKnowledgeBaseSummary, KNOWLEDGE_BASE } from './server/knowledgeBase.js';
import { generateGroundedHeritageAnswer, normalizeGeminiError } from './server/gemini.js';
import { validateTripInput, generateAITripPlan } from './server/tripPlanner.js';
import { validateStoryInput, generateStoryNarration } from './server/stories.js';
import { generateTripPdfBuffer, buildTripPdfFilename } from './server/pdfExporter.js';
import {
  securityHeaders,
  apiCorsGuard,
  cacheControlPolicy,
  requestLogger,
  createRateLimiter,
  requireJsonObject,
  jsonSyntaxErrorHandler
} from './server/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME_TYPES = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4'
};

const BLOCKED_FILENAMES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'bun.lock',
  'metadata.json',
  'README.md',
  'readme.md',
  'firebase-blueprint.json',
  'firestore.rules'
]);

const BLOCKED_PREFIXES = ['/server', '/tests', '/node_modules'];

const VALID_SLUG_RE = /^[a-z0-9-]{1,64}$/;

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Response compression & production headers
  app.use(compression());
  app.use(securityHeaders);
  app.use(requestLogger);
  app.use(cacheControlPolicy);

  // Rate limiters
  const generalApiLimiter = createRateLimiter({
    windowMs: SERVER_CONFIG.rateLimit.windowMs,
    max: SERVER_CONFIG.rateLimit.apiMax,
    keyPrefix: 'api',
    message: 'Too many API requests from your connection. Please pause briefly and try again.'
  });

  const aiRateLimiter = createRateLimiter({
    windowMs: SERVER_CONFIG.rateLimit.windowMs,
    max: SERVER_CONFIG.rateLimit.aiMax,
    keyPrefix: 'ai',
    message: 'AI rate limit reached. Please wait a few seconds before sending another AI request.'
  });

  // Same-origin / CORS guard & body parser for API routes
  app.use('/api', apiCorsGuard);
  app.use('/api', generalApiLimiter);
  app.use(express.json({ limit: SERVER_CONFIG.jsonBodyLimit }));
  app.use(jsonSyntaxErrorHandler);

  // ==========================================================================
  // HEALTH & READINESS ENDPOINTS
  // ==========================================================================
  const buildHealthPayload = () => ({
    ok: true,
    service: SERVER_CONFIG.serviceName,
    version: SERVER_CONFIG.serviceVersion,
    environment: SERVER_CONFIG.nodeEnv,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    catalog: {
      destinations: DESTINATIONS.length,
      monuments: MONUMENTS.length,
      threeDReadyMonuments: MONUMENTS.filter((m) => m.modelStatus === 'available').length,
      knowledgeSources: KNOWLEDGE_BASE.length
    },
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      mapsConfigured: isMapsConfigured()
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json(buildHealthPayload());
  });

  app.get('/api/ready', (_req, res) => {
    res.json(buildHealthPayload());
  });

  // ==========================================================================
  // CATALOG REST ENDPOINTS
  // ==========================================================================
  app.get('/api/catalog', (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase().slice(0, 80) : '';
    const seniorOnly = req.query.seniorFriendly === 'true';

    const destinations = DESTINATIONS.filter((dest) => {
      if (region && dest.region.toLowerCase() !== region.toLowerCase()) return false;
      if (seniorOnly && dest.accessibility?.seniorRating !== 'high') return false;
      if (search) {
        const haystack = `${dest.name} ${dest.kannadaName} ${dest.district} ${dest.traditionName} ${dest.description}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const slugSet = new Set(destinations.map((d) => d.slug));
    const monuments = MONUMENTS.filter((m) => slugSet.has(m.destinationSlug));

    res.json({
      count: destinations.length,
      monumentCount: monuments.length,
      destinations,
      monuments
    });
  });

  app.get('/api/catalog/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!VALID_SLUG_RE.test(slug)) {
      return res.status(400).json({ error: 'Invalid heritage destination slug.', code: 'INVALID_SLUG' });
    }

    const destination = DESTINATIONS.find((d) => d.slug === slug);
    if (!destination) {
      return res.status(404).json({ error: 'Heritage destination not found.', code: 'DESTINATION_NOT_FOUND' });
    }

    const monuments = MONUMENTS.filter((m) => m.destinationSlug === slug);
    const archiveSummary = getKnowledgeBaseSummary(slug);

    return res.json({
      destination,
      monuments,
      archiveSources: archiveSummary.sources.filter((s) => s.siteSlug === slug)
    });
  });

  // ==========================================================================
  // MODULE 1 API: AI HERITAGE GUIDE (RAG + GEMINI)
  // ==========================================================================
  app.get('/api/heritage-guide/sources', (req, res) => {
    const siteSlug = typeof req.query.site === 'string' ? req.query.site.trim().toLowerCase().slice(0, 64) : null;
    res.json(getKnowledgeBaseSummary(siteSlug));
  });

  // ==========================================================================
  // MODULE 2 API: INTERACTIVE KARNATAKA MAP CONFIGURATION
  // ==========================================================================
  app.get('/api/maps/config', (_req, res) => {
    const apiKey = (process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
    res.json({
      configured: Boolean(apiKey),
      apiKey,
      mapId: 'DEMO_MAP_ID',
      region: 'IN',
      language: 'en'
    });
  });

  app.post('/api/heritage-guide/ask', aiRateLimiter, requireJsonObject, async (req, res) => {
    try {
      const body = req.body;
      const question = typeof body.question === 'string' ? body.question.trim() : '';

      if (!question) {
        return res.status(400).json({ error: 'Please enter a heritage question.', code: 'EMPTY_QUESTION' });
      }
      if (question.length > 1200) {
        return res.status(400).json({ error: 'Please keep your message under 1200 characters.', code: 'QUESTION_TOO_LONG' });
      }

      const rawSite = typeof body.siteSlug === 'string' ? body.siteSlug.trim().toLowerCase() : '';
      const rawMonument = typeof body.monumentSlug === 'string' ? body.monumentSlug.trim().toLowerCase() : '';
      const siteSlug = rawSite && VALID_SLUG_RE.test(rawSite) ? rawSite : null;
      const monumentSlug = rawMonument && VALID_SLUG_RE.test(rawMonument) ? rawMonument : null;
      const siteLabel = typeof body.siteLabel === 'string' && body.siteLabel.trim() ? body.siteLabel.trim().slice(0, 80) : 'All Karnataka';
      const monumentLabel = typeof body.monumentLabel === 'string' && body.monumentLabel.trim() ? body.monumentLabel.trim().slice(0, 100) : null;
      const allowedModes = new Set(['balanced', 'simple', 'four-hour']);
      const mode = allowedModes.has(body.mode) ? body.mode : 'balanced';

      const history = Array.isArray(body.history)
        ? body.history
            .slice(-8)
            .filter((item) => item && typeof item === 'object' && typeof item.text === 'string')
            .map((item) => ({
              role: item.role === 'guide' ? 'guide' : 'user',
              text: item.text.trim().slice(0, 500)
            }))
        : [];

      const retrievedSources = retrieveHeritageContext({
        query: question,
        siteSlug,
        monumentSlug,
        mode,
        topK: 4
      });

      const result = await generateGroundedHeritageAnswer({
        question,
        retrievedSources,
        siteLabel,
        monumentLabel,
        mode,
        history
      });

      return res.json({
        ...result,
        mode,
        context: {
          siteSlug: siteSlug || 'all',
          siteLabel,
          monumentSlug,
          monumentLabel
        },
        sources: retrievedSources.map((src) => ({
          refId: src.refId,
          id: src.id,
          title: src.title,
          siteSlug: src.siteSlug,
          siteName: src.siteName,
          dynasty: src.dynasty,
          period: src.period,
          category: src.category,
          sourceRef: src.sourceRef,
          summary: src.summary,
          relatedRoute: src.relatedRoute,
          relatedLabel: src.relatedLabel,
          relevance: src.relevance,
          cited: result.citedSourceIds.includes(src.refId)
        }))
      });
    } catch (err) {
      const normalized = normalizeGeminiError(err);
      if (err?.code === 'MISSING_API_KEY') {
        console.warn(`[${req.requestId}] AI Heritage Guide skipped: GEMINI_API_KEY is not configured.`);
      } else {
        console.error(`[${req.requestId}] AI Heritage Guide error:`, err?.message || err);
      }
      return res.status(normalized.status).json({
        error: normalized.error,
        code: normalized.code,
        requestId: req.requestId
      });
    }
  });

  // ==========================================================================
  // MODULE 4 API: AI TRAVEL ROADMAP & BUDGET PLANNER
  // ==========================================================================
  app.post('/api/trip-planner/generate', aiRateLimiter, requireJsonObject, async (req, res) => {
    try {
      const validated = validateTripInput(req.body);
      if (validated.error) {
        return res.status(400).json({ error: validated.error, code: validated.code });
      }

      const plan = await generateAITripPlan(validated.value);
      return res.json(plan);
    } catch (err) {
      const normalized = normalizeGeminiError(err);
      if (err?.code === 'MISSING_API_KEY') {
        console.warn(`[${req.requestId}] AI Trip Planner skipped: GEMINI_API_KEY is not configured.`);
      } else {
        console.error(`[${req.requestId}] AI Trip Planner error:`, err?.message || err);
      }
      return res.status(normalized.status).json({
        error: normalized.error,
        code: normalized.code,
        requestId: req.requestId
      });
    }
  });

  app.post('/api/trip-planner/pdf', requireJsonObject, async (req, res) => {
    try {
      const pdfBuffer = await generateTripPdfBuffer({
        plan: req.body?.plan,
        budgetDraft: req.body?.budgetDraft
      });
      const filename = buildTripPdfFilename(req.body?.plan);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).send(pdfBuffer);
    } catch (err) {
      console.error(`[${req.requestId}] PDF export error:`, err?.message || err);
      return res.status(500).json({
        error: 'Could not generate the itinerary PDF. Please try again.',
        code: 'PDF_EXPORT_FAILED',
        requestId: req.requestId
      });
    }
  });

  // ==========================================================================
  // MODULE 5 API: HERITAGE STORIES (5-CHAPTER AUDIO NARRATION GENERATOR)
  // ==========================================================================
  app.post('/api/stories/generate', aiRateLimiter, requireJsonObject, async (req, res) => {
    try {
      const validated = validateStoryInput(req.body);
      if (validated.error) {
        return res.status(400).json({ error: validated.error, code: validated.code });
      }

      const edition = await generateStoryNarration(validated.value);
      return res.json(edition);
    } catch (err) {
      const normalized = normalizeGeminiError(err);
      if (err?.code === 'MISSING_API_KEY') {
        console.warn(`[${req.requestId}] Heritage Stories AI skipped: GEMINI_API_KEY is not configured.`);
      } else {
        console.error(`[${req.requestId}] Heritage Stories AI error:`, err?.message || err);
      }
      return res.status(normalized.status).json({
        error: normalized.error,
        code: normalized.code,
        requestId: req.requestId
      });
    }
  });

  // Explicit 404 JSON response for unmatched /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: 'API endpoint not found.',
      code: 'NOT_FOUND'
    });
  });

  // Protect server internals, tests, dotfiles, and manifests from static serving
  app.use((req, res, next) => {
    const reqPath = req.path;
    const lowerPath = reqPath.toLowerCase();
    const base = path.basename(reqPath);

    const hasDotSegment = reqPath.split('/').some((seg) => seg.startsWith('.') && seg.length > 0);
    const hasBlockedPrefix = BLOCKED_PREFIXES.some((prefix) => lowerPath === prefix || lowerPath.startsWith(`${prefix}/`));

    if (hasDotSegment || hasBlockedPrefix || BLOCKED_FILENAMES.has(base)) {
      return res.status(404).end();
    }
    next();
  });

  // Serve static assets from project root with proper 3D/media MIME types
  app.use(
    express.static(__dirname, {
      index: 'index.html',
      dotfiles: 'deny',
      etag: true,
      setHeaders: (res, filePath) => {
        const ext = path.extname(filePath).toLowerCase();
        if (MIME_TYPES[ext]) {
          res.setHeader('Content-Type', MIME_TYPES[ext]);
        }
      }
    })
  );

  // Fallback to index.html only for extension-less GET SPA routes
  app.use((req, res) => {
    if (req.method === 'GET' && !path.extname(req.path)) {
      return res.sendFile(path.join(__dirname, 'index.html'));
    }
    return res.status(404).end();
  });

  // Final unexpected error handler
  app.use((err, req, res, _next) => {
    console.error(`[${req.requestId || 'unknown'}] Unhandled Express error:`, err?.message || err);
    if (req.path.startsWith('/api')) {
      return res.status(500).json({
        error: 'An unexpected internal error occurred.',
        code: 'INTERNAL_ERROR',
        requestId: req.requestId
      });
    }
    return res.status(500).send('Internal Server Error');
  });

  return app;
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isEntrypoint) {
  const app = createApp();
  const server = app.listen(SERVER_CONFIG.port, SERVER_CONFIG.host, () => {
    console.log(
      `Anvaya Nādu server (${SERVER_CONFIG.nodeEnv}) listening on http://${SERVER_CONFIG.host}:${SERVER_CONFIG.port}`
    );
  });

  let isShuttingDown = false;
  const shutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`Received ${signal}. Gracefully shutting down HTTP server...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out; forcing exit.');
      process.exit(1);
    }, 10000);
    if (typeof forceExitTimer.unref === 'function') {
      forceExitTimer.unref();
    }

    server.close((err) => {
      clearTimeout(forceExitTimer);
      if (err) {
        console.error('Error closing HTTP server:', err);
        process.exit(1);
      }
      console.log('HTTP server closed cleanly.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    shutdown('uncaughtException');
  });
}
