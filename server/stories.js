// ============================================================================
// ANVAYA NĀDU — SERVER-SIDE AI HERITAGE STORY NARRATION GENERATOR (GEMINI)
// ============================================================================
import { Type } from '@google/genai';
import { DESTINATIONS } from '../catalog.js';
import { retrieveHeritageContext } from './knowledgeBase.js';
import { ThinkingLevel, generateWithTimeout, parseModelJson } from './aiClient.js';

const ALLOWED_STYLES = new Set(['storyteller', 'scholarly', 'student']);

const CHAPTER_LABELS = [
  'The Beginning',
  'The Golden Age',
  'Architecture',
  'The Fall',
  'The Heritage Today'
];

export function validateStoryInput(body = {}) {
  const slug = typeof body.destinationSlug === 'string' ? body.destinationSlug.trim().toLowerCase() : '';
  const destination = DESTINATIONS.find((d) => d.slug === slug) || null;
  if (!destination) {
    return { error: 'Please select a valid Karnataka heritage destination.', code: 'INVALID_DESTINATION' };
  }

  const style = ALLOWED_STYLES.has(body.style) ? body.style : 'storyteller';
  const focus = typeof body.focus === 'string' ? body.focus.trim().slice(0, 120) : '';

  return {
    value: {
      destination,
      style,
      focus
    }
  };
}

const STORY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    kannadaTitle: { type: Type.STRING },
    subtitle: { type: Type.STRING },
    durationLabel: { type: Type.STRING },
    chapters: {
      type: Type.ARRAY,
      description: 'Exactly 5 narrated story chapters in order: 01 The Beginning, 02 The Golden Age, 03 Architecture, 04 The Fall, 05 The Heritage Today.',
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING },
          label: { type: Type.STRING },
          period: { type: Type.STRING },
          title: { type: Type.STRING },
          narration: { type: Type.STRING },
          verifiedNotes: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          sourceRef: { type: Type.STRING }
        },
        required: ['number', 'label', 'period', 'title', 'narration', 'verifiedNotes', 'sourceRef']
      }
    }
  },
  required: ['title', 'kannadaTitle', 'subtitle', 'durationLabel', 'chapters']
};

export async function generateStoryNarration({ destination, style = 'storyteller', focus = '' }) {

  const retrieved = retrieveHeritageContext({
    query: `${destination.name} ${destination.traditionName} ${destination.stone} ${focus}`.trim(),
    siteSlug: destination.slug,
    topK: 4
  });

  const evidenceBlock = retrieved
    .map((src) => `[${src.refId}] ${src.title} (${src.period}, ${src.dynasty}) — ${src.content} [Source: ${src.sourceRef}]`)
    .join('\n\n');

  const toneDirective = style === 'scholarly'
    ? 'Use an authoritative, curatorial historian tone referencing authentic dynasties, stonecraft terminology, and epigraphic context (50–70 words per chapter).'
    : style === 'student'
      ? 'Use clear, vivid, accessible language suitable for students and first-time visitors, briefly explaining Sanskrit or Kannada architectural terms (45–65 words per chapter).'
      : 'Use warm, evocative spoken-word audio narration paced smoothly for listening (45–65 words per chapter).';

  const systemInstruction = [
    'You are the Anvaya Nādu Heritage Storyteller — creating spoken audio narration scripts grounded strictly in verified Karnataka heritage records.',
    'Rules:',
    '1. Ground all dates, dynasties, patrons, and architectural facts in the destination record and archive evidence below. Never invent inscriptions or measurements.',
    '2. Produce exactly 5 chapters in this exact sequence: "01 The Beginning", "02 The Golden Age", "03 Architecture", "04 The Fall", "05 The Heritage Today".',
    '3. Keep narration clean plain text suitable for text-to-speech playback (no markdown, no asterisks, no bracketed citations inside spoken sentences).',
    `4. Style directive: ${toneDirective}`
  ].join('\n');

  const prompt = [
    `DESTINATION: ${destination.name} (${destination.kannadaName})`,
    `REGION / DISTRICT: ${destination.regionName} • ${destination.district} District`,
    `TRADITION & PERIOD: ${destination.traditionName} (${destination.period})`,
    `STONE MEDIUM: ${destination.stone}`,
    `OVERVIEW: ${destination.description}`,
    focus ? `USER FOCUS: ${focus}` : 'USER FOCUS: Core history, stone architecture, and living heritage',
    '',
    'ARCHIVE EVIDENCE:',
    evidenceBlock || 'Use only the verified destination summary above.',
    '',
    'Return a 5-chapter narrated audio story script in JSON matching the schema.'
  ].join('\n');

  const response = await generateWithTimeout({
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      responseMimeType: 'application/json',
      responseSchema: STORY_SCHEMA
    }
  });

  const rawText = response.text;
  if (!rawText) {
    const err = new Error('The AI narration engine returned an empty response.');
    err.statusCode = 502;
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  const parsedResult = parseModelJson(rawText);
  if (!parsedResult.ok || !parsedResult.value || typeof parsedResult.value !== 'object') {
    const err = new Error('Could not parse the generated story narration script.');
    err.statusCode = 502;
    err.code = 'INVALID_JSON';
    throw err;
  }
  const parsed = parsedResult.value;

  const rawChapters = Array.isArray(parsed.chapters) ? parsed.chapters : [];
  const chapters = CHAPTER_LABELS.map((expectedLabel, idx) => {
    const src = rawChapters[idx] || {};
    const num = String(idx + 1).padStart(2, '0');
    return {
      number: num,
      label: expectedLabel,
      period: String(src.period || destination.period).trim(),
      title: String(src.title || `${destination.name}: ${expectedLabel}`).trim(),
      narration: String(src.narration || destination.description).trim(),
      verifiedNotes: Array.isArray(src.verifiedNotes) && src.verifiedNotes.length > 0
        ? src.verifiedNotes.map((n) => String(n).trim()).filter(Boolean).slice(0, 4)
        : [`${destination.traditionName} (${destination.period})`, `Primary stone medium: ${destination.stone}`],
      sourceRef: String(src.sourceRef || 'Anvaya Nādu Curated Knowledge Base').trim(),
      siteSlug: destination.slug
    };
  });

  return {
    id: `ai-${destination.slug}-${Date.now()}`,
    siteSlug: destination.slug,
    siteName: destination.name,
    title: String(parsed.title || `${destination.name}: Living Stones`).trim(),
    kannadaTitle: String(parsed.kannadaTitle || destination.kannadaName).trim(),
    subtitle: String(parsed.subtitle || `${destination.traditionName} • ${destination.stone}`).trim(),
    durationLabel: String(parsed.durationLabel || '~4 min').trim(),
    thumbnail: destination.thumbnail,
    isAI: true,
    style,
    chapters
  };
}
