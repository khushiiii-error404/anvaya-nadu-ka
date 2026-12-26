// ============================================================================
// ANVAYA NĀDU — AI TRAVEL ROADMAP (#/roadmap) & BUDGET PLANNER (#/budget)
// ============================================================================
import {
  DESTINATIONS,
  SENIOR_CARE_NEEDS,
  SENIOR_FOOD_PREFERENCES,
  UNIVERSAL_EMERGENCY_HELPLINES,
  evaluateSeniorPlaceFacilities,
  getDestination,
  getEmergencyHelplinesForArea,
  getMonument
} from './catalog.js';
import { fetchJsonWithTimeout } from './api-client.js';

const STORAGE_KEY_PLAN = 'anvaya_nadu_trip_plan_v1';
const STORAGE_KEY_BUDGET = 'anvaya_nadu_budget_draft_v1';

const BUDGET_CATEGORIES = [
  { key: 'Transport', color: '#05070B', defaultShare: 0.33, defaultNote: 'Intercity bus, train, or shared cab to and from destination.' },
  { key: 'Stay', color: '#0f172a', defaultShare: 0.20, defaultNote: 'Lodging across nights based on group sharing.' },
  { key: 'Food', color: '#D62828', defaultShare: 0.20, defaultNote: 'Meals, regional Karnataka cuisine, and drinking water.' },
  { key: 'Entry / activities', color: '#FFC928', defaultShare: 0.07, defaultNote: 'ASI monument tickets, museums, or optional local guides.' },
  { key: 'Local transport', color: '#475569', defaultShare: 0.08, defaultNote: 'Autos, local buses, bicycles, or day-trip transfers.' },
  { key: 'Buffer', color: '#94A3B8', defaultShare: 0.12, defaultNote: 'Emergency reserve, parking, tips, and unforeseen costs.' }
];

const TRAIL_PRESETS = [
  {
    id: 'architecture',
    name: 'Architecture Trail',
    route: 'Aihole → Badami → Pattadakal → Hampi',
    origin: 'Bengaluru',
    destinationSlug: 'hampi',
    days: 4,
    travellers: 3,
    budgetInr: 16000,
    pace: 'balanced',
    interests: ['Architecture', 'Sculpture & Stonecraft', 'Photography'],
    trailFocus: 'Architecture Trail: Aihole → Badami → Pattadakal → Hampi'
  },
  {
    id: 'history',
    name: 'History Trail',
    route: 'Hampi → Srirangapatna → Mysuru',
    origin: 'Bengaluru',
    destinationSlug: 'mysuru',
    days: 4,
    travellers: 3,
    budgetInr: 15000,
    pace: 'balanced',
    interests: ['History', 'Culture'],
    trailFocus: 'History Trail: Hampi → Srirangapatna → Mysuru'
  },
  {
    id: 'culture',
    name: 'Culture & Hoysala Trail',
    route: 'Mysuru → Somanathapura → Shravanabelagola → Belur',
    origin: 'Bengaluru',
    destinationSlug: 'belur',
    days: 3,
    travellers: 4,
    budgetInr: 14000,
    pace: 'relaxed',
    interests: ['Culture', 'Sculpture & Stonecraft', 'Family-Friendly'],
    trailFocus: 'Culture Trail: Mysuru → Somanathapura → Shravanabelagola → Belur'
  },
  {
    id: 'senior-package',
    name: 'Senior Citizen Heritage Package',
    route: 'Bengaluru → Belur → Halebidu → Mysuru',
    origin: 'Bengaluru',
    destinationSlug: 'belur',
    days: 3,
    travellers: 4,
    budgetInr: 22000,
    pace: 'relaxed',
    interests: ['Senior-Friendly', 'Culture', 'Architecture'],
    seniorFriendly: true,
    trailFocus: 'Senior-Friendly Step-Free & Wheelchair/Buggy Access Package'
  }
];

const INTEREST_OPTIONS = [
  'History',
  'Architecture',
  'Culture',
  'Photography',
  'Family-Friendly',
  'Senior-Friendly',
  'Sculpture & Stonecraft'
];

const TIER_MULTIPLIERS = {
  student: { label: 'Student / Rail', factor: 0.78, shares: [0.28, 0.16, 0.22, 0.08, 0.12, 0.14] },
  balanced: { label: 'Balanced', factor: 1.0, shares: [0.33, 0.20, 0.20, 0.07, 0.08, 0.12] },
  comfort: { label: 'Comfort', factor: 1.45, shares: [0.32, 0.30, 0.17, 0.06, 0.07, 0.08] }
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInr(amount) {
  const num = Math.round(Number(amount) || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

function buildDefaultBudgetDraft(target = 12000, travellers = 3, days = 3) {
  const items = BUDGET_CATEGORIES.map((cat) => {
    const amountInr = Math.round((target * cat.defaultShare) / 50) * 50;
    return {
      category: cat.key,
      amountInr,
      note: cat.defaultNote
    };
  });
  return {
    source: 'manual',
    targetBudgetInr: target,
    travellers,
    days,
    items,
    modifiedFromAI: false
  };
}

function loadStoredPlan() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PLAN);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.request && typeof parsed.request === 'object' && Array.isArray(parsed.days) && parsed.budget
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function saveStoredPlan(plan) {
  try {
    if (plan) localStorage.setItem(STORAGE_KEY_PLAN, JSON.stringify(plan));
    else localStorage.removeItem(STORAGE_KEY_PLAN);
  } catch {
    // Ignore storage quota errors
  }
}

function loadStoredBudgetDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BUDGET);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.items) && parsed.items.length === 6 ? parsed : null;
  } catch {
    return null;
  }
}

function saveStoredBudgetDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEY_BUDGET, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

const state = {
  roadmapInit: false,
  budgetInit: false,
  isLoading: false,
  activeTrailId: '',
  emergencyBrowseSlug: 'hampi',
  showAllEmergencyAreas: false,
  form: {
    origin: 'Bengaluru',
    destinationSlug: 'hampi',
    days: 3,
    travellers: 3,
    budgetInr: 12000,
    pace: 'balanced',
    interests: ['History', 'Architecture'],
    trailFocus: '',
    seniorFriendly: false,
    seniorNeeds: SENIOR_CARE_NEEDS.map((n) => n.id),
    foodPreference: 'no-preference',
    foodNotes: ''
  },
  plan: loadStoredPlan(),
  budgetDraft: loadStoredBudgetDraft() || buildDefaultBudgetDraft(12000, 3, 3)
};

function syncFormFromPlan(plan) {
  if (!plan?.request) return;
  state.form.origin = plan.request.origin || 'Bengaluru';
  state.form.destinationSlug = plan.request.destinationSlug || 'hampi';
  state.emergencyBrowseSlug = state.form.destinationSlug;
  state.form.days = plan.request.days || 3;
  state.form.travellers = plan.request.travellers || 3;
  state.form.budgetInr = plan.request.budgetInr || 12000;
  state.form.pace = plan.request.pace || 'balanced';
  state.form.interests = Array.isArray(plan.request.interests) && plan.request.interests.length
    ? [...plan.request.interests]
    : ['History', 'Architecture'];
  state.form.trailFocus = plan.request.trailFocus || '';
  state.form.seniorFriendly = Boolean(plan.seniorFriendly || plan.request.seniorFriendly);
  state.form.seniorNeeds = Array.isArray(plan.request.seniorNeeds) && plan.request.seniorNeeds.length
    ? [...plan.request.seniorNeeds]
    : SENIOR_CARE_NEEDS.map((n) => n.id);
  state.form.foodPreference = plan.request.foodPreference || 'no-preference';
  state.form.foodNotes = plan.request.foodNotes || '';
}

function createBudgetDraftFromPlan(plan) {
  const budgetItems = Array.isArray(plan?.budget?.items) ? plan.budget.items : [];
  return {
    source: 'ai',
    targetBudgetInr: plan?.budget?.targetBudgetInr || plan?.request?.budgetInr || 12000,
    travellers: plan?.request?.travellers || 3,
    days: plan?.request?.days || 3,
    items: BUDGET_CATEGORIES.map((cat) => {
      const match = budgetItems.find((i) => i.category === cat.key);
      return {
        category: cat.key,
        amountInr: Math.max(0, Math.round(Number(match?.amountInr) || 0)),
        note: match?.note || cat.defaultNote
      };
    }),
    modifiedFromAI: false
  };
}

function updateBannerStats() {
  const daysEl = document.getElementById('tp-stat-days');
  const budgetEl = document.getElementById('tp-stat-budget');
  if (daysEl) daysEl.textContent = `${state.form.days}d`;
  if (budgetEl) budgetEl.textContent = formatInr(state.form.budgetInr);
}

function applyFormToDOM() {
  const originEl = document.getElementById('tp-origin');
  const destEl = document.getElementById('tp-destination');
  const daysEl = document.getElementById('tp-days');
  const travEl = document.getElementById('tp-travellers');
  const budgetEl = document.getElementById('tp-budget');

  if (originEl) originEl.value = state.form.origin;
  if (destEl) destEl.value = state.form.destinationSlug;
  if (daysEl) daysEl.value = String(state.form.days);
  if (travEl) travEl.value = String(state.form.travellers);
  if (budgetEl) budgetEl.value = String(state.form.budgetInr);

  document.querySelectorAll('#tp-pace-pills [data-pace]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-pace') === state.form.pace);
  });

  document.querySelectorAll('#tp-interests-pills [data-interest]').forEach((btn) => {
    const val = btn.getAttribute('data-interest');
    btn.classList.toggle('active', state.form.interests.includes(val));
  });

  document.querySelectorAll('#tp-trail-presets [data-trail-id]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-trail-id') === state.activeTrailId);
  });

  const seniorChk = document.getElementById('tp-senior-mode');
  if (seniorChk) seniorChk.checked = Boolean(state.form.seniorFriendly);

  const seniorOptions = document.getElementById('tp-senior-options');
  if (seniorOptions) seniorOptions.classList.toggle('hidden', !state.form.seniorFriendly);

  document.querySelectorAll('#tp-food-pills [data-food-pref]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-food-pref') === state.form.foodPreference);
  });

  document.querySelectorAll('#tp-senior-needs-pills [data-senior-need]').forEach((btn) => {
    const val = btn.getAttribute('data-senior-need');
    btn.classList.toggle('active', state.form.seniorNeeds.includes(val));
  });

  const foodNotesEl = document.getElementById('tp-food-notes');
  if (foodNotesEl && foodNotesEl.value !== state.form.foodNotes) {
    foodNotesEl.value = state.form.foodNotes;
  }

  const summaryEl = document.getElementById('tp-options-summary');
  if (summaryEl) {
    const parts = [];
    if (state.form.seniorFriendly) parts.push('Senior mode');
    if (state.form.foodPreference && state.form.foodPreference !== 'any') {
      const label = state.form.foodPreference.replace(/_/g, ' ');
      parts.push(label.charAt(0).toUpperCase() + label.slice(1));
    }
    if (state.form.interests.length > 0) {
      parts.push(`${state.form.interests.length} interest${state.form.interests.length === 1 ? '' : 's'}`);
    }
    summaryEl.textContent = parts.length > 0 ? parts.join(' · ') : 'Optional';
  }

  updateBannerStats();
}

function showRoadmapError(msg) {
  const el = document.getElementById('tp-error-box');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideRoadmapError() {
  const el = document.getElementById('tp-error-box');
  if (!el) return;
  el.textContent = '';
  el.classList.add('hidden');
}

function setRoadmapLoading(loading) {
  state.isLoading = loading;
  const submitBtn = document.getElementById('tp-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? 'Crafting Heritage Route...' : 'Generate AI Roadmap →';
  }
}

function resolveAreaHelplinesForPlan(plan) {
  if (!plan) return [];
  if (Array.isArray(plan.areaHelplines) && plan.areaHelplines.length) {
    return plan.areaHelplines;
  }
  const seen = new Set();
  const list = [];
  const addSlug = (slug) => {
    if (slug && !seen.has(slug)) {
      const entry = getEmergencyHelplinesForArea(slug);
      if (entry) {
        seen.add(slug);
        list.push(entry);
      }
    }
  };
  addSlug(plan.request?.destinationSlug);
  (plan.routeCorridor || []).forEach((s) => addSlug(s.siteSlug));
  (plan.days || []).forEach((d) => (d.stops || []).forEach((st) => addSlug(st.siteSlug)));
  return list;
}

function resolveSeniorFacilitiesForStop(st, plan) {
  const prefId = plan?.request?.foodPreference || 'no-preference';
  if (st?.seniorFacilities?.items?.length) {
    return st.seniorFacilities;
  }
  return evaluateSeniorPlaceFacilities(st?.siteSlug || '', prefId, st?.place || '');
}

function buildPlanTextExport() {
  const lines = [];
  if (state.plan) {
    const req = state.plan.request || state.form;
    const destName = req.destinationName || getDestination(req.destinationSlug)?.name || 'Karnataka';
    const isSenior = Boolean(state.plan.seniorFriendly || req?.seniorFriendly);
    const foodLabel = req?.foodPreferenceLabel ||
      SENIOR_FOOD_PREFERENCES.find((f) => f.id === req?.foodPreference)?.label ||
      'No specific preference';
    lines.push(`ANVAYA NADU — ${String(state.plan.tripTitle || 'HERITAGE JOURNEY').toUpperCase()}`);
    lines.push(`Trail: ${state.plan.trailName || 'Heritage Trail'}${isSenior ? ' [Senior Citizen Package Mode]' : ''}`);
    lines.push(`From: ${req.origin || 'Bengaluru'} -> ${destName}`);
    lines.push(`Duration: ${req.days || 3} days | Travellers: ${req.travellers || 2} | Pace: ${req.pace || 'balanced'}`);
    if (isSenior || (req?.foodPreference && req.foodPreference !== 'no-preference') || req?.foodNotes) {
      lines.push(`Food Preference: ${foodLabel}${req?.foodNotes ? ` (${req.foodNotes})` : ''}`);
    }
    lines.push('');
    lines.push('SUMMARY');
    lines.push(state.plan.summary);
    lines.push('');
    if (state.plan.routeCorridor?.length) {
      lines.push('ROUTE CORRIDOR');
      state.plan.routeCorridor.forEach((s, i) => {
        lines.push(`${i + 1}. ${s.stopName} (${s.role}, ~${s.estimatedHours}h) — ${s.whySelected}`);
      });
      lines.push('');
    }
    if (state.plan.days?.length) {
      lines.push('DAY-BY-DAY ITINERARY');
      const requestedNeeds = new Set(
        Array.isArray(req?.seniorNeeds) && req.seniorNeeds.length
          ? req.seniorNeeds
          : SENIOR_CARE_NEEDS.map((n) => n.id)
      );
      state.plan.days.forEach((d) => {
        lines.push(`Day ${d.dayNumber}: ${d.title} (Base: ${d.baseLocation})`);
        if (d.travelTimeNote) lines.push(`  Transit: ${d.travelTimeNote}`);
        if (d.lightingTip) lines.push(`  Lighting / Timing Tip: ${d.lightingTip}`);
        (d.stops || []).forEach((st) => {
          lines.push(`  - [${st.timeWindow}] ${st.place} (~${st.estimatedMinutes} min): ${st.activity}`);
          if (st.whySelected) lines.push(`    Why selected: ${st.whySelected}`);
          const sf = resolveSeniorFacilitiesForStop(st, state.plan);
          if (isSenior) {
            lines.push('    Senior Care Availability:');
            sf.items
              .filter((item) => item.key === 'foodPreference' || requestedNeeds.has(item.key))
              .forEach((item) => {
                lines.push(`      * ${item.title}: [${item.statusLabel}] ${item.note}`);
              });
            if (st.foodTip) lines.push(`      * Local Dining Tip: ${st.foodTip}`);
          } else {
            const foodItem = sf.items.find((i) => i.key === 'foodPreference');
            if ((req?.foodPreference && req.foodPreference !== 'no-preference') && foodItem) {
              lines.push(`    ${foodItem.title}: [${foodItem.statusLabel}] ${foodItem.note}`);
            }
            if (st.foodTip) lines.push(`    Food Note: ${st.foodTip}`);
          }
        });
        lines.push('');
      });
    }

    const helplines = resolveAreaHelplinesForPlan(state.plan);
    lines.push('EMERGENCY HELPLINE NUMBERS');
    lines.push('Universal (24x7): ' + UNIVERSAL_EMERGENCY_HELPLINES.map((u) => `${u.label}: ${u.number}`).join(' | '));
    helplines.forEach((area) => {
      const nums = (area.districtNumbers || []).map((n) => `${n.label}: ${n.number}`).join(' | ');
      lines.push(`- ${area.areaName}: ${nums}`);
    });
    lines.push('');
  } else {
    lines.push('ANVAYA NADU — KARNATAKA HERITAGE BUDGET SUMMARY');
    lines.push('');
  }

  const draft = state.budgetDraft;
  const total = draft.items.reduce((sum, i) => sum + (Number(i.amountInr) || 0), 0);
  const perPerson = Math.round(total / Math.max(1, draft.travellers));
  const perDay = Math.round(total / Math.max(1, draft.days));

  lines.push('BUDGET BREAKDOWN (ILLUSTRATIVE INR ESTIMATES)');
  draft.items.forEach((i) => {
    lines.push(`- ${i.category}: ${formatInr(i.amountInr)} (${formatInr(Math.round(i.amountInr / Math.max(1, draft.travellers)))} / person)`);
  });
  lines.push(`Total: ${formatInr(total)} | Target: ${formatInr(draft.targetBudgetInr)} | Per Person: ${formatInr(perPerson)} | Per Day: ${formatInr(perDay)}`);
  lines.push('');
  lines.push('Note: Budget figures are illustrative planning estimates. Verify current transport, accommodation, and ASI fees before travel.');

  return lines.join('\n');
}

async function downloadPlanPdf(event) {
  const btn = event?.currentTarget || null;
  const originalLabel = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Preparing PDF...';
  }

  try {
    const response = await fetch('/api/trip-planner/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plan: state.plan,
        budgetDraft: state.budgetDraft
      })
    });

    if (!response.ok) {
      let message = 'Could not generate the PDF itinerary. Please try again.';
      try {
        const errBody = await response.json();
        if (errBody?.error) message = errBody.error;
      } catch {
        // Keep friendly fallback error message
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/i);
    const slug = state.plan?.request?.destinationSlug || 'karnataka-heritage';
    const filename = match?.[1] || `anvaya-nadu-${slug}-itinerary.pdf`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (err) {
    const msg = err?.message || 'Could not generate the PDF itinerary. Please try again.';
    const errorEl = document.getElementById('tp-error-box') || document.getElementById('bg-delta-text');
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.classList?.remove('hidden');
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
  }
}

// ============================================================================
// 1. ROADMAP INITIALIZATION & GENERATION
// ============================================================================
function initRoadmapControls() {
  if (state.roadmapInit) return;
  state.roadmapInit = true;

  // Populate destination dropdown
  const destSelect = document.getElementById('tp-destination');
  if (destSelect) {
    const mvpSlugs = new Set(['hampi', 'aihole', 'badami', 'pattadakal']);
    const mvpOpts = DESTINATIONS.filter((d) => mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');
    const otherOpts = DESTINATIONS.filter((d) => !mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');

    destSelect.innerHTML = `
      <optgroup label="Initial Heritage Circuit (MVP)">${mvpOpts}</optgroup>
      <optgroup label="More Karnataka Destinations">${otherOpts}</optgroup>
    `;
    destSelect.addEventListener('change', (e) => {
      state.form.destinationSlug = e.target.value;
      state.emergencyBrowseSlug = e.target.value;
      state.activeTrailId = '';
      state.form.trailFocus = '';
      applyFormToDOM();
      renderEmergencyDirectory();
    });
  }

  // Render Trail Presets (Section 14)
  const presetsWrap = document.getElementById('tp-trail-presets');
  if (presetsWrap) {
    presetsWrap.innerHTML = TRAIL_PRESETS.map((preset) => `
      <button type="button" class="tp-preset-card" data-trail-id="${escapeHtml(preset.id)}">
        <span class="tp-preset-title">${escapeHtml(preset.name)}</span>
        <span class="tp-preset-route">${escapeHtml(preset.route)}</span>
        <span class="tp-preset-meta">${preset.days} days • ${preset.travellers} travellers • ${formatInr(preset.budgetInr)}</span>
      </button>
    `).join('');

    presetsWrap.querySelectorAll('[data-trail-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = TRAIL_PRESETS.find((p) => p.id === btn.getAttribute('data-trail-id'));
        if (!preset) return;
        state.activeTrailId = preset.id;
        state.form.origin = preset.origin;
        state.form.destinationSlug = preset.destinationSlug;
        state.emergencyBrowseSlug = preset.destinationSlug;
        state.form.days = preset.days;
        state.form.travellers = preset.travellers;
        state.form.budgetInr = preset.budgetInr;
        state.form.pace = preset.pace;
        state.form.interests = [...preset.interests];
        state.form.trailFocus = preset.trailFocus;
        state.form.seniorFriendly = Boolean(preset.seniorFriendly);
        applyFormToDOM();
        renderEmergencyDirectory();
      });
    });
  }

  // Populate General Food Preference Pills (All Trips)
  const foodPillsWrap = document.getElementById('tp-food-pills');
  if (foodPillsWrap) {
    foodPillsWrap.innerHTML = SENIOR_FOOD_PREFERENCES.map((pref) => `
      <button type="button" class="filter-pill ${state.form.foodPreference === pref.id ? 'active' : ''}" data-food-pref="${escapeHtml(pref.id)}">
        ${escapeHtml(pref.label)}
      </button>
    `).join('');

    foodPillsWrap.querySelectorAll('[data-food-pref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-food-pref') || 'no-preference';
        state.form.foodPreference = val;
        applyFormToDOM();
        renderEmergencyDirectory();
      });
    });
  }

  // Populate Specific Senior Care Priority Pills
  const needsPillsWrap = document.getElementById('tp-senior-needs-pills');
  if (needsPillsWrap) {
    needsPillsWrap.innerHTML = SENIOR_CARE_NEEDS.map((need) => `
      <button type="button" class="filter-pill ${state.form.seniorNeeds.includes(need.id) ? 'active' : ''}" data-senior-need="${escapeHtml(need.id)}">
        ${escapeHtml(need.label)}
      </button>
    `).join('');

    needsPillsWrap.querySelectorAll('[data-senior-need]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-senior-need');
        if (!val) return;
        const exists = state.form.seniorNeeds.includes(val);
        if (exists && state.form.seniorNeeds.length > 1) {
          state.form.seniorNeeds = state.form.seniorNeeds.filter((n) => n !== val);
        } else if (!exists) {
          state.form.seniorNeeds.push(val);
        }
        applyFormToDOM();
      });
    });
  }

  document.getElementById('tp-food-notes')?.addEventListener('input', (e) => {
    state.form.foodNotes = e.target.value.slice(0, 120);
  });

  // Populate Interest Multi-Select Pills
  const interestsWrap = document.getElementById('tp-interests-pills');
  if (interestsWrap) {
    interestsWrap.innerHTML = INTEREST_OPTIONS.map((interest) => `
      <button type="button" class="filter-pill ${state.form.interests.includes(interest) ? 'active' : ''}" data-interest="${escapeHtml(interest)}">
        ${escapeHtml(interest)}
      </button>
    `).join('');

    interestsWrap.querySelectorAll('[data-interest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-interest');
        if (!val) return;
        const exists = state.form.interests.includes(val);
        if (exists && state.form.interests.length > 1) {
          state.form.interests = state.form.interests.filter((i) => i !== val);
        } else if (!exists) {
          state.form.interests.push(val);
        }
        if (val === 'Senior-Friendly') {
          state.form.seniorFriendly = state.form.interests.includes('Senior-Friendly');
        }
        state.activeTrailId = '';
        state.form.trailFocus = '';
        applyFormToDOM();
      });
    });
  }

  // Senior Citizen Package Mode checkbox
  document.getElementById('tp-senior-mode')?.addEventListener('change', (e) => {
    const enabled = Boolean(e.target.checked);
    state.form.seniorFriendly = enabled;
    if (enabled) {
      if (!state.form.interests.includes('Senior-Friendly')) {
        state.form.interests.push('Senior-Friendly');
      }
      state.form.pace = 'relaxed';
    } else {
      state.form.interests = state.form.interests.filter((i) => i !== 'Senior-Friendly');
      if (state.form.interests.length === 0) state.form.interests = ['History', 'Architecture'];
    }
    state.activeTrailId = '';
    applyFormToDOM();
  });

  // Pace Pills
  document.querySelectorAll('#tp-pace-pills [data-pace]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.form.pace = btn.getAttribute('data-pace') || 'balanced';
      applyFormToDOM();
    });
  });

  // Live numeric sync for banner stats
  document.getElementById('tp-origin')?.addEventListener('input', (e) => {
    state.form.origin = e.target.value;
  });
  document.getElementById('tp-days')?.addEventListener('input', (e) => {
    state.form.days = Math.min(7, Math.max(1, Number(e.target.value) || 3));
    updateBannerStats();
  });
  document.getElementById('tp-travellers')?.addEventListener('input', (e) => {
    state.form.travellers = Math.min(12, Math.max(1, Number(e.target.value) || 1));
  });
  document.getElementById('tp-budget')?.addEventListener('input', (e) => {
    state.form.budgetInr = Math.max(1000, Number(e.target.value) || 12000);
    updateBannerStats();
  });

  // Submit handler
  const form = document.getElementById('tp-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      void handleGeneratePlan();
    });
  }

  document.getElementById('tp-reset-btn')?.addEventListener('click', resetRoadmapPlan);

  if (state.plan) {
    syncFormFromPlan(state.plan);
  }
  applyFormToDOM();
}

function resetRoadmapPlan() {
  state.plan = null;
  saveStoredPlan(null);
  state.budgetDraft = buildDefaultBudgetDraft(12000, 3, 3);
  saveStoredBudgetDraft(state.budgetDraft);
  state.activeTrailId = null;
  state.form = {
    origin: 'Bengaluru',
    destinationSlug: 'hampi',
    days: 3,
    travellers: 3,
    budgetInr: 12000,
    pace: 'balanced',
    interests: ['History', 'Architecture'],
    trailFocus: '',
    seniorFriendly: false,
    seniorNeeds: SENIOR_CARE_NEEDS.map((n) => n.id),
    foodPreference: 'no-preference',
    foodNotes: ''
  };
  hideRoadmapError();
  applyFormToDOM();
  renderRoadmapResults();
  if (state.budgetInit) {
    renderBudgetViewContent();
  }
}

async function handleGeneratePlan() {
  if (state.isLoading) return;
  hideRoadmapError();

  const origin = (document.getElementById('tp-origin')?.value || '').trim();
  const destinationSlug = document.getElementById('tp-destination')?.value || state.form.destinationSlug;
  const days = Math.round(Number(document.getElementById('tp-days')?.value) || state.form.days);
  const travellers = Math.round(Number(document.getElementById('tp-travellers')?.value) || state.form.travellers);
  const budgetInr = Math.round(Number(document.getElementById('tp-budget')?.value) || state.form.budgetInr);

  if (origin.length < 2) {
    showRoadmapError('Please enter a starting city (for example: Bengaluru, Hubballi, or Mysuru).');
    return;
  }

  const foodNotesEl = document.getElementById('tp-food-notes');
  if (foodNotesEl) {
    state.form.foodNotes = (foodNotesEl.value || '').trim().slice(0, 120);
  }

  state.form.origin = origin;
  state.form.destinationSlug = destinationSlug;
  state.emergencyBrowseSlug = destinationSlug;
  state.form.days = days;
  state.form.travellers = travellers;
  state.form.budgetInr = budgetInr;
  updateBannerStats();

  setRoadmapLoading(true);
  renderRoadmapResults({ loading: true });

  try {
    const data = await fetchJsonWithTimeout('/api/trip-planner/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin,
        destinationSlug,
        days,
        travellers,
        budgetInr,
        interests: state.form.interests,
        pace: state.form.pace,
        trailFocus: state.form.trailFocus,
        seniorFriendly: state.form.seniorFriendly,
        seniorNeeds: state.form.seniorNeeds,
        foodPreference: state.form.foodPreference,
        foodNotes: state.form.foodNotes
      })
    });

    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      !data.request ||
      typeof data.request !== 'object' ||
      !Array.isArray(data.days) ||
      data.days.length === 0 ||
      !data.budget ||
      typeof data.budget !== 'object' ||
      !Array.isArray(data.budget.items)
    ) {
      throw new Error('The AI Travel Planner returned an incomplete itinerary payload. Please try again.');
    }

    state.plan = data;
    saveStoredPlan(data);
    state.budgetDraft = createBudgetDraftFromPlan(data);
    saveStoredBudgetDraft(state.budgetDraft);
    renderRoadmapResults();
    renderEmergencyDirectory();
  } catch (err) {
    showRoadmapError(err.message || 'Unable to reach the AI Travel Planner service.');
    renderRoadmapResults();
  } finally {
    setRoadmapLoading(false);
  }
}

function renderStopDeepLinks(stop) {
  if (!stop.siteSlug) return '';
  const dest = getDestination(stop.siteSlug);
  if (!dest) return '';

  const links = [];
  if (stop.monumentSlug) {
    const mon = getMonument(stop.siteSlug, stop.monumentSlug);
    if (mon && mon.modelStatus === 'available') {
      links.push(`<a href="#/3d-world/${escapeHtml(stop.siteSlug)}/${escapeHtml(stop.monumentSlug)}" class="tp-stop-link tp-stop-link-accent">3D View</a>`);
    }
  }
  links.push(`<a href="#/map/${escapeHtml(stop.siteSlug)}" class="tp-stop-link">Map</a>`);
  links.push(`<a href="#/timeline/${escapeHtml(stop.siteSlug)}" class="tp-stop-link">Timeline</a>`);
  links.push(`<a href="#/ai-guide/${escapeHtml(stop.siteSlug)}${stop.monumentSlug ? `/${escapeHtml(stop.monumentSlug)}` : ''}" class="tp-stop-link">AI Guide</a>`);

  return `<div class="tp-stop-links">${links.join('')}</div>`;
}

function renderFacilityStatusPill(status, statusLabel) {
  const statusClass = status === 'available'
    ? 'avail'
    : status === 'not_available'
      ? 'unavail'
      : 'partial';
  return `<span class="tp-avail-status ${statusClass}">${escapeHtml(statusLabel)}</span>`;
}

function renderSeniorStopMatrix(st, plan) {
  const isSenior = Boolean(plan?.seniorFriendly || plan?.request?.seniorFriendly);
  const foodPrefId = plan?.request?.foodPreference || 'no-preference';
  const evalData = resolveSeniorFacilitiesForStop(st, plan);

  if (!isSenior) {
    if (foodPrefId === 'no-preference' && !st.foodTip) return '';
    const foodItem = evalData.items.find((i) => i.key === 'foodPreference');
    return `
      <div class="tp-food-fit-row" aria-label="Dining suitability for ${escapeHtml(st.place)}">
        ${foodItem ? `
          <div class="tp-senior-check-head" style="width: 100%;">
            <span class="tp-senior-check-label">${escapeHtml(foodItem.title)}</span>
            ${renderFacilityStatusPill(foodItem.status, foodItem.statusLabel)}
          </div>
          <span class="tp-food-fit-note">${escapeHtml(foodItem.note)}</span>
        ` : ''}
        ${st.foodTip ? `<span class="tp-food-fit-note"><strong>Local Tip:</strong> ${escapeHtml(st.foodTip)}</span>` : ''}
      </div>
    `;
  }

  const requestedNeeds = new Set(
    Array.isArray(plan?.request?.seniorNeeds) && plan.request.seniorNeeds.length
      ? plan.request.seniorNeeds
      : SENIOR_CARE_NEEDS.map((n) => n.id)
  );
  const itemsToShow = evalData.items.filter((item) => item.key === 'foodPreference' || requestedNeeds.has(item.key));

  const itemsHtml = itemsToShow.map((item) => `
    <div class="tp-senior-check-item">
      <div class="tp-senior-check-head">
        <span class="tp-senior-check-label">${escapeHtml(item.title)}</span>
        ${renderFacilityStatusPill(item.status, item.statusLabel)}
      </div>
      <p class="tp-senior-check-note">${escapeHtml(item.note)}</p>
    </div>
  `).join('');

  return `
    <div class="tp-senior-stop-matrix" aria-label="Senior Care Availability for ${escapeHtml(st.place)}">
      <div class="tp-senior-matrix-title">Senior Care &amp; Facility Availability</div>
      <div class="tp-senior-check-grid">${itemsHtml}</div>
      ${st.foodTip ? `<div class="tp-senior-food-tip"><strong>Local Food Note:</strong> ${escapeHtml(st.foodTip)}</div>` : ''}
      ${st.seniorFacilityNote ? `<div class="tp-senior-food-tip"><strong>On-Site Guidance:</strong> ${escapeHtml(st.seniorFacilityNote)}</div>` : ''}
    </div>
  `;
}

function renderHelplineChipList(numbers) {
  return (numbers || []).map((n) => `
    <div class="tp-helpline-row">
      <span class="tp-helpline-label">${escapeHtml(n.label)}</span>
      <a href="tel:${escapeHtml(n.tel || n.number)}" class="tp-helpline-tel">${escapeHtml(n.number)}</a>
    </div>
  `).join('');
}

function renderEmergencyDirectory() {
  const host = document.getElementById('tp-emergency-directory');
  if (!host) return;

  const selectedSlug = state.emergencyBrowseSlug || state.form.destinationSlug || 'hampi';
  const selectedDest = getDestination(selectedSlug);
  const areaFacilities = evaluateSeniorPlaceFacilities(selectedSlug, state.form.foodPreference, selectedDest?.name || '');

  const areasToRender = state.showAllEmergencyAreas
    ? DESTINATIONS.map((d) => getEmergencyHelplinesForArea(d.slug)).filter(Boolean)
    : [getEmergencyHelplinesForArea(selectedSlug)].filter(Boolean);

  const areaOptionsHtml = DESTINATIONS.map((d) => `
    <option value="${escapeHtml(d.slug)}" ${d.slug === selectedSlug ? 'selected' : ''}>
      ${escapeHtml(d.name)} (${escapeHtml(d.district)} District)
    </option>
  `).join('');

  host.innerHTML = `
    <div class="tp-card-head tp-helpline-dir-head">
      <div>
        <h3 class="tp-card-title">Area Facility Availability &amp; Emergency Helplines</h3>
        <span class="tp-card-sub">Check wheelchair, resting spots, guide, washrooms, medical access, food suitability &amp; local emergency numbers for any Karnataka area</span>
      </div>
      <div class="tp-helpline-controls">
        <select id="tp-emergency-area-select" class="ai-site-select tp-select" aria-label="Select Karnataka Heritage Area for Facilities and Emergency Helplines">
          ${areaOptionsHtml}
        </select>
        <button type="button" id="tp-emergency-all-btn" class="btn btn-stone btn-sm">
          ${state.showAllEmergencyAreas ? 'Show Selected Area Only' : 'Show All 13 Areas'}
        </button>
      </div>
    </div>

    <div class="tp-area-facilities-block" aria-label="Facility Availability in ${escapeHtml(selectedDest?.name || selectedSlug)}">
      <div class="tp-senior-matrix-title" style="margin-bottom: 0;">
        Facility &amp; Food Availability in ${escapeHtml(areaFacilities.areaName || selectedDest?.name || selectedSlug)}
      </div>
      <div class="tp-area-facilities-grid">
        ${areaFacilities.items.map((item) => `
          <div class="tp-senior-check-item">
            <div class="tp-senior-check-head">
              <span class="tp-senior-check-label">${escapeHtml(item.title)}</span>
              ${renderFacilityStatusPill(item.status, item.statusLabel)}
            </div>
            <p class="tp-senior-check-note">${escapeHtml(item.note)}</p>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="tp-universal-helplines">
      <div class="tp-helpline-subhead">All-Karnataka &amp; National 24×7 Helplines</div>
      <div class="tp-universal-grid">
        ${UNIVERSAL_EMERGENCY_HELPLINES.map((u) => `
          <div class="tp-universal-item">
            <span class="tp-universal-name">${escapeHtml(u.label)}</span>
            <a href="tel:${escapeHtml(u.tel)}" class="tp-helpline-tel">${escapeHtml(u.number)}</a>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="tp-area-helplines-grid ${state.showAllEmergencyAreas ? 'all-areas' : ''}">
      ${areasToRender.map((area) => `
        <div class="tp-area-helpline-box">
          <div class="tp-area-helpline-name">${escapeHtml(area.areaName)}</div>
          ${renderHelplineChipList(area.districtNumbers)}
        </div>
      `).join('')}
    </div>
  `;

  document.getElementById('tp-emergency-area-select')?.addEventListener('change', (e) => {
    state.emergencyBrowseSlug = e.target.value;
    state.showAllEmergencyAreas = false;
    renderEmergencyDirectory();
  });

  document.getElementById('tp-emergency-all-btn')?.addEventListener('click', () => {
    state.showAllEmergencyAreas = !state.showAllEmergencyAreas;
    renderEmergencyDirectory();
  });
}

function renderRoadmapResults({ loading = false } = {}) {
  const container = document.getElementById('tp-results-area');
  if (!container) return;

  if (loading) {
    container.innerHTML = `
      <div class="tp-loading-box">
        <div class="viewer-spinner" style="width: 36px; height: 36px; border-width: 3px; border-color: rgba(15,23,42,0.15); border-top-color: var(--color-terracotta);"></div>
        <div>
          <h3 class="tp-loading-title">Planning Your Karnataka Heritage Route</h3>
          <p class="tp-loading-desc">
            Sequencing stops from ${escapeHtml(state.form.origin)} to ${escapeHtml(getDestination(state.form.destinationSlug)?.name || state.form.destinationSlug)}, checking senior care facilities &amp; emergency helplines, and reconciling your ${formatInr(state.form.budgetInr)} group budget...
          </p>
        </div>
      </div>
    `;
    return;
  }

  if (!state.plan) {
    container.innerHTML = `
      <div class="tp-empty-card">
        <span class="tag-pill tag-sandstone">READY TO PLAN</span>
        <h2 class="tp-empty-title">Build a Story-Driven Heritage Itinerary</h2>
        <p class="tp-empty-desc">
          Pick one of the curated heritage trail presets above or enter your origin, destination, duration, travellers, interests, and target INR budget. Tick Senior Citizen Package Mode to choose food preferences and inspect per-stop guide, wheelchair, resting spot, comfort spot, and medical help availability.
        </p>
        <div class="tp-empty-actions">
          <a href="#/budget" class="btn btn-stone btn-sm">Open Budget Calculator &rarr;</a>
          <a href="#/map" class="btn btn-outline btn-sm">Preview Sites on Map</a>
        </div>
      </div>
    `;
    return;
  }

  const plan = state.plan;
  const planReq = plan.request || state.form || {};
  const reqOrigin = planReq.origin || state.form.origin || 'Bengaluru';
  const reqDestName = planReq.destinationName || getDestination(planReq.destinationSlug || state.form.destinationSlug)?.name || 'Karnataka';
  const reqDays = Number(planReq.days || state.form.days || 3);
  const reqTravellers = Number(planReq.travellers || state.form.travellers || 2);
  const isSeniorPlan = Boolean(plan.seniorFriendly || planReq.seniorFriendly);
  const foodLabel = planReq.foodPreferenceLabel ||
    SENIOR_FOOD_PREFERENCES.find((f) => f.id === planReq.foodPreference)?.label ||
    'No specific preference';
  const budgetTotal = plan.budget?.totalInr || 0;
  const within = plan.budget?.withinBudget;
  const delta = Math.abs(plan.budget?.deltaInr || 0);
  const planHelplines = resolveAreaHelplinesForPlan(plan);

  const corridorHtml = (plan.routeCorridor || []).map((stop, idx) => `
    <div class="tp-corridor-step">
      <div class="tp-corridor-num">${idx + 1}</div>
      <div class="tp-corridor-body">
        <div class="tp-corridor-top">
          <strong>${escapeHtml(stop.stopName)}</strong>
          <span class="tp-corridor-role">${escapeHtml(stop.role)} • ~${escapeHtml(stop.estimatedHours)}h</span>
        </div>
        <p>${escapeHtml(stop.whySelected)}</p>
        ${stop.siteSlug ? `
          <div class="tp-stop-links" style="margin-top: 6px;">
            <a href="#/3d-world/${escapeHtml(stop.siteSlug)}" class="tp-stop-link">Location Page</a>
            <a href="#/map/${escapeHtml(stop.siteSlug)}" class="tp-stop-link">Map</a>
            <a href="#/timeline/${escapeHtml(stop.siteSlug)}" class="tp-stop-link">Timeline</a>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');

  const daysHtml = (plan.days || []).map((day) => `
    <article class="tp-day-card">
      <header class="tp-day-header">
        <div>
          <span class="tp-day-badge">DAY ${escapeHtml(day.dayNumber)}</span>
          <h3 class="tp-day-title">${escapeHtml(day.title)}</h3>
        </div>
        <span class="tp-day-base">Base: ${escapeHtml(day.baseLocation)}</span>
      </header>
      ${(day.travelTimeNote || day.lightingTip) ? `
        <div class="tp-day-notes">
          ${day.travelTimeNote ? `<span><strong>Transit:</strong> ${escapeHtml(day.travelTimeNote)}</span>` : ''}
          ${day.lightingTip ? `<span><strong>Lighting / Timing:</strong> ${escapeHtml(day.lightingTip)}</span>` : ''}
        </div>
      ` : ''}
      <div class="tp-stops-list">
        ${(day.stops || []).map((st) => `
          <div class="tp-stop-row">
            <div class="tp-stop-time">
              <span>${escapeHtml(st.timeWindow)}</span>
              <small>~${escapeHtml(st.estimatedMinutes)} min</small>
            </div>
            <div class="tp-stop-body">
              <div class="tp-stop-head">
                <h4 class="tp-stop-name">${escapeHtml(st.place)}</h4>
                ${st.entryNote ? `<span class="tp-stop-entry">${escapeHtml(st.entryNote)}</span>` : ''}
              </div>
              <p class="tp-stop-activity">${escapeHtml(st.activity)}</p>
              ${st.whySelected ? `<p class="tp-stop-why"><strong>Why selected:</strong> ${escapeHtml(st.whySelected)}</p>` : ''}
              ${(!isSeniorPlan && st.foodTip) ? `<p class="tp-stop-why"><strong>Food Note:</strong> ${escapeHtml(st.foodTip)}</p>` : ''}
              ${renderSeniorStopMatrix(st, plan)}
              ${renderStopDeepLinks(st)}
            </div>
          </div>
        `).join('')}
      </div>
    </article>
  `).join('');

  const budgetRowsHtml = (plan.budget?.items || []).map((item) => {
    const meta = BUDGET_CATEGORIES.find((c) => c.key === item.category) || { color: '#0f172a' };
    return `
      <div class="tp-mini-budget-row">
        <span class="tp-mini-budget-label">
          <span class="tp-cat-dot" style="background-color: ${meta.color};"></span>
          ${escapeHtml(item.category)}
        </span>
        <strong>${formatInr(item.amountInr)}</strong>
      </div>
    `;
  }).join('');

  const tipsHtml = (plan.optimizationTips || []).map((tip) => `<li>${escapeHtml(tip)}</li>`).join('');

  container.innerHTML = `
    <div class="tp-plan-header-card">
      <div class="tp-plan-header-top">
        <div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <span class="tag-pill tag-terracotta">${escapeHtml(plan.trailName)}</span>
            ${isSeniorPlan ? '<span class="tag-pill tag-forest">SENIOR CITIZEN PACKAGE</span>' : ''}
          </div>
          <h2 class="tp-plan-title">${escapeHtml(plan.tripTitle)}</h2>
          <p class="tp-plan-summary">${escapeHtml(plan.summary)}</p>
        </div>
        <div class="tp-plan-header-actions">
          <a href="#/budget" class="btn btn-forest btn-sm">Adjust Budget &rarr;</a>
          <button type="button" id="tp-export-btn" class="btn btn-stone btn-sm">Download PDF Itinerary</button>
          <button type="button" id="tp-plan-reset-btn" class="btn btn-outline btn-sm">Reset Plan</button>
        </div>
      </div>

      <div class="tp-plan-meta-strip">
        <div><small>Route</small><strong>${escapeHtml(reqOrigin)} &rarr; ${escapeHtml(reqDestName)}</strong></div>
        <div><small>Duration</small><strong>${escapeHtml(reqDays)} Day${reqDays === 1 ? '' : 's'}</strong></div>
        <div><small>Group</small><strong>${escapeHtml(reqTravellers)} Traveller${reqTravellers === 1 ? '' : 's'}</strong></div>
        <div><small>Estimated Total</small><strong>${formatInr(budgetTotal)} (${formatInr(plan.budget?.perPersonInr)}/person)</strong></div>
        ${(isSeniorPlan || (planReq.foodPreference && planReq.foodPreference !== 'no-preference')) ? `<div><small>Food Preference</small><strong>${escapeHtml(foodLabel)}</strong></div>` : ''}
      </div>

      ${plan.bestTimeNote ? `<div class="tp-season-note"><strong>Best Timing:</strong> ${escapeHtml(plan.bestTimeNote)}</div>` : ''}
    </div>

    <div class="tp-results-grid">
      <div class="tp-itinerary-col">
        <section class="tp-card">
          <div class="tp-card-head">
            <h3 class="tp-card-title">Personalized Route Corridor</h3>
            <span class="tp-card-sub">Ordered sequence &amp; selection rationale</span>
          </div>
          ${plan.routeRationale ? `<p class="tp-rationale-lead">${escapeHtml(plan.routeRationale)}</p>` : ''}
          <div class="tp-corridor-list">${corridorHtml}</div>
        </section>

        <section class="tp-days-stack">
          ${daysHtml}
        </section>
      </div>

      <aside class="tp-sidebar-col">
        <div class="tp-card tp-budget-preview-card">
          <div class="tp-card-head">
            <h3 class="tp-card-title">AI Budget Snapshot</h3>
            <span class="tp-delta-pill ${within ? 'ok' : 'warn'}">
              ${within ? `${formatInr(delta)} under target` : `${formatInr(delta)} over target`}
            </span>
          </div>
          <div class="tp-mini-budget-list">${budgetRowsHtml}</div>
          <div class="tp-mini-budget-total">
            <span>Estimated Group Total</span>
            <strong>${formatInr(budgetTotal)}</strong>
          </div>
          <p class="tp-disclaimer">${escapeHtml(plan.disclaimer || '')}</p>
          <a href="#/budget" class="btn btn-terracotta btn-sm" style="width: 100%; margin-top: 8px;">Open Full Budget Planner &rarr;</a>
        </div>

        <div class="tp-card tp-helpline-sidebar-card" aria-label="Trip Area Emergency Helpline Numbers">
          <div class="tp-card-head">
            <h3 class="tp-card-title">Emergency Helplines</h3>
            <span class="tp-card-sub">For areas on this trip</span>
          </div>
          <div class="tp-sidebar-universal-strip">
            <span><strong>112</strong> Emergency</span>
            <span><strong>108</strong> Ambulance</span>
            <span><strong>14567</strong> Elderline</span>
            <span><strong>104</strong> Health</span>
          </div>
          <div class="tp-sidebar-area-list">
            ${planHelplines.map((area) => `
              <div class="tp-area-helpline-box compact">
                <div class="tp-area-helpline-name">${escapeHtml(area.areaName)}</div>
                ${renderHelplineChipList(area.districtNumbers)}
              </div>
            `).join('')}
          </div>
        </div>

        ${tipsHtml ? `
          <div class="tp-card">
            <div class="tp-card-head">
              <h3 class="tp-card-title">Cost &amp; Pacing Tips</h3>
            </div>
            <ul class="tp-tips-list">${tipsHtml}</ul>
          </div>
        ` : ''}
      </aside>
    </div>
  `;

  document.getElementById('tp-export-btn')?.addEventListener('click', downloadPlanPdf);
  document.getElementById('tp-plan-reset-btn')?.addEventListener('click', resetRoadmapPlan);
}

// ============================================================================
// 2. BUDGET PLANNER INITIALIZATION & LIVE CALCULATOR (#/budget)
// ============================================================================
function initBudgetControls() {
  if (state.budgetInit) return;
  state.budgetInit = true;

  document.getElementById('bg-travellers-input')?.addEventListener('input', (e) => {
    state.budgetDraft.travellers = Math.min(12, Math.max(1, Math.round(Number(e.target.value) || 1)));
    state.form.travellers = state.budgetDraft.travellers;
    saveStoredBudgetDraft(state.budgetDraft);
    renderBudgetTotalsOnly();
  });

  document.getElementById('bg-days-input')?.addEventListener('input', (e) => {
    state.budgetDraft.days = Math.min(7, Math.max(1, Math.round(Number(e.target.value) || 1)));
    state.form.days = state.budgetDraft.days;
    saveStoredBudgetDraft(state.budgetDraft);
    renderBudgetTotalsOnly();
  });

  document.getElementById('bg-target-input')?.addEventListener('input', (e) => {
    state.budgetDraft.targetBudgetInr = Math.max(1000, Math.round(Number(e.target.value) || 1000));
    state.form.budgetInr = state.budgetDraft.targetBudgetInr;
    saveStoredBudgetDraft(state.budgetDraft);
    renderBudgetTotalsOnly();
  });

  document.querySelectorAll('#bg-tier-pills [data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = TIER_MULTIPLIERS[btn.getAttribute('data-tier')];
      if (!tier) return;
      document.querySelectorAll('#bg-tier-pills [data-tier]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const baseTarget = state.plan?.budget?.targetBudgetInr || state.budgetDraft.targetBudgetInr || 12000;
      const scaledTotal = Math.round((baseTarget * tier.factor) / 100) * 100;
      state.budgetDraft.items = BUDGET_CATEGORIES.map((cat, idx) => ({
        ...state.budgetDraft.items[idx],
        category: cat.key,
        amountInr: Math.round((scaledTotal * tier.shares[idx]) / 50) * 50
      }));
      state.budgetDraft.modifiedFromAI = state.budgetDraft.source === 'ai';
      saveStoredBudgetDraft(state.budgetDraft);
      renderBudgetViewContent();
    });
  });

  document.getElementById('bg-reset-btn')?.addEventListener('click', () => {
    document.querySelectorAll('#bg-tier-pills [data-tier]').forEach((b) => b.classList.remove('active'));
    state.budgetDraft = buildDefaultBudgetDraft(12000, 3, 3);
    state.form.budgetInr = 12000;
    state.form.travellers = 3;
    state.form.days = 3;
    saveStoredBudgetDraft(state.budgetDraft);
    renderBudgetViewContent();
    applyFormToDOM();
  });
}

function renderBudgetTotalsOnly() {
  const draft = state.budgetDraft;
  const total = draft.items.reduce((sum, i) => sum + (Number(i.amountInr) || 0), 0);
  const travellers = Math.max(1, draft.travellers);
  const days = Math.max(1, draft.days);
  const delta = draft.targetBudgetInr - total;

  const totalEl = document.getElementById('bg-total-value');
  const ppEl = document.getElementById('bg-per-person-value');
  const pdEl = document.getElementById('bg-per-day-value');
  const deltaBadge = document.getElementById('bg-delta-badge');
  const deltaText = document.getElementById('bg-delta-text');

  if (totalEl) totalEl.textContent = formatInr(total);
  if (ppEl) ppEl.textContent = formatInr(Math.round(total / travellers));
  if (pdEl) pdEl.textContent = formatInr(Math.round(total / days));

  if (deltaBadge) {
    deltaBadge.classList.toggle('ok', delta >= 0);
    deltaBadge.classList.toggle('warn', delta < 0);
    deltaBadge.textContent = delta >= 0 ? 'Within Target' : 'Over Target';
  }
  if (deltaText) {
    deltaText.textContent = delta >= 0
      ? `${formatInr(delta)} remaining below your ${formatInr(draft.targetBudgetInr)} target`
      : `${formatInr(Math.abs(delta))} above your ${formatInr(draft.targetBudgetInr)} target`;
  }

  // Update stacked bar
  const bar = document.getElementById('bg-stacked-bar');
  if (bar) {
    const safeTotal = Math.max(1, total);
    bar.innerHTML = draft.items.map((item, idx) => {
      const cat = BUDGET_CATEGORIES[idx];
      const pct = Math.max(0, (item.amountInr / safeTotal) * 100);
      return `<div class="bg-bar-seg" style="width: ${pct.toFixed(2)}%; background-color: ${cat.color};" title="${escapeHtml(item.category)}: ${formatInr(item.amountInr)} (${Math.round(pct)}%)"></div>`;
    }).join('');
  }

  // Update per-row share & per-person readouts
  draft.items.forEach((item, idx) => {
    const safeTotal = Math.max(1, total);
    const pct = Math.round((item.amountInr / safeTotal) * 100);
    const shareEl = document.getElementById(`bg-share-${idx}`);
    const rowPpEl = document.getElementById(`bg-pp-${idx}`);
    if (shareEl) shareEl.textContent = `${pct}%`;
    if (rowPpEl) rowPpEl.textContent = `${formatInr(Math.round(item.amountInr / travellers))} / person`;
  });
}

function renderBudgetViewContent() {
  const draft = state.budgetDraft;
  const travInput = document.getElementById('bg-travellers-input');
  const daysInput = document.getElementById('bg-days-input');
  const targetInput = document.getElementById('bg-target-input');
  if (travInput) travInput.value = String(draft.travellers);
  if (daysInput) daysInput.value = String(draft.days);
  if (targetInput) targetInput.value = String(draft.targetBudgetInr);

  const titleEl = document.getElementById('bg-summary-title');
  const subEl = document.getElementById('bg-summary-subtitle');

  if (state.plan) {
    if (titleEl) titleEl.textContent = state.plan.tripTitle;
    if (subEl) subEl.textContent = `${state.plan.request.origin} → ${state.plan.request.destinationName} • ${state.plan.trailName}`;
  } else {
    if (titleEl) titleEl.textContent = 'Karnataka Expedition Budget Calculator';
    if (subEl) subEl.textContent = 'Illustrative 6-category planner • Hampi, Aihole, Badami, Pattadakal & beyond';
  }

  const list = document.getElementById('bg-categories-list');
  if (list) {
    const sliderMax = Math.max(25000, Math.round(draft.targetBudgetInr * 0.8 / 500) * 500);
    list.innerHTML = draft.items.map((item, idx) => {
      const cat = BUDGET_CATEGORIES[idx];
      return `
        <div class="bg-cat-row">
          <div class="bg-cat-info">
            <div class="bg-cat-title-line">
              <span class="tp-cat-dot" style="background-color: ${cat.color};"></span>
              <span class="bg-cat-name">${escapeHtml(item.category)}</span>
              <span id="bg-share-${idx}" class="bg-cat-share">0%</span>
            </div>
            <p class="bg-cat-note">${escapeHtml(item.note)}</p>
          </div>
          <div class="bg-cat-controls">
            <input type="range" class="bg-cat-slider" data-bg-idx="${idx}" min="0" max="${sliderMax}" step="100" value="${Math.min(sliderMax, item.amountInr)}" aria-label="${escapeHtml(item.category)} slider">
            <div class="bg-cat-num-wrap">
              <span class="bg-rupee">₹</span>
              <input type="number" class="bg-cat-num" data-bg-idx="${idx}" min="0" max="500000" step="50" value="${item.amountInr}" aria-label="${escapeHtml(item.category)} amount in INR">
            </div>
            <span id="bg-pp-${idx}" class="bg-cat-pp">₹0 / person</span>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.bg-cat-slider').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const idx = Number(e.target.getAttribute('data-bg-idx'));
        const val = Math.max(0, Math.round(Number(e.target.value) || 0));
        state.budgetDraft.items[idx].amountInr = val;
        state.budgetDraft.modifiedFromAI = state.budgetDraft.source === 'ai';
        const numInput = list.querySelector(`.bg-cat-num[data-bg-idx="${idx}"]`);
        if (numInput) numInput.value = String(val);
        saveStoredBudgetDraft(state.budgetDraft);
        renderBudgetTotalsOnly();
      });
    });

    list.querySelectorAll('.bg-cat-num').forEach((input) => {
      input.addEventListener('input', (e) => {
        const idx = Number(e.target.getAttribute('data-bg-idx'));
        const val = Math.max(0, Math.round(Number(e.target.value) || 0));
        state.budgetDraft.items[idx].amountInr = val;
        state.budgetDraft.modifiedFromAI = state.budgetDraft.source === 'ai';
        const slider = list.querySelector(`.bg-cat-slider[data-bg-idx="${idx}"]`);
        if (slider) slider.value = String(Math.min(Number(slider.max), val));
        saveStoredBudgetDraft(state.budgetDraft);
        renderBudgetTotalsOnly();
      });
    });
  }

  const tipsCard = document.getElementById('bg-tips-card');
  const tipsList = document.getElementById('bg-tips-list');
  if (tipsCard && tipsList) {
    if (state.plan?.optimizationTips?.length) {
      tipsCard.classList.remove('hidden');
      tipsList.innerHTML = state.plan.optimizationTips.map((t) => `<li>${escapeHtml(t)}</li>`).join('');
    } else {
      tipsCard.classList.add('hidden');
    }
  }

  renderBudgetTotalsOnly();
}

// ============================================================================
// PUBLIC ENTRYPOINTS
// ============================================================================
export function renderRoadmapView(destSlug = null, forceSenior = false) {
  initRoadmapControls();
  if (state.budgetDraft) {
    state.form.budgetInr = state.budgetDraft.targetBudgetInr;
    state.form.travellers = state.budgetDraft.travellers;
    state.form.days = state.budgetDraft.days;
  }
  if (destSlug && getDestination(destSlug)) {
    state.form.destinationSlug = destSlug;
    state.emergencyBrowseSlug = destSlug;
    state.activeTrailId = '';
    state.form.trailFocus = '';
  }
  if (forceSenior) {
    state.form.seniorFriendly = true;
    state.form.pace = 'relaxed';
    if (!state.form.interests.includes('Senior-Friendly')) {
      state.form.interests.push('Senior-Friendly');
    }
  }
  applyFormToDOM();
  renderRoadmapResults({ loading: state.isLoading });
  renderEmergencyDirectory();
}

export function renderBudgetView() {
  initBudgetControls();
  renderBudgetViewContent();
}
