// ============================================================================
// ANVAYA NĀDU — FAST, CONVERSATIONAL GEMINI AI HERITAGE ASSISTANT
// ============================================================================
import { Type } from '@google/genai';
import {
  GEMINI_CHAT_MODEL,
  ThinkingLevel,
  generateWithTimeout,
  parseModelJson,
  normalizeGeminiError
} from './aiClient.js';

export { normalizeGeminiError };

const MODE_INSTRUCTIONS = {
  balanced: 'Give a helpful, clear, engaging answer (1–3 concise paragraphs) tailored directly to the user’s question.',
  simple: 'Explain in warm, simple everyday language anyone can enjoy, briefly unpacking any historical or architectural terms.',
  'four-hour': 'Give a practical, time-paced 4-hour visit plan with clear stop priorities, walking/mobility tips, and highlights.'
};

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description: 'Direct, natural, helpful conversational reply to the user.'
    },
    keyFacts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Up to 3 concise highlights or takeaways when relevant (empty array for casual chat).'
    },
    citedSourceIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Reference IDs from ARCHIVE SOURCES actually used in the answer (e.g. ["S1"]), or [] if answered from general knowledge.'
    },
    suggestedFollowUps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 or 3 brief, natural follow-up questions the user might ask next.'
    },
    groundingStatus: {
      type: Type.STRING,
      description: '"supported" if using retrieved archive sources or general helpful chat, "partial" only if uncertain.'
    }
  },
  required: ['answer', 'keyFacts', 'citedSourceIds', 'suggestedFollowUps', 'groundingStatus']
};

export async function generateGroundedHeritageAnswer({
  question,
  retrievedSources = [],
  siteLabel = 'All Karnataka',
  monumentLabel = null,
  mode = 'balanced',
  history = []
}) {
  const sourceBlock = retrievedSources
    .map((src) => [
      `[${src.refId}] ${src.title} (${src.siteName}, ${src.dynasty}, ${src.period})`,
      src.content
    ].join('\n'))
    .join('\n\n');

  const cleanHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .filter((h) => h && (h.role === 'user' || h.role === 'guide') && typeof h.text === 'string' && h.text.trim())
        .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text.trim().slice(0, 500)}`)
        .join('\n')
    : '';

  const modeDirective = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.balanced;
  const scopeText = monumentLabel ? `${monumentLabel} (${siteLabel})` : siteLabel;

  const systemInstruction = [
    'You are the Anvaya Nādu AI Assistant — a fast, friendly, knowledgeable companion for Karnataka heritage, travel, culture, food, architecture, and open conversation.',
    'Guidelines:',
    '1. Answer ANY question the user asks naturally and directly — greetings, open-ended questions, heritage details, travel planning, photography, senior-friendly tips, local food, weather, or general knowledge.',
    '2. Never refuse a normal question by saying the archive lacks it. Use ARCHIVE SOURCES below when relevant (and cite inline like [S1], [S2]), and smoothly use general knowledge for everything else.',
    '3. Keep replies crisp, accurate, warm, and conversational.',
    `4. Style: ${modeDirective}`,
    '5. Output valid JSON matching the schema with zero extra text outside the JSON object.'
  ].join('\n');

  const promptParts = [
    `CONTEXT: ${scopeText}`,
    sourceBlock ? `\nARCHIVE SOURCES (optional reference when relevant):\n${sourceBlock}` : ''
  ].filter(Boolean);

  if (cleanHistory) {
    promptParts.push('', 'CONVERSATION HISTORY:', cleanHistory);
  }

  promptParts.push('', `USER MESSAGE: ${question.trim()}`);

  const response = await generateWithTimeout({
    model: GEMINI_CHAT_MODEL,
    contents: promptParts.join('\n'),
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  });

  const rawText = response.text;
  if (!rawText || !rawText.trim()) {
    const err = new Error('The AI Heritage Guide returned an empty response.');
    err.statusCode = 502;
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  const parsedResult = parseModelJson(rawText);
  const parsed = parsedResult.ok && parsedResult.value && typeof parsedResult.value === 'object'
    ? parsedResult.value
    : {
        answer: parsedResult.cleanedText || rawText.trim(),
        keyFacts: [],
        citedSourceIds: [],
        suggestedFollowUps: [
          'Tell me a fascinating story about Hampi',
          'Which places are easiest for senior citizens to visit?',
          'Plan a quick heritage weekend from Bengaluru'
        ],
        groundingStatus: 'supported'
      };

  const validIds = new Set(retrievedSources.map((s) => s.refId));
  const citedSourceIds = Array.isArray(parsed.citedSourceIds)
    ? parsed.citedSourceIds.filter((id) => validIds.has(id))
    : [];

  return {
    model: GEMINI_CHAT_MODEL,
    answer: typeof parsed.answer === 'string' && parsed.answer.trim()
      ? parsed.answer.trim()
      : (parsedResult.cleanedText || rawText.trim()),
    keyFacts: Array.isArray(parsed.keyFacts)
      ? parsed.keyFacts.filter((f) => typeof f === 'string' && f.trim()).slice(0, 4)
      : [],
    citedSourceIds,
    suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
      ? parsed.suggestedFollowUps.filter((q) => typeof q === 'string' && q.trim()).slice(0, 3)
      : [],
    groundingStatus: parsed.groundingStatus === 'partial' ? 'partial' : 'supported'
  };
}
