// ============================================================================
// ANVAYA NĀDU — CENTRALIZED SERVER CONFIGURATION
// ============================================================================
export const SERVER_CONFIG = {
  port: Number(process.env.PORT) || 3000,
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  serviceName: 'anvaya-nadu',
  serviceVersion: '1.0.0',
  geminiModel: 'gemini-3.5-flash-lite',
  geminiChatModel: 'gemini-3.5-flash-lite',
  geminiTimeoutMs: Math.max(10000, Number(process.env.GEMINI_TIMEOUT_MS) || 35000),
  jsonBodyLimit: '256kb',
  rateLimit: {
    windowMs: 60 * 1000,
    apiMax: Math.max(30, Number(process.env.API_RATE_LIMIT_MAX) || 120),
    aiMax: Math.max(5, Number(process.env.AI_RATE_LIMIT_MAX) || 20)
  }
};

export function isGeminiConfigured() {
  return Boolean((process.env.GEMINI_API_KEY || '').trim());
}

export function isMapsConfigured() {
  return Boolean((process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim());
}
