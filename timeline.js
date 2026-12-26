// ============================================================================
// ANVAYA NĀDU — INTERACTIVE HISTORICAL TIMELINES CONTROLLER (#/timeline)
// ============================================================================
import { DESTINATIONS, getDestination, getMonument } from './catalog.js';
import { TIMELINE_ERAS, TIMELINE_EVENTS, getStrictTimelineForDestination } from './timeline-data.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const timelineState = {
  initialized: false,
  siteSlug: 'all',
  eraId: 'all',
  activeEventId: TIMELINE_EVENTS[0]?.id || null
};

function getFilteredEvents() {
  return TIMELINE_EVENTS.filter((ev) => {
    const matchSite =
      timelineState.siteSlug === 'all' ||
      ev.siteSlug === timelineState.siteSlug ||
      (ev.id === 'unesco-1986-2023' && Array.isArray(ev.relatedSites) && ev.relatedSites.includes(timelineState.siteSlug));
    const matchEra = timelineState.eraId === 'all' || ev.eraId === timelineState.eraId;
    return matchSite && matchEra;
  }).sort((a, b) => a.sortYear - b.sortYear);
}

function initTimelineControls() {
  if (timelineState.initialized) return;
  timelineState.initialized = true;

  // Populate site dropdown
  const siteSelect = document.getElementById('tl-site-select');
  if (siteSelect) {
    const mvpSlugs = new Set(['aihole', 'badami', 'pattadakal', 'hampi']);
    const mvpOpts = DESTINATIONS.filter((d) => mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');
    const otherOpts = DESTINATIONS.filter((d) => !mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');

    siteSelect.innerHTML = `
      <option value="all">All Karnataka Chronology</option>
      <optgroup label="Initial Heritage Circuit">${mvpOpts}</optgroup>
      <optgroup label="More Karnataka Destinations">${otherOpts}</optgroup>
    `;

    siteSelect.addEventListener('change', (e) => {
      timelineState.siteSlug = e.target.value || 'all';
      const events = getFilteredEvents();
      timelineState.activeEventId = events[0]?.id || null;
      renderAllTimelineSections();
    });
  }

  // Populate era filter pills
  const eraWrap = document.getElementById('tl-era-pills');
  if (eraWrap) {
    eraWrap.innerHTML =
      `<span class="ai-control-label">Dynasty / Era:</span>` +
      TIMELINE_ERAS.map((era) => `
        <button type="button" class="filter-pill ${era.id === 'all' ? 'active' : ''}" data-era="${escapeHtml(era.id)}">
          ${escapeHtml(era.name)}
        </button>
      `).join('');

    eraWrap.querySelectorAll('[data-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eraWrap.querySelectorAll('[data-era]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        timelineState.eraId = btn.getAttribute('data-era') || 'all';
        const events = getFilteredEvents();
        timelineState.activeEventId = events[0]?.id || null;
        renderAllTimelineSections();
      });
    });
  }

  // Step controls
  document.getElementById('tl-btn-prev')?.addEventListener('click', () => {
    stepActiveEvent(-1);
  });

  document.getElementById('tl-btn-next')?.addEventListener('click', () => {
    stepActiveEvent(1);
  });
}

function stepActiveEvent(delta) {
  const events = getFilteredEvents();
  if (events.length === 0) return;
  const idx = events.findIndex((e) => e.id === timelineState.activeEventId);
  const current = idx >= 0 ? idx : 0;
  const next = (current + delta + events.length) % events.length;
  timelineState.activeEventId = events[next].id;
  renderAllTimelineSections({ scrollRail: true });
}

function renderChronologyRail(events, { scrollRail = false } = {}) {
  const rail = document.getElementById('tl-chronology-rail');
  if (!rail) return;

  if (events.length === 0) {
    rail.innerHTML = `<div class="tl-empty-rail">No historical milestones match the selected site and era.</div>`;
    return;
  }

  rail.innerHTML = events.map((ev) => {
    const isActive = ev.id === timelineState.activeEventId;
    return `
      <button type="button" class="tl-rail-node ${isActive ? 'active' : ''}" data-tl-id="${escapeHtml(ev.id)}">
        <span class="tl-rail-year">${escapeHtml(ev.dateLabel)}</span>
        <span class="tl-rail-dot"></span>
        <span class="tl-rail-site">${escapeHtml(ev.siteName.split(' •')[0])}</span>
      </button>
    `;
  }).join('');

  rail.querySelectorAll('[data-tl-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timelineState.activeEventId = btn.getAttribute('data-tl-id');
      renderAllTimelineSections({ scrollRail: false });
    });
  });

  if (scrollRail) {
    const activeNode = rail.querySelector('.tl-rail-node.active');
    activeNode?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function renderSpotlight(events) {
  const spotlight = document.getElementById('tl-spotlight-card');
  const counterEl = document.getElementById('tl-step-counter');
  if (!spotlight) return;

  if (events.length === 0) {
    if (counterEl) counterEl.textContent = '0 / 0';
    spotlight.innerHTML = `
      <div class="tl-spotlight-empty">
        <h3>No Milestones Found</h3>
        <p>Try switching back to "All Karnataka Chronology" or "All Eras" to explore the full 1,500-year sequence.</p>
      </div>
    `;
    return;
  }

  let idx = events.findIndex((e) => e.id === timelineState.activeEventId);
  if (idx < 0) {
    idx = 0;
    timelineState.activeEventId = events[0].id;
  }

  const ev = events[idx];
  if (counterEl) counterEl.textContent = `${idx + 1} / ${events.length}`;

  const monument = ev.monumentSlug ? getMonument(ev.siteSlug, ev.monumentSlug) : null;
  const has3D = monument && monument.modelStatus === 'available';
  const relatedChips = (ev.relatedSites || [])
    .map((slug) => getDestination(slug))
    .filter(Boolean)
    .map((d) => `<a href="#/timeline/${escapeHtml(d.slug)}" class="tl-related-chip">${escapeHtml(d.name)}</a>`)
    .join('');

  spotlight.innerHTML = `
    <div class="tl-spotlight-grid">
      <div class="tl-spotlight-media">
        <img src="${escapeHtml(ev.thumbnail)}" alt="${escapeHtml(ev.title)}" class="tl-spotlight-img">
      </div>
      <div class="tl-spotlight-body">
        <div class="tl-spotlight-eyebrow">
          <span class="tl-spotlight-date-text">${escapeHtml(ev.dateLabel)}</span>
          <span aria-hidden="true">·</span>
          <span class="tl-spotlight-cat-text">${escapeHtml(ev.category)}</span>
          <span aria-hidden="true">·</span>
          <span class="tl-spotlight-stone">${escapeHtml(ev.stone)}</span>
        </div>
        <h2 class="tl-spotlight-title">${escapeHtml(ev.title)}</h2>
        <div class="tl-spotlight-meta">
          <strong>${escapeHtml(ev.siteName)}</strong>
          <span class="dest-card-kannada">${escapeHtml(ev.kannadaName)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(ev.dynasty)}</span>
          <span aria-hidden="true">·</span>
          <span>Patron: ${escapeHtml(ev.ruler)}</span>
        </div>
        <p class="tl-spotlight-summary">${escapeHtml(ev.summary)}</p>
        <div class="tl-spotlight-significance">
          <div class="tl-significance-label">Architectural Significance</div>
          <p>${escapeHtml(ev.significance)}</p>
          <div class="tl-source-note">Source: ${escapeHtml(ev.sourceNote)}</div>
        </div>

        <div class="tl-spotlight-actions">
          ${has3D ? `<a href="#/3d-world/${escapeHtml(ev.siteSlug)}/${escapeHtml(ev.monumentSlug)}" class="btn btn-sm btn-terracotta">Inspect 3D Model &rarr;</a>` : `<a href="#/3d-world/${escapeHtml(ev.siteSlug)}" class="btn btn-sm btn-terracotta">Explore Location &rarr;</a>`}
          ${has3D ? `<a href="#/3d-world/${escapeHtml(ev.siteSlug)}" class="btn btn-sm btn-outline">Location Page</a>` : ''}
          <a href="#/map/${escapeHtml(ev.siteSlug)}" class="btn btn-sm btn-outline">Map</a>
          <a href="#/ai-guide/${escapeHtml(ev.siteSlug)}${ev.monumentSlug && has3D ? `/${escapeHtml(ev.monumentSlug)}` : ''}" class="btn btn-sm btn-outline">Ask Guide</a>
        </div>

        ${relatedChips ? `
          <div class="tl-related-row">
            <span class="tl-related-label">Related sites:</span>
            ${relatedChips}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderVerticalSpine(events) {
  const spine = document.getElementById('tl-vertical-spine');
  if (!spine) return;

  if (events.length === 0) {
    spine.innerHTML = '';
    return;
  }

  spine.innerHTML = events.map((ev) => {
    const isActive = ev.id === timelineState.activeEventId;
    return `
      <article class="tl-spine-item ${isActive ? 'active' : ''}" data-tl-spine-id="${escapeHtml(ev.id)}">
        <div class="tl-spine-marker">
          <span class="tl-spine-date">${escapeHtml(ev.dateLabel)}</span>
          <span class="tl-spine-dot"></span>
        </div>
        <button type="button" class="tl-spine-card" data-tl-select="${escapeHtml(ev.id)}">
          <div class="tl-spine-card-top">
            <span class="tl-spine-meta-line">${escapeHtml(ev.siteName)} · ${escapeHtml(ev.dynasty)}</span>
            <span class="tl-spine-cat">${escapeHtml(ev.category)}</span>
          </div>
          <h3 class="tl-spine-title">${escapeHtml(ev.title)}</h3>
          <p class="tl-spine-summary">${escapeHtml(ev.summary)}</p>
          <div class="tl-spine-footer">
            <span>Patron: ${escapeHtml(ev.ruler)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(ev.stone)}</span>
          </div>
        </button>
      </article>
    `;
  }).join('');

  spine.querySelectorAll('[data-tl-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timelineState.activeEventId = btn.getAttribute('data-tl-select');
      renderAllTimelineSections({ scrollRail: true });
      document.getElementById('tl-spotlight-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

function renderAllTimelineSections(opts = {}) {
  const events = getFilteredEvents();
  const countEl = document.getElementById('tl-visible-count');
  if (countEl) countEl.textContent = String(events.length);

  renderChronologyRail(events, opts);
  renderSpotlight(events);
  renderVerticalSpine(events);
}

// ----------------------------------------------------------------------------
// Public Entrypoint: Full Interactive Timeline View (#/timeline & #/timeline/:site)
// ----------------------------------------------------------------------------
export function renderTimelineView(siteSlug = null) {
  initTimelineControls();

  if (siteSlug && getDestination(siteSlug)) {
    timelineState.siteSlug = siteSlug;
    timelineState.eraId = 'all';
    document.querySelectorAll('#tl-era-pills [data-era]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-era') === 'all');
    });
  } else if (siteSlug === null && !timelineState.siteSlug) {
    timelineState.siteSlug = 'all';
  }

  const siteSelect = document.getElementById('tl-site-select');
  if (siteSelect) siteSelect.value = timelineState.siteSlug;

  const events = getFilteredEvents();
  if (!events.some((e) => e.id === timelineState.activeEventId)) {
    timelineState.activeEventId = events[0]?.id || null;
  }

  renderAllTimelineSections();
}

// ----------------------------------------------------------------------------
// Public Helper: Compact Embedded Timeline on Destination Pages (#/3d-world/:dest)
// ----------------------------------------------------------------------------
export function renderDestinationMiniTimeline(destSlug) {
  const section = document.getElementById('dest-timeline-section');
  const list = document.getElementById('dest-timeline-list');
  const fullLink = document.getElementById('dest-timeline-full-link');
  if (!section || !list) return;

  const events = getStrictTimelineForDestination(destSlug);
  if (fullLink) fullLink.href = `#/timeline/${encodeURIComponent(destSlug)}`;

  if (events.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  list.innerHTML = events.map((ev) => `
    <a href="#/timeline/${escapeHtml(destSlug)}" class="tl-mini-item">
      <span class="tl-mini-date">${escapeHtml(ev.dateLabel)}</span>
      <h4 class="tl-mini-title">${escapeHtml(ev.title)}</h4>
      <p class="tl-mini-desc">${escapeHtml(ev.ruler)} • ${escapeHtml(ev.category)}</p>
    </a>
  `).join('');
}
