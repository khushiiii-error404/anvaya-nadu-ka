// ============================================================================
// ANVAYA NĀDU — SERVER-SIDE AI TRAVEL ROADMAP & BUDGET PLANNER (GEMINI)
// ============================================================================
import { Type } from '@google/genai';
import {
  DESTINATIONS,
  MONUMENTS,
  SENIOR_CARE_NEEDS,
  SENIOR_FOOD_PREFERENCES,
  UNIVERSAL_EMERGENCY_HELPLINES,
  evaluateSeniorPlaceFacilities,
  getEmergencyHelplinesForArea
} from '../catalog.js';
import {
  GEMINI_MODEL,
  ThinkingLevel,
  generateWithTimeout,
  getAIClient,
  parseModelJson
} from './aiClient.js';

const BUDGET_CATEGORIES = [
  'Transport',
  'Stay',
  'Food',
  'Entry / activities',
  'Local transport',
  'Buffer'
];

const ALLOWED_INTERESTS = new Set([
  'History',
  'Architecture',
  'Culture',
  'Photography',
  'Family-Friendly',
  'Senior-Friendly',
  'Sculpture & Stonecraft'
]);

const ALLOWED_PACES = new Set(['relaxed', 'balanced', 'packed']);
const ALLOWED_FOOD_PREFERENCES = new Set(SENIOR_FOOD_PREFERENCES.map((f) => f.id));
const ALLOWED_SENIOR_NEEDS = new Set(SENIOR_CARE_NEEDS.map((n) => n.id));
const DEFAULT_SENIOR_NEEDS = SENIOR_CARE_NEEDS.map((n) => n.id);

function buildCatalogDigest() {
  const destLines = DESTINATIONS.map((d) => {
    const monuments = MONUMENTS.filter((m) => m.destinationSlug === d.slug)
      .map((m) => `${m.name} [slug:${m.slug}${m.modelStatus === 'available' ? ', 3D-ready' : ''}]`)
      .join('; ');
    const a = d.accessibility || {};
    const sf = a.seniorFacilities || {};
    const accessNote = a.seniorLabel
      ? ` | Access: ${a.seniorLabel}; Guides:${sf.guideHelper?.status || 'available'}; Wheelchairs:${sf.wheelchair?.status || a.wheelchairAccess || 'partial'}; Rest:${sf.restingSpots?.status || 'available'}; Comfort:${sf.comfortSpots?.status || 'available'}; Medical:${sf.medicalHelp?.status || 'available'} (${a.medicalSupport || ''})`
      : '';
    return `- ${d.name} (${d.kannadaName}) [slug:${d.slug}] | Region: ${d.regionName} | District: ${d.district} | Dynasty: ${d.traditionName} (${d.period}) | Stone: ${d.stone}${d.unesco ? ' | UNESCO' : ''}${accessNote}${monuments ? ` | Key monuments: ${monuments}` : ''}`;
  });
  return destLines.join('\n');
}

export function validateTripInput(body = {}) {
  const origin = typeof body.origin === 'string' ? body.origin.trim().slice(0, 80) : '';
  if (origin.length < 2) {
    return { error: 'Please enter a valid starting city (at least 2 characters).', code: 'INVALID_ORIGIN' };
  }

  const rawDestSlug = typeof body.destinationSlug === 'string' ? body.destinationSlug.trim().toLowerCase() : '';
  const destination = DESTINATIONS.find((d) => d.slug === rawDestSlug) || null;
  if (!destination) {
    return { error: 'Please select a valid Karnataka destination from the list.', code: 'INVALID_DESTINATION' };
  }

  const days = Math.round(Number(body.days));
  if (!Number.isFinite(days) || days < 1 || days > 7) {
    return { error: 'Trip duration must be between 1 and 7 days.', code: 'INVALID_DAYS' };
  }

  const travellers = Math.round(Number(body.travellers));
  if (!Number.isFinite(travellers) || travellers < 1 || travellers > 12) {
    return { error: 'Number of travellers must be between 1 and 12.', code: 'INVALID_TRAVELLERS' };
  }

  const budgetInr = Math.round(Number(body.budgetInr));
  if (!Number.isFinite(budgetInr) || budgetInr < 1000 || budgetInr > 500000) {
    return { error: 'Budget must be between ₹1,000 and ₹500,000.', code: 'INVALID_BUDGET' };
  }

  const rawInterests = Array.isArray(body.interests) ? body.interests : [];
  const interests = rawInterests
    .filter((i) => typeof i === 'string' && ALLOWED_INTERESTS.has(i))
    .slice(0, 6);
  if (interests.length === 0) {
    interests.push('History', 'Architecture');
  }

  const pace = ALLOWED_PACES.has(body.pace) ? body.pace : 'balanced';
  const trailFocus = typeof body.trailFocus === 'string' ? body.trailFocus.trim().slice(0, 80) : '';
  const seniorFriendly = Boolean(body.seniorFriendly) || interests.includes('Senior-Friendly');
  const rawFoodPref = typeof body.foodPreference === 'string' ? body.foodPreference.trim().toLowerCase() : 'no-preference';
  const foodPreference = ALLOWED_FOOD_PREFERENCES.has(rawFoodPref) ? rawFoodPref : 'no-preference';
  const foodNotes = typeof body.foodNotes === 'string' ? body.foodNotes.trim().slice(0, 120) : '';
  const rawNeeds = Array.isArray(body.seniorNeeds) ? body.seniorNeeds : [];
  const parsedNeeds = rawNeeds.filter((n) => typeof n === 'string' && ALLOWED_SENIOR_NEEDS.has(n));
  const seniorNeeds = parsedNeeds.length > 0 ? parsedNeeds : [...DEFAULT_SENIOR_NEEDS];

  return {
    value: {
      origin,
      destination,
      days,
      travellers,
      budgetInr,
      interests,
      pace,
      trailFocus,
      seniorFriendly,
      foodPreference,
      foodNotes,
      seniorNeeds
    }
  };
}

const TRIP_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    tripTitle: {
      type: Type.STRING,
      description: 'Concise editorial title for the Karnataka heritage journey.'
    },
    trailName: {
      type: Type.STRING,
      description: 'Name of the personalized trail (e.g., Architecture Trail, History Trail, Culture Trail, or tailored name).'
    },
    summary: {
      type: Type.STRING,
      description: '2-3 sentence overview explaining how the route balances duration, interests, geography, and budget.'
    },
    routeRationale: {
      type: Type.STRING,
      description: 'Short explanation of why the selected stops combine logically in travel order.'
    },
    bestTimeNote: {
      type: Type.STRING,
      description: 'Practical seasonal or daily timing guidance for visiting these heritage sites.'
    },
    routeCorridor: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stopName: { type: Type.STRING },
          siteSlug: {
            type: Type.STRING,
            description: 'Exact catalog slug if this stop is in the Anvaya Nādu catalog, otherwise empty string.'
          },
          role: {
            type: Type.STRING,
            description: 'Short label like Origin, Primary Heritage Base, Day-Trip Pairing, or En-Route Stop.'
          },
          whySelected: {
            type: Type.STRING,
            description: '1 crisp sentence explaining why this stop matches the visitor interests.'
          },
          estimatedHours: { type: Type.NUMBER }
        },
        required: ['stopName', 'siteSlug', 'role', 'whySelected', 'estimatedHours']
      }
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          baseLocation: { type: Type.STRING },
          travelTimeNote: { type: Type.STRING },
          lightingTip: { type: Type.STRING },
          stops: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeWindow: { type: Type.STRING },
                place: { type: Type.STRING },
                siteSlug: { type: Type.STRING },
                monumentSlug: { type: Type.STRING },
                activity: { type: Type.STRING },
                whySelected: { type: Type.STRING },
                estimatedMinutes: { type: Type.INTEGER },
                entryNote: { type: Type.STRING },
                seniorFacilityNote: {
                  type: Type.STRING,
                  description: 'Concise note for seniors on guide/helper, wheelchair/buggy, resting benches, washrooms, and medical aid at this specific place (empty string if not senior mode).'
                },
                foodTip: {
                  type: Type.STRING,
                  description: 'Short dining or meal suitability tip near this stop matching any requested food preferences.'
                }
              },
              required: ['timeWindow', 'place', 'siteSlug', 'monumentSlug', 'activity', 'whySelected', 'estimatedMinutes', 'entryNote', 'seniorFacilityNote', 'foodTip']
            }
          }
        },
        required: ['dayNumber', 'title', 'baseLocation', 'travelTimeNote', 'lightingTip', 'stops']
      }
    },
    budgetItems: {
      type: Type.ARRAY,
      description: 'Exactly 6 items in INR for the entire group across all days: Transport, Stay, Food, Entry / activities, Local transport, Buffer.',
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          amountInr: { type: Type.INTEGER },
          note: { type: Type.STRING }
        },
        required: ['category', 'amountInr', 'note']
      }
    },
    optimizationTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 practical money-saving or pacing suggestions for this exact trip.'
    }
  },
  required: [
    'tripTitle',
    'trailName',
    'summary',
    'routeRationale',
    'bestTimeNote',
    'routeCorridor',
    'days',
    'budgetItems',
    'optimizationTips'
  ]
};

function inferSiteSlugFromPlace(placeText = '') {
  const lower = String(placeText || '').toLowerCase();
  if (!lower) return '';
  for (const d of DESTINATIONS) {
    if (lower.includes(d.slug) || lower.includes(d.name.toLowerCase().split(' ')[0])) {
      return d.slug;
    }
  }
  return '';
}

function sanitizeSlugs(rawPlan) {
  const validDestSlugs = new Set(DESTINATIONS.map((d) => d.slug));
  const validMonumentPairs = new Set(MONUMENTS.map((m) => `${m.destinationSlug}/${m.slug}`));

  const routeCorridor = (Array.isArray(rawPlan.routeCorridor) ? rawPlan.routeCorridor : []).map((stop) => {
    const slug = typeof stop?.siteSlug === 'string' && validDestSlugs.has(stop.siteSlug.trim())
      ? stop.siteSlug.trim()
      : '';
    return {
      stopName: String(stop?.stopName || '').trim(),
      siteSlug: slug,
      role: String(stop?.role || 'Stop').trim(),
      whySelected: String(stop?.whySelected || '').trim(),
      estimatedHours: Math.max(0.5, Number(stop?.estimatedHours) || 2)
    };
  }).filter((s) => s.stopName);

  const days = (Array.isArray(rawPlan.days) ? rawPlan.days : []).map((day, idx) => ({
    dayNumber: Number(day?.dayNumber) || idx + 1,
    title: String(day?.title || `Day ${idx + 1}`).trim(),
    baseLocation: String(day?.baseLocation || '').trim(),
    travelTimeNote: String(day?.travelTimeNote || '').trim(),
    lightingTip: String(day?.lightingTip || '').trim(),
    stops: (Array.isArray(day?.stops) ? day.stops : []).map((st) => {
      const explicitSlug = typeof st?.siteSlug === 'string' && validDestSlugs.has(st.siteSlug.trim())
        ? st.siteSlug.trim()
        : '';
      const siteSlug = explicitSlug || inferSiteSlugFromPlace(st?.place);
      const rawMonSlug = typeof st?.monumentSlug === 'string' ? st.monumentSlug.trim() : '';
      const monumentSlug = explicitSlug && rawMonSlug && validMonumentPairs.has(`${explicitSlug}/${rawMonSlug}`)
        ? rawMonSlug
        : '';
      return {
        timeWindow: String(st?.timeWindow || '').trim(),
        place: String(st?.place || '').trim(),
        siteSlug,
        monumentSlug,
        activity: String(st?.activity || '').trim(),
        whySelected: String(st?.whySelected || '').trim(),
        estimatedMinutes: Math.max(15, Math.round(Number(st?.estimatedMinutes) || 60)),
        entryNote: String(st?.entryNote || '').trim(),
        seniorFacilityNote: String(st?.seniorFacilityNote || '').trim(),
        foodTip: String(st?.foodTip || '').trim()
      };
    }).filter((st) => st.place)
  }));

  return { routeCorridor, days };
}

function collectAreaHelplines(primarySlug, routeCorridor, days) {
  const seen = new Set();
  const orderedSlugs = [];
  const addSlug = (slug) => {
    if (slug && !seen.has(slug)) {
      const entry = getEmergencyHelplinesForArea(slug);
      if (entry) {
        seen.add(slug);
        orderedSlugs.push(entry);
      }
    }
  };

  addSlug(primarySlug);
  (routeCorridor || []).forEach((s) => addSlug(s.siteSlug));
  (days || []).forEach((d) => {
    (d.stops || []).forEach((st) => addSlug(st.siteSlug));
  });
  return orderedSlugs;
}

function reconcileBudgetItems(rawItems, travellers) {
  const byCategory = new Map();
  if (Array.isArray(rawItems)) {
    for (const item of rawItems) {
      const rawCat = String(item?.category || '').trim().toLowerCase();
      const matched = BUDGET_CATEGORIES.find((cat) => {
        const lc = cat.toLowerCase();
        return rawCat === lc || rawCat.includes(lc.split(' ')[0]);
      });
      if (matched && !byCategory.has(matched)) {
        const amount = Math.max(0, Math.round(Number(item?.amountInr) || 0));
        byCategory.set(matched, {
          category: matched,
          amountInr: amount,
          perPersonInr: Math.round(amount / travellers),
          note: String(item?.note || '').trim()
        });
      }
    }
  }

  return BUDGET_CATEGORIES.map((cat) => {
    if (byCategory.has(cat)) return byCategory.get(cat);
    return {
      category: cat,
      amountInr: 0,
      perPersonInr: 0,
      note: 'Adjust manually if applicable to your travel style.'
    };
  });
}

export async function generateAITripPlan(input) {
  getAIClient();
  const catalogDigest = buildCatalogDigest();
  const foodMeta = SENIOR_FOOD_PREFERENCES.find((f) => f.id === input.foodPreference) || SENIOR_FOOD_PREFERENCES[0];
  const needsLabels = (input.seniorNeeds || DEFAULT_SENIOR_NEEDS)
    .map((id) => SENIOR_CARE_NEEDS.find((n) => n.id === id)?.label)
    .filter(Boolean);

  const foodDirective = (input.foodPreference !== 'no-preference' || input.foodNotes)
    ? `7. TRAVELLER FOOD PREFERENCE (${foodMeta.label}${input.foodNotes ? ` — ${input.foodNotes}` : ''}): Include practical mealtime/foodTip guidance on relevant stops tailored to this dietary preference, and note honestly if specific foods (e.g., Jain or non-veg) are limited in small villages or holy towns.`
    : '7. Include helpful local meal/foodTip notes where relevant to Karnataka regional dining.';

  const seniorDirective = input.seniorFriendly
    ? [
        '8. SENIOR CITIZEN PACKAGE MODE IS ENABLED:',
        `   - Specific Requested Senior Priorities: ${needsLabels.join(', ')}.`,
        '   - Prioritize flat, ramp/wheelchair/electric-buggy accessible sites and short walking loops (e.g., Mysuru Palace wheelchairs/lifts, Belur & Halebidu lawns, Somanathapura, Pattadakal flat paths, Hampi Vittala electric buggy).',
        '   - Whenever a destination includes steep stairs (Badami Caves, Shravanabelagola Vindhyagiri, Gol Gumbaz Whispering Gallery), explicitly note this in entryNote/seniorFacilityNote and provide the ground-level, lakeside, or doli/palanquin alternative so seniors never hit an unexpected climb.',
        '   - For every stop, fill seniorFacilityNote summarizing guide/helper availability, wheelchair/step conditions, shaded resting spots, washrooms/water (comfort spots), and nearby medical aid.',
        '   - Schedule outdoor stone sites early morning (7:00–10:30 AM) or late afternoon (4:00–6:00 PM) with shaded midday rest breaks, recommend private AC cab/ground-floor stay in notes, and include nearest medical store/hospital town access in optimizationTips.'
      ].join('\n')
    : '';

  const systemInstruction = [
    'You are the Anvaya Nādu AI Travel & Budget Planner for Karnataka, India.',
    'Generate a realistic, culturally grounded, day-wise heritage itinerary and illustrative INR group budget.',
    'Rules:',
    '1. Strictly avoid impossible road timings. Pair nearby destinations logically (e.g., Aihole–Badami–Pattadakal together; Belur–Halebidu–Shravanabelagola together; Mysuru–Srirangapatna–Somanathapura together).',
    '2. Explain clearly WHY each stop was selected in relation to the visitor interests.',
    '3. Only set siteSlug and monumentSlug when they exactly match a slug from the CATALOG below; otherwise leave them as empty strings "".',
    '4. For budgetItems, return EXACTLY 6 categories using these exact names: "Transport", "Stay", "Food", "Entry / activities", "Local transport", "Buffer". All amounts are total INR for the ENTIRE group across the FULL trip duration, and should aim realistically near the target budget.',
    '5. Treat budget estimates honestly as illustrative planning ranges in notes (e.g., "overnight train/bus", "budget homestay", "ASI ticket estimate"). Do not invent live ticket prices or claim real-time booking availability.',
    '6. Keep all strings plain text without Markdown bold asterisks or headings.',
    foodDirective,
    seniorDirective
  ].filter(Boolean).join('\n');

  const prompt = [
    'KARNATAKA HERITAGE CATALOG:',
    catalogDigest,
    '',
    'TRIP REQUEST:',
    `- From (Origin): ${input.origin}`,
    `- Primary Destination: ${input.destination.name} [slug:${input.destination.slug}] (${input.destination.district} District, ${input.destination.regionName})`,
    `- Duration: ${input.days} day${input.days === 1 ? '' : 's'}`,
    `- Travellers: ${input.travellers}`,
    `- Interests: ${input.interests.join(', ')}`,
    `- Travel Pace: ${input.pace}`,
    `- Food Preference: ${foodMeta.label}${input.foodNotes ? ` | Notes: ${input.foodNotes}` : ''}`,
    `- Senior Citizen Package Mode: ${input.seniorFriendly ? `YES (Requested priorities: ${needsLabels.join(', ')})` : 'No'}`,
    `- Target Total Group Budget: ₹${input.budgetInr.toLocaleString('en-IN')} INR`,
    input.trailFocus ? `- Preferred Trail Theme: ${input.trailFocus}` : ''
  ].filter(Boolean).join('\n');

  const requestPayload = {
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      responseMimeType: 'application/json',
      responseSchema: TRIP_SCHEMA
    }
  };

  let parsed = null;
  let routeCorridor = [];
  let days = [];
  let lastPayloadError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const response = await generateWithTimeout(requestPayload);
    const rawText = response?.text;
    if (!rawText) {
      lastPayloadError = new Error('The AI Travel Planner returned an empty response. Please try again.');
      lastPayloadError.statusCode = 502;
      lastPayloadError.code = 'EMPTY_RESPONSE';
      continue;
    }

    const parsedResult = parseModelJson(rawText);
    if (!parsedResult.ok || !parsedResult.value || typeof parsedResult.value !== 'object' || Array.isArray(parsedResult.value)) {
      lastPayloadError = new Error('The AI Travel Planner returned malformed structured output. Please try again.');
      lastPayloadError.statusCode = 502;
      lastPayloadError.code = 'INVALID_JSON';
      continue;
    }

    const sanitized = sanitizeSlugs(parsedResult.value);
    const hasStops = sanitized.days.length > 0 && sanitized.days.some((d) => Array.isArray(d.stops) && d.stops.length > 0);
    if (!hasStops) {
      lastPayloadError = new Error('The AI Travel Planner returned an incomplete itinerary payload. Please try again.');
      lastPayloadError.statusCode = 502;
      lastPayloadError.code = 'INCOMPLETE_ITINERARY';
      continue;
    }

    parsed = parsedResult.value;
    routeCorridor = sanitized.routeCorridor;
    days = sanitized.days;
    lastPayloadError = null;
    break;
  }

  if (lastPayloadError || !parsed) {
    throw lastPayloadError;
  }

  days.forEach((day) => {
    day.stops.forEach((st) => {
      st.seniorFacilities = evaluateSeniorPlaceFacilities(st.siteSlug, input.foodPreference, st.place);
    });
  });

  const areaHelplines = collectAreaHelplines(input.destination.slug, routeCorridor, days);
  const budgetItems = reconcileBudgetItems(parsed.budgetItems, input.travellers);
  const totalInr = budgetItems.reduce((sum, item) => sum + item.amountInr, 0);
  const deltaInr = input.budgetInr - totalInr;

  return {
    model: GEMINI_MODEL,
    generatedAt: new Date().toISOString(),
    request: {
      origin: input.origin,
      destinationSlug: input.destination.slug,
      destinationName: input.destination.name,
      days: input.days,
      travellers: input.travellers,
      budgetInr: input.budgetInr,
      interests: input.interests,
      pace: input.pace,
      trailFocus: input.trailFocus || '',
      seniorFriendly: Boolean(input.seniorFriendly),
      seniorNeeds: input.seniorNeeds || DEFAULT_SENIOR_NEEDS,
      foodPreference: input.foodPreference,
      foodPreferenceLabel: foodMeta.label,
      foodNotes: input.foodNotes || ''
    },
    seniorFriendly: Boolean(input.seniorFriendly),
    tripTitle: String(parsed.tripTitle || `${input.origin} to ${input.destination.name} Heritage Journey`).trim(),
    trailName: String(parsed.trailName || `${input.interests[0]} Trail`).trim(),
    summary: String(parsed.summary || '').trim(),
    routeRationale: String(parsed.routeRationale || '').trim(),
    bestTimeNote: String(parsed.bestTimeNote || '').trim(),
    routeCorridor,
    days,
    areaHelplines,
    universalHelplines: UNIVERSAL_EMERGENCY_HELPLINES,
    budget: {
      items: budgetItems,
      totalInr,
      perPersonInr: Math.round(totalInr / input.travellers),
      perDayInr: Math.round(totalInr / input.days),
      targetBudgetInr: input.budgetInr,
      deltaInr,
      withinBudget: totalInr <= input.budgetInr
    },
    optimizationTips: (Array.isArray(parsed.optimizationTips) ? parsed.optimizationTips : [])
      .filter((t) => typeof t === 'string' && t.trim())
      .slice(0, 4),
    disclaimer: 'These budget figures are illustrative planning estimates, not live booking quotes. Verify current transport, stay, and ASI entry fees before travel.'
  };
}

