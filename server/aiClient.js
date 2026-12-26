// ============================================================================
// ANVAYA NĀDU — SHARED GEMINI AI CLIENT, JSON EXTRACTION & ERROR NORMALIZATION
// ============================================================================
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { SERVER_CONFIG } from './config.js';

export const GEMINI_MODEL = SERVER_CONFIG.geminiModel;
export const GEMINI_CHAT_MODEL = SERVER_CONFIG.geminiChatModel;
export { ThinkingLevel };

let cachedClient = null;
let cachedApiKey = '';

export function getAIClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

function isTransientGeminiError(err) {
  const status = Number(err?.statusCode || err?.status) || 0;
  const msg = String(err?.message || '').toUpperCase();
  if (status === 503 || status === 500) return true;
  return (
    msg.includes('"CODE":503') ||
    msg.includes('"CODE": 503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('HIGH DEMAND') ||
    msg.includes('OVERLOADED') ||
    msg.includes('TRY AGAIN LATER') ||
    msg.includes('INTERNAL')
  );
}

function delay(ms) {
  return new Promise((resolve) => {
    const t = setTimeout(resolve, ms);
    if (typeof t?.unref === 'function') t.unref();
  });
}

export async function generateWithTimeout(requestConfig, timeoutMs = SERVER_CONFIG.geminiTimeoutMs) {
  const ai = getAIClient();
  const { model, ...rest } = requestConfig;
  const deadline = Date.now() + timeoutMs;
  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 1000) {
      const err = new Error('The AI service timed out while preparing a response. Please try again.');
      err.statusCode = 504;
      err.code = 'UPSTREAM_TIMEOUT';
      throw err;
    }

    let timerId = null;
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        const err = new Error('The AI service timed out while preparing a response. Please try again.');
        err.statusCode = 504;
        err.code = 'UPSTREAM_TIMEOUT';
        reject(err);
      }, remainingMs);
      if (typeof timerId?.unref === 'function') {
        timerId.unref();
      }
    });

    try {
      return await Promise.race([
        ai.models.generateContent({
          model: model || GEMINI_MODEL,
          ...rest
        }),
        timeoutPromise
      ]);
    } catch (err) {
      lastError = err;
      if (err?.code === 'UPSTREAM_TIMEOUT' || attempt >= maxAttempts || !isTransientGeminiError(err)) {
        throw err;
      }
      const backoffMs = 550 * attempt;
      if (deadline - Date.now() <= backoffMs + 1500) {
        throw err;
      }
      await delay(backoffMs);
    } finally {
      if (timerId) clearTimeout(timerId);
    }
  }

  throw lastError;
}

/**
 * Safely parses JSON from model text even if surrounded by markdown code fences
 * or extra prose before/after the JSON payload. Never throws.
 */
export function parseModelJson(rawText) {
  const raw = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!raw) {
    return { ok: false, cleanedText: '' };
  }

  try {
    return { ok: true, value: JSON.parse(raw), cleanedText: raw };
  } catch {
    // Continue to code-fence unwrapping and balanced bracket extraction
  }

  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const unwrapped = fenceMatch ? fenceMatch[1].trim() : raw;

  try {
    return { ok: true, value: JSON.parse(unwrapped), cleanedText: unwrapped };
  } catch {
    // Scan for first balanced {...} or [...] block ignoring prose outside JSON
  }

  for (let start = 0; start < unwrapped.length; start += 1) {
    const opener = unwrapped[start];
    if (opener !== '{' && opener !== '[') continue;
    const closer = opener === '{' ? '}' : ']';

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < unwrapped.length; i += 1) {
      const ch = unwrapped[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (inString) {
        if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === opener) {
        depth += 1;
      } else if (ch === closer) {
        depth -= 1;
        if (depth === 0) {
          const candidate = unwrapped.slice(start, i + 1);
          try {
            return { ok: true, value: JSON.parse(candidate), cleanedText: candidate };
          } catch {
            break;
          }
        }
      }
    }
  }

  return { ok: false, cleanedText: unwrapped };
}

export function normalizeGeminiError(err) {
  const status = Number(err?.statusCode || err?.status) || 500;
  const rawMessage = String(err?.message || 'Unexpected server error.');

  if (err?.code === 'MISSING_API_KEY') {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      error: 'This AI feature requires GEMINI_API_KEY to be configured on the server.'
    };
  }

  if (err?.code === 'UPSTREAM_TIMEOUT') {
    return {
      status: 504,
      code: 'UPSTREAM_TIMEOUT',
      error: 'The AI service took too long to respond. Please try again.'
    };
  }

  if (err?.code === 'EMPTY_RESPONSE' || err?.code === 'INVALID_JSON' || err?.code === 'INCOMPLETE_ITINERARY') {
    return {
      status: 502,
      code: err.code,
      error: rawMessage
    };
  }

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: status === 403 ? 403 : 400,
      code: 'INVALID_API_KEY',
      error: 'AI service access was denied. Verify that GEMINI_API_KEY is valid.'
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.toLowerCase().includes('quota')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      error: 'The AI service is temporarily rate-limited. Please wait a moment and try again.'
    };
  }

  if (
    status === 503 ||
    rawMessage.includes('UNAVAILABLE') ||
    rawMessage.toLowerCase().includes('high demand') ||
    rawMessage.toLowerCase().includes('overloaded')
  ) {
    return {
      status: 503,
      code: 'SERVICE_BUSY',
      error: 'The AI service is temporarily busy with high demand. Please try again in a few seconds.'
    };
  }

  return {
    status: 502,
    code: typeof err?.code === 'string' && err.code ? err.code : 'UPSTREAM_ERROR',
    error: 'Unable to complete the AI request right now. Please try again in a moment.'
  };
}
