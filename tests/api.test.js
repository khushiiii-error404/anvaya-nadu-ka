import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server.js';
import { parseModelJson, normalizeGeminiError } from '../server/aiClient.js';
import { fetchJsonWithTimeout } from '../api-client.js';
import { validateTripInput } from '../server/tripPlanner.js';
import {
  DESTINATIONS,
  SENIOR_CARE_NEEDS,
  SENIOR_FOOD_PREFERENCES,
  UNIVERSAL_EMERGENCY_HELPLINES,
  evaluateSeniorPlaceFacilities,
  getEmergencyHelplinesForArea
} from '../catalog.js';

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns service metadata, security headers, and no-store cache', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-frame-options'), null);
  assert.match(res.headers.get('cache-control') || '', /no-store/);
  assert.ok(res.headers.get('x-request-id'));

  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.service, 'anvaya-nadu');
  assert.equal(data.catalog.destinations, 14);
  assert.ok(data.catalog.monuments >= 15);
  assert.equal(data.catalog.threeDReadyMonuments, 13);
  assert.equal(typeof data.integrations.geminiConfigured, 'boolean');
  assert.equal(typeof data.integrations.mapsConfigured, 'boolean');
});

test('GET /api/catalog supports region, seniorFriendly, and detail lookup', async () => {
  const allRes = await fetch(`${baseUrl}/api/catalog`);
  assert.equal(allRes.status, 200);
  const allData = await allRes.json();
  assert.equal(allData.count, 14);

  const seniorRes = await fetch(`${baseUrl}/api/catalog?seniorFriendly=true`);
  assert.equal(seniorRes.status, 200);
  const seniorData = await seniorRes.json();
  assert.ok(seniorData.count > 0);
  assert.ok(seniorData.destinations.every((d) => d.accessibility?.seniorRating === 'high'));

  const detailRes = await fetch(`${baseUrl}/api/catalog/hampi`);
  assert.equal(detailRes.status, 200);
  const detailData = await detailRes.json();
  assert.equal(detailData.destination.slug, 'hampi');
  assert.ok(Array.isArray(detailData.monuments) && detailData.monuments.length > 0);

  const missingRes = await fetch(`${baseUrl}/api/catalog/nonexistent-site`);
  assert.equal(missingRes.status, 404);
});

test('POST endpoints reject malformed JSON, non-object bodies, and invalid payloads cleanly', async () => {
  const badJsonRes = await fetch(`${baseUrl}/api/heritage-guide/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{not-valid-json'
  });
  assert.equal(badJsonRes.status, 400);
  const badJsonBody = await badJsonRes.json();
  assert.equal(badJsonBody.code, 'INVALID_JSON_BODY');

  const arrayBodyRes = await fetch(`${baseUrl}/api/trip-planner/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(['invalid'])
  });
  assert.equal(arrayBodyRes.status, 400);
  assert.equal((await arrayBodyRes.json()).code, 'INVALID_BODY');

  const emptyQuestionRes = await fetch(`${baseUrl}/api/heritage-guide/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: '   ' })
  });
  assert.equal(emptyQuestionRes.status, 400);
  assert.equal((await emptyQuestionRes.json()).code, 'EMPTY_QUESTION');

  const badStoryRes = await fetch(`${baseUrl}/api/stories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ destinationSlug: 'mars-colony' })
  });
  assert.equal(badStoryRes.status, 400);
  assert.equal((await badStoryRes.json()).code, 'INVALID_DESTINATION');
});

test('Cross-origin POST requests are rejected and unknown API routes return JSON 404', async () => {
  const corsRes = await fetch(`${baseUrl}/api/heritage-guide/ask`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://untrusted.example.com'
    },
    body: JSON.stringify({ question: 'Tell me about Hampi' })
  });
  assert.equal(corsRes.status, 403);
  assert.equal((await corsRes.json()).code, 'CORS_ORIGIN_DENIED');

  const notFoundRes = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(notFoundRes.status, 404);
  assert.equal((await notFoundRes.json()).code, 'NOT_FOUND');
});

test('Root / and SPA routes serve index.html with 200 OK while internal files remain 404', async () => {
  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200);
  assert.match(homeRes.headers.get('content-type') || '', /text\/html/);
  const html = await homeRes.text();
  assert.match(html, /Anvaya Nādu/);

  const spaRes = await fetch(`${baseUrl}/explore`);
  assert.equal(spaRes.status, 200);
  assert.match(spaRes.headers.get('content-type') || '', /text\/html/);

  const blockedPaths = [
    '/server.js',
    '/server/config.js',
    '/package.json',
    '/bun.lock',
    '/metadata.json',
    '/README.md',
    '/.env.example',
    '/tests/api.test.js'
  ];

  for (const p of blockedPaths) {
    const res = await fetch(`${baseUrl}${p}`);
    assert.equal(res.status, 404, `Expected 404 for protected path ${p}`);
  }

  const glbRes = await fetch(`${baseUrl}/hampistonechariot.glb`, { method: 'HEAD' });
  assert.equal(glbRes.status, 200);
  assert.equal(glbRes.headers.get('content-type'), 'model/gltf-binary');
  assert.match(glbRes.headers.get('cache-control') || '', /max-age=86400/);

  for (const modelFile of [
    '/virupaksha.glb',
    '/Sringeri-Stone-Temple.glb',
    '/golgumbazz.glb',
    '/gomteshwar.glb',
    '/chennakeshava.glb',
    '/hazarath.glb',
    '/lotus.glb',
    '/mysorepalace.glb',
    '/pattadakal.glb',
    '/srirangapatna.glb',
    '/Murudeshwar-Headland.glb',
    '/murudu.glb'
  ]) {
    const res = await fetch(`${baseUrl}${modelFile}`, { method: 'HEAD' });
    assert.equal(res.status, 200, `Expected 200 for ${modelFile}`);
    assert.equal(res.headers.get('content-type'), 'model/gltf-binary');
    assert.match(res.headers.get('cache-control') || '', /max-age=86400/);
  }

  const logoRes = await fetch(`${baseUrl}/public/assets/aistudio/file_00000000ffd082118deb0b8000ab3c2a_540d7910.png`, {
    method: 'HEAD'
  });
  assert.equal(logoRes.status, 200);
  assert.match(logoRes.headers.get('cache-control') || '', /max-age=86400/);
});

test('parseModelJson cleanly handles extra prose outside JSON and code fences', () => {
  const fenced = 'Here is your response:\n```json\n{"answer":"Namaskara from Hampi!","suggestedFollowUps":["History"]}\n```\nHope that helps!';
  const parsed = parseModelJson(fenced);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.answer, 'Namaskara from Hampi!');

  const trailingText = '{"answer":"Text with {braces} inside"} some trailing note';
  const parsed2 = parseModelJson(trailingText);
  assert.equal(parsed2.ok, true);
  assert.equal(parsed2.value.answer, 'Text with {braces} inside');

  const plainText = 'Just plain conversational reply without JSON.';
  const parsed3 = parseModelJson(plainText);
  assert.equal(parsed3.ok, false);
  assert.equal(parsed3.cleanedText, plainText);
});

test('All 13 destinations include 6-point senior facility evaluation and area emergency helplines', () => {
  assert.ok(UNIVERSAL_EMERGENCY_HELPLINES.some((h) => h.number === '112'));
  assert.ok(UNIVERSAL_EMERGENCY_HELPLINES.some((h) => h.number === '14567'));
  assert.equal(SENIOR_FOOD_PREFERENCES.length, 6);

  for (const dest of DESTINATIONS) {
    const helplines = getEmergencyHelplinesForArea(dest.slug);
    assert.ok(helplines, `Missing helplines for ${dest.slug}`);
    assert.ok(helplines.districtNumbers.length >= 2, `Expected district helplines for ${dest.slug}`);

    const evalRes = evaluateSeniorPlaceFacilities(dest.slug, 'jain', dest.name);
    assert.equal(evalRes.items.length, 6, `Expected 6 facility checks for ${dest.slug}`);
    assert.ok(evalRes.items.every((item) => ['Available', 'Partial', 'Not Available'].includes(item.statusLabel)));
  }

  const shravanNonVeg = evaluateSeniorPlaceFacilities('shravanabelagola', 'non-veg-protein', 'Vindhyagiri');
  const wheelItem = shravanNonVeg.items.find((i) => i.key === 'wheelchair');
  const foodItem = shravanNonVeg.items.find((i) => i.key === 'foodPreference');
  assert.equal(wheelItem.status, 'not_available');
  assert.equal(foodItem.status, 'not_available');

  assert.equal(SENIOR_CARE_NEEDS.length, 5);
  assert.deepEqual(
    SENIOR_CARE_NEEDS.map((n) => n.id),
    ['guideHelper', 'wheelchair', 'restingSpots', 'comfortSpots', 'medicalHelp']
  );

  const valid = validateTripInput({
    origin: 'Bengaluru',
    destinationSlug: 'belur',
    days: 3,
    travellers: 2,
    budgetInr: 18000,
    seniorFriendly: true,
    seniorNeeds: ['wheelchair', 'restingSpots', 'invalid-need'],
    foodPreference: 'jain',
    foodNotes: 'Soft warm food'
  });
  assert.ok(valid.value);
  assert.equal(valid.value.foodPreference, 'jain');
  assert.equal(valid.value.foodNotes, 'Soft warm food');
  assert.deepEqual(valid.value.seniorNeeds, ['wheelchair', 'restingSpots']);

  const generalFoodAndFallbackNeeds = validateTripInput({
    origin: 'Mysuru',
    destinationSlug: 'hampi',
    days: 2,
    travellers: 2,
    budgetInr: 12000,
    seniorFriendly: false,
    seniorNeeds: ['nonexistent'],
    foodPreference: 'pure-veg-soft',
    foodNotes: 'No onion garlic dinner'
  });
  assert.equal(generalFoodAndFallbackNeeds.value.seniorFriendly, false);
  assert.equal(generalFoodAndFallbackNeeds.value.foodPreference, 'pure-veg-soft');
  assert.equal(generalFoodAndFallbackNeeds.value.foodNotes, 'No onion garlic dinner');
  assert.equal(generalFoodAndFallbackNeeds.value.seniorNeeds.length, 5);

  const fallbackFood = validateTripInput({
    origin: 'Mysuru',
    destinationSlug: 'hampi',
    days: 2,
    travellers: 2,
    budgetInr: 12000,
    foodPreference: 'unknown-diet'
  });
  assert.equal(fallbackFood.value.foodPreference, 'no-preference');
});

test('POST /api/trip-planner/generate executes getAIClient and never returns ReferenceError', async () => {
  const res = await fetch(`${baseUrl}/api/trip-planner/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      origin: 'Bengaluru',
      destinationSlug: 'hampi',
      days: 3,
      travellers: 2,
      budgetInr: 15000,
      interests: ['Senior-Friendly', 'History'],
      pace: 'relaxed',
      seniorFriendly: true,
      foodPreference: 'pure-veg-soft',
      foodNotes: 'Low spice meals'
    })
  });
  const body = await res.json();
  assert.notEqual(body.code, 'UPSTREAM_ERROR');
  if (!process.env.GEMINI_API_KEY) {
    assert.equal(res.status, 503);
    assert.equal(body.code, 'MISSING_API_KEY');
  } else if (res.status === 503 && body.code === 'SERVICE_BUSY') {
    // External Gemini capacity spike after server retries; normalized cleanly instead of 502/incomplete payload.
    assert.match(body.error || '', /temporarily busy/i);
  } else {
    assert.equal(res.status, 200);
    assert.ok(body.request && body.request.origin === 'Bengaluru');
    assert.ok(Array.isArray(body.days) && body.days.length > 0);
    assert.ok(body.days.some((d) => Array.isArray(d.stops) && d.stops.length > 0));
    assert.ok(body.budget && Array.isArray(body.budget.items) && body.budget.items.length === 6);
    assert.ok(Array.isArray(body.areaHelplines) && body.areaHelplines.length >= 1);
  }
});

test('normalizeGeminiError maps 503 UNAVAILABLE and INCOMPLETE_ITINERARY cleanly', () => {
  const busy = normalizeGeminiError(new Error('{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'));
  assert.equal(busy.status, 503);
  assert.equal(busy.code, 'SERVICE_BUSY');

  const incomplete = Object.assign(new Error('The AI Travel Planner returned an incomplete itinerary payload. Please try again.'), {
    statusCode: 502,
    code: 'INCOMPLETE_ITINERARY'
  });
  const normIncomplete = normalizeGeminiError(incomplete);
  assert.equal(normIncomplete.status, 502);
  assert.equal(normIncomplete.code, 'INCOMPLETE_ITINERARY');
});

test('fetchJsonWithTimeout throws INVALID_JSON_RESPONSE instead of returning {} on HTTP 200 HTML/empty body', async () => {
  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('<html><body>Unexpected</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    });
    await assert.rejects(
      () => fetchJsonWithTimeout('http://127.0.0.1:1/test'),
      (err) => err.code === 'INVALID_JSON_RESPONSE' && /unexpected page/i.test(err.message)
    );

    globalThis.fetch = async () => new Response('', {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    await assert.rejects(
      () => fetchJsonWithTimeout('http://127.0.0.1:1/test'),
      (err) => err.code === 'INVALID_JSON_RESPONSE' && /empty response/i.test(err.message)
    );

    globalThis.fetch = async () => new Response('{"request":', {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    await assert.rejects(
      () => fetchJsonWithTimeout('http://127.0.0.1:1/test'),
      (err) => err.code === 'INVALID_JSON_RESPONSE' && /incomplete or unreadable/i.test(err.message)
    );
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('POST /api/trip-planner/pdf returns a valid styled PDF document', async () => {
  const samplePlan = {
    tripTitle: 'Bengaluru to Hampi Heritage Escape',
    trailName: 'Vijayanagara Stone Trail',
    summary: 'Two relaxed days exploring the Stone Chariot, Virupaksha Temple, and Tungabhadra riverside.',
    routeRationale: 'Sequenced to avoid peak midday heat across granite courtyards.',
    bestTimeNote: 'Early mornings and late afternoon light.',
    request: {
      origin: 'Bengaluru',
      destinationSlug: 'hampi',
      destinationName: 'Hampi',
      days: 2,
      travellers: 2,
      pace: 'relaxed',
      budgetInr: 14000
    },
    routeCorridor: [
      { stopName: 'Virupaksha Temple', role: 'Anchor Shrine', estimatedHours: 2, whySelected: 'Continuous living heritage sanctuary.' },
      { stopName: 'Vijaya Vittala Stone Chariot', role: 'UNESCO Icon', estimatedHours: 2.5, whySelected: 'Iconic Vijayanagara granite craftsmanship.' }
    ],
    days: [
      {
        dayNumber: 1,
        title: 'Sacred Centre & Riverbank',
        baseLocation: 'Hampi Bazaar',
        stops: [
          {
            timeWindow: '7:30 AM - 9:30 AM',
            estimatedMinutes: 120,
            place: 'Virupaksha Temple',
            activity: 'Begin at the eastern gopuram and explore the pillared mandapas.',
            entryNote: 'No monument entry fee; nominal camera fee may apply.'
          }
        ]
      }
    ],
    budget: {
      targetBudgetInr: 14000,
      items: [
        { category: 'Transport', amountInr: 4000, note: 'Overnight train or KSRTC bus' },
        { category: 'Stay', amountInr: 3600, note: '1 night mid-range guesthouse' },
        { category: 'Food', amountInr: 2000, note: 'South Indian vegetarian meals' },
        { category: 'Entry / activities', amountInr: 400, note: 'ASI site entry & guide' },
        { category: 'Local transport', amountInr: 1800, note: 'Day auto-rickshaw loop' },
        { category: 'Buffer', amountInr: 1000, note: 'Water & contingencies' }
      ]
    },
    optimizationTips: ['Carry sun hats and refillable water bottles near Hampi Bazaar.']
  };

  const res = await fetch(`${baseUrl}/api/trip-planner/pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: samplePlan })
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/pdf');
  assert.match(res.headers.get('content-disposition') || '', /attachment;\s*filename="anvaya-nadu-hampi-itinerary\.pdf"/);

  const bytes = new Uint8Array(await res.arrayBuffer());
  assert.ok(bytes.length > 5000, `Expected substantial PDF size, got ${bytes.length}`);
  const header = new TextDecoder().decode(bytes.slice(0, 5));
  assert.equal(header, '%PDF-');
});

test('orderRouteWaypoints traverses all pinned stops between start and end in nearest-neighbor order', async () => {
  const { haversineKm, orderRouteWaypoints } = await import('../heritage-map.js');

  const coords = new Map([
    ['aihole', { lat: 16.019, lng: 75.881 }],
    ['pattadakal', { lat: 15.948, lng: 75.816 }],
    ['badami', { lat: 15.918, lng: 75.676 }],
    ['hampi', { lat: 15.335, lng: 76.46 }]
  ]);

  assert.ok(haversineKm(coords.get('aihole'), coords.get('pattadakal')) < haversineKm(coords.get('aihole'), coords.get('badami')));

  // Even if pins are added out of order, nearest-neighbor orders aihole -> pattadakal -> badami -> hampi
  const res = orderRouteWaypoints('aihole', 'hampi', ['badami', 'pattadakal', 'aihole', 'hampi'], coords);
  assert.deepEqual(res.slugs, ['aihole', 'pattadakal', 'badami', 'hampi']);
  assert.deepEqual(res.intermediates, ['pattadakal', 'badami']);
  assert.equal(res.isRoundTrip, false);
  assert.equal(res.omittedCount, 0);

  // Round trip is allowed when intermediate pins exist
  const roundTrip = orderRouteWaypoints('hampi', 'hampi', ['badami', 'aihole'], coords);
  assert.equal(roundTrip.isRoundTrip, true);
  assert.equal(roundTrip.slugs[0], 'hampi');
  assert.equal(roundTrip.slugs[roundTrip.slugs.length - 1], 'hampi');
  assert.equal(roundTrip.intermediates.length, 2);

  // Uncached pins without coordinates are still preserved instead of dropped
  const withUncached = orderRouteWaypoints('aihole', 'hampi', ['unknown-stop', 'badami'], coords);
  assert.deepEqual(withUncached.intermediates, ['badami', 'unknown-stop']);

  // Enforces max 25 intermediates for Google Routes API limit
  const manyPins = Array.from({ length: 30 }, (_, i) => `pin-${i}`);
  const capped = orderRouteWaypoints('aihole', 'hampi', manyPins, new Map());
  assert.equal(capped.intermediates.length, 25);
  assert.equal(capped.omittedCount, 5);
});

test('ALL_MAP_SITES includes all 64 heritage sites plus all 31 Karnataka districts with unique slugs', async () => {
  const { ALL_MAP_SITES } = await import('../heritage-map.js');
  const { KARNATAKA_DISTRICTS } = await import('../catalog.js');

  const heritageSites = ALL_MAP_SITES.filter((s) => !s.isDistrict);
  const districtEntries = ALL_MAP_SITES.filter((s) => s.isDistrict);

  assert.equal(heritageSites.length, 64);
  assert.equal(districtEntries.length, KARNATAKA_DISTRICTS.length);
  assert.equal(districtEntries.length, 31);
  assert.equal(ALL_MAP_SITES.length, 95);

  const uniqueSlugs = new Set(ALL_MAP_SITES.map((s) => s.slug));
  assert.equal(uniqueSlugs.size, ALL_MAP_SITES.length);

  for (const dist of KARNATAKA_DISTRICTS) {
    const match = districtEntries.find((s) => s.districtId === dist.id);
    assert.ok(match, `Missing district entry for ${dist.id}`);
    assert.equal(match.slug, `district-${dist.id}`);
    assert.equal(match.district, dist.name);
  }
});

