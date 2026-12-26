// ============================================================================
// ANVAYA NĀDU — HERITAGE STORIES AUDIO PLAYER (#/stories)
// 10 curated five-chapter narrated heritage shows + AI story generator.
// ============================================================================
import { DESTINATIONS, getDestination, getMonument } from './catalog.js';
import { STORY_EDITIONS } from './stories-data.js';
import { fetchJsonWithTimeout } from './api-client.js';

const STORAGE_KEY_STORIES = 'anvaya_nadu_custom_stories_v1';
const STORAGE_KEY_FOLLOWED = 'anvaya_nadu_followed_shows_v1';
const MAX_SAVED_CUSTOM_STORIES = 5;
const FALLBACK_COVER = './hero_poster.jpg';

function loadFollowedShows() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FOLLOWED);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((id) => typeof id === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveFollowedShows(followedSet) {
  try {
    localStorage.setItem(STORAGE_KEY_FOLLOWED, JSON.stringify([...followedSet]));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedCustomStories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((ed) => ed && typeof ed.id === 'string' && typeof ed.title === 'string' && Array.isArray(ed.chapters) && ed.chapters.length > 0)
      .slice(0, MAX_SAVED_CUSTOM_STORIES);
  } catch {
    return [];
  }
}

function saveCustomStories(editions) {
  try {
    const customOnly = editions.filter((ed) => ed && ed.isAI).slice(0, MAX_SAVED_CUSTOM_STORIES);
    localStorage.setItem(STORAGE_KEY_STORIES, JSON.stringify(customOnly));
  } catch {
    // Ignore storage quota errors
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatClock(ms) {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function safeCover(src) {
  return src && typeof src === 'string' && src.trim() ? src : FALLBACK_COVER;
}

const initialEditions = [...loadSavedCustomStories(), ...STORY_EDITIONS];

const state = {
  initialized: false,
  editions: initialEditions,
  followedIds: loadFollowedShows(),
  activeEditionId: initialEditions[0].id,
  chapterIndex: 0,
  filter: 'all',
  searchQuery: '',
  isPlaying: false,
  isMuted: false,
  rate: 1.0,
  isGenerating: false,
  speechToken: 0,
  progressTimer: null,
  silentTimer: null,
  chapterStartMs: 0,
  chapterOffsetMs: 0,
  chapterDurationMs: 25000
};

function getActiveEdition() {
  return state.editions.find((e) => e.id === state.activeEditionId) || state.editions[0];
}

function getFilteredEditions() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.editions.filter((ed) => {
    if (state.filter === 'saved' && !state.followedIds.has(ed.id)) return false;
    if (state.filter === 'unesco' && !ed.unesco) return false;
    if (state.filter === 'ai' && !ed.isAI) return false;
    if (['northern', 'central', 'southern', 'coastal'].includes(state.filter)) {
      const destRegion = ed.region || getDestination(ed.siteSlug)?.region || '';
      if (destRegion !== state.filter) return false;
    }
    if (!q) return true;
    const haystack = [
      ed.title,
      ed.kannadaTitle,
      ed.siteName,
      ed.category,
      ed.regionLabel,
      ed.subtitle
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

function estimateDurationMs(text, rate = 1.0) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  const wpm = 148 * Math.max(0.75, Math.min(1.5, rate));
  return Math.max(8000, Math.round((words / wpm) * 60 * 1000));
}

function estimateShowDurationLabel(edition, rate = 1.0) {
  const totalMs = (edition?.chapters || []).reduce(
    (sum, ch) => sum + estimateDurationMs(ch.narration, rate),
    0
  );
  const mins = Math.max(1, Math.round(totalMs / 60000));
  return `${mins} min`;
}

function clearTimers() {
  if (state.progressTimer) {
    clearInterval(state.progressTimer);
    state.progressTimer = null;
  }
  if (state.silentTimer) {
    clearTimeout(state.silentTimer);
    state.silentTimer = null;
  }
}

export function stopStoriesPlayback() {
  state.speechToken += 1;
  state.isPlaying = false;
  clearTimers();
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
  updatePlaybackUI();
}

function togglePlayPauseIcons(container, playing) {
  if (!container) return;
  const playIcon = container.querySelector('.sp-icon-play');
  const pauseIcon = container.querySelector('.sp-icon-pause');
  if (playIcon) playIcon.classList.toggle('hidden', playing);
  if (pauseIcon) pauseIcon.classList.toggle('hidden', !playing);
}

function equalizerMarkup() {
  return '<span class="sp-eq" aria-hidden="true"><span></span><span></span><span></span></span>';
}

function updatePlaybackUI() {
  const playBtn = document.getElementById('doc-btn-play');
  const pbPlayBtn = document.getElementById('sp-pb-play');
  const muteBtn = document.getElementById('doc-btn-mute');
  const pbMuteBtn = document.getElementById('sp-pb-mute');
  const speedMain = document.getElementById('doc-speed-select');
  const speedPb = document.getElementById('sp-pb-speed');
  const statusEl = document.getElementById('doc-speech-status');
  const progressFill = document.getElementById('doc-progress-fill');
  const pbFill = document.getElementById('sp-pb-fill');
  const pbBar = document.getElementById('sp-pb-bar');
  const pbElapsed = document.getElementById('sp-pb-elapsed');
  const pbTotal = document.getElementById('sp-pb-total');
  const pbArt = document.getElementById('sp-pb-art');
  const pbChapter = document.getElementById('sp-pb-chapter');
  const pbShow = document.getElementById('sp-pb-show');

  const edition = getActiveEdition();
  const ch = edition.chapters[state.chapterIndex];
  const estMs = estimateDurationMs(ch.narration, state.rate);

  if (playBtn) {
    playBtn.classList.toggle('is-playing', state.isPlaying);
    playBtn.setAttribute('aria-label', state.isPlaying ? 'Pause narration' : 'Play current chapter');
    togglePlayPauseIcons(playBtn, state.isPlaying);
  }

  if (pbPlayBtn) {
    pbPlayBtn.classList.toggle('is-playing', state.isPlaying);
    pbPlayBtn.setAttribute('aria-label', state.isPlaying ? 'Pause narration' : 'Play narration');
    togglePlayPauseIcons(pbPlayBtn, state.isPlaying);
  }

  if (muteBtn) {
    muteBtn.textContent = state.isMuted ? 'Audio: Off' : 'Audio: On';
    muteBtn.classList.toggle('is-muted', state.isMuted);
    muteBtn.setAttribute('aria-pressed', state.isMuted ? 'true' : 'false');
  }

  if (pbMuteBtn) {
    pbMuteBtn.querySelector('.sp-icon-vol-on')?.classList.toggle('hidden', state.isMuted);
    pbMuteBtn.querySelector('.sp-icon-vol-off')?.classList.toggle('hidden', !state.isMuted);
    pbMuteBtn.setAttribute('aria-label', state.isMuted ? 'Unmute narration' : 'Mute narration');
  }

  const rateStr = String(state.rate);
  if (speedMain && speedMain.value !== rateStr) speedMain.value = rateStr;
  if (speedPb && speedPb.value !== rateStr) speedPb.value = rateStr;

  if (pbArt) {
    pbArt.src = safeCover(edition.thumbnail);
    pbArt.alt = edition.siteName || edition.title;
  }
  if (pbChapter) pbChapter.textContent = `${ch.number}. ${ch.title}`;
  if (pbShow) pbShow.textContent = `${edition.title} · ${edition.siteName}`;
  if (pbTotal) pbTotal.textContent = formatClock(estMs);

  if (!state.isPlaying) {
    if (progressFill) progressFill.style.width = '0%';
    if (pbFill) pbFill.style.width = '0%';
    if (pbBar) pbBar.setAttribute('aria-valuenow', '0');
    if (pbElapsed) pbElapsed.textContent = '0:00';
  }

  if (statusEl) {
    if (!state.isPlaying) {
      statusEl.textContent = 'Paused — press Play to start listening.';
    } else if (state.isMuted) {
      statusEl.textContent = `Reading Chapter ${ch.number} silently (muted).`;
    } else if ('speechSynthesis' in window) {
      statusEl.textContent = `Playing Chapter ${ch.number} at ${state.rate.toFixed(2).replace(/\.00$/, '')}× speed`;
    } else {
      statusEl.textContent = `Playing Chapter ${ch.number} (timed transcript mode)`;
    }
  }

  const followBtn = document.getElementById('sp-follow-btn');
  if (followBtn) {
    const isFollowed = state.followedIds.has(edition.id);
    followBtn.textContent = isFollowed ? 'Following' : 'Follow';
    followBtn.classList.toggle('is-following', isFollowed);
    followBtn.setAttribute('aria-pressed', isFollowed ? 'true' : 'false');
  }

  // Update active playing indicators inside tracklist, library, and card shelf
  document.querySelectorAll('.sp-track-row').forEach((row) => {
    const idx = Number(row.getAttribute('data-story-chapter'));
    const isCurrent = idx === state.chapterIndex;
    row.classList.toggle('is-playing', isCurrent && state.isPlaying);
    const numCell = row.querySelector('.sp-track-num');
    if (numCell) {
      numCell.innerHTML = isCurrent && state.isPlaying
        ? equalizerMarkup()
        : `<span class="sp-track-index">${idx + 1}</span><svg class="sp-track-hover-play" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    }
  });

  document.querySelectorAll('.sp-lib-item').forEach((item) => {
    const id = item.getAttribute('data-story-edition');
    const isCurrent = id === state.activeEditionId;
    item.classList.toggle('is-playing', isCurrent && state.isPlaying);
    const eqSlot = item.querySelector('.sp-lib-eq');
    if (eqSlot) {
      eqSlot.innerHTML = isCurrent && state.isPlaying ? equalizerMarkup() : '';
    }
  });

  document.querySelectorAll('.sp-show-card').forEach((card) => {
    const id = card.getAttribute('data-story-edition');
    const isCurrent = id === state.activeEditionId;
    const playFab = card.querySelector('.sp-card-play-fab');
    card.classList.toggle('is-playing', isCurrent && state.isPlaying);
    if (playFab) togglePlayPauseIcons(playFab, isCurrent && state.isPlaying);
  });
}

function startProgressTicker(durationMs, token, offsetMs = 0) {
  state.chapterStartMs = performance.now();
  state.chapterOffsetMs = Math.max(0, Math.min(durationMs, offsetMs));
  state.chapterDurationMs = durationMs;

  const fill = document.getElementById('doc-progress-fill');
  const pbFill = document.getElementById('sp-pb-fill');
  const pbBar = document.getElementById('sp-pb-bar');
  const pbElapsed = document.getElementById('sp-pb-elapsed');
  const pbTotal = document.getElementById('sp-pb-total');

  const initPct = Math.min(99, Math.round((state.chapterOffsetMs / durationMs) * 100));
  if (fill) fill.style.width = `${initPct}%`;
  if (pbFill) pbFill.style.width = `${initPct}%`;
  if (pbBar) pbBar.setAttribute('aria-valuenow', String(initPct));
  if (pbElapsed) pbElapsed.textContent = formatClock(state.chapterOffsetMs);
  if (pbTotal) pbTotal.textContent = formatClock(durationMs);

  state.progressTimer = setInterval(() => {
    if (token !== state.speechToken || !state.isPlaying) {
      clearTimers();
      return;
    }
    const elapsed = state.chapterOffsetMs + (performance.now() - state.chapterStartMs);
    const pct = Math.min(98, Math.round((elapsed / state.chapterDurationMs) * 100));
    if (fill) fill.style.width = `${pct}%`;
    if (pbFill) pbFill.style.width = `${pct}%`;
    if (pbBar) pbBar.setAttribute('aria-valuenow', String(pct));
    if (pbElapsed) pbElapsed.textContent = formatClock(Math.min(elapsed, state.chapterDurationMs));
  }, 150);
}

function advanceOrStop(token) {
  if (token !== state.speechToken || !state.isPlaying) return;
  const edition = getActiveEdition();
  if (state.chapterIndex < edition.chapters.length - 1) {
    state.chapterIndex += 1;
    renderActiveStory(false);
    playCurrentChapter();
  } else {
    const fill = document.getElementById('doc-progress-fill');
    const pbFill = document.getElementById('sp-pb-fill');
    if (fill) fill.style.width = '100%';
    if (pbFill) pbFill.style.width = '100%';
    stopStoriesPlayback();
    const statusEl = document.getElementById('doc-speech-status');
    if (statusEl) statusEl.textContent = 'Finished all 5 chapters — pick another show or replay Chapter 1.';
  }
}

function playCurrentChapter() {
  clearTimers();
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }

  state.speechToken += 1;
  const token = state.speechToken;
  state.isPlaying = true;

  const edition = getActiveEdition();
  const ch = edition.chapters[state.chapterIndex];
  const durationMs = estimateDurationMs(ch.narration, state.rate);

  updatePlaybackUI();
  startProgressTicker(durationMs, token);

  const canSpeak = !state.isMuted && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  if (canSpeak) {
    try {
      const utterance = new SpeechSynthesisUtterance(`${ch.title}. ${ch.narration}`);
      utterance.lang = 'en-IN';
      utterance.rate = state.rate;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const preferred =
        voices.find((v) => /en-IN/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utterance.voice = preferred;

      utterance.onend = () => {
        if (token !== state.speechToken) return;
        advanceOrStop(token);
      };

      utterance.onerror = () => {
        if (token !== state.speechToken) return;
        state.silentTimer = setTimeout(() => advanceOrStop(token), durationMs);
      };

      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      // Fall back to timed chapter reading below
    }
  }

  state.silentTimer = setTimeout(() => advanceOrStop(token), durationMs);
}

function selectEdition(id, autoPlay = false, scrollToHero = false) {
  if (!id) return;
  const isSame = id === state.activeEditionId;
  if (isSame && autoPlay) {
    if (state.isPlaying) {
      stopStoriesPlayback();
    } else {
      playCurrentChapter();
    }
    return;
  }

  stopStoriesPlayback();
  state.activeEditionId = id;
  state.chapterIndex = 0;
  renderLibraryList();
  renderEditionShelf();
  renderActiveStory(false);

  if (scrollToHero) {
    document.getElementById('doc-player-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (autoPlay) {
    playCurrentChapter();
  }
}

function bindImageFallback(root) {
  root.querySelectorAll('img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = FALLBACK_COVER;
      },
      { once: true }
    );
  });
}

function renderLibraryList() {
  const list = document.getElementById('sp-library-list');
  const countEl = document.getElementById('sp-library-count');
  const filtered = getFilteredEditions();

  if (countEl) {
    const total = state.editions.length;
    countEl.textContent = filtered.length === total
      ? `${total} shows`
      : `${filtered.length} of ${total}`;
  }

  const allChip = document.querySelector('#sp-filter-row [data-sp-filter="all"]');
  if (allChip) allChip.textContent = `All (${state.editions.length})`;

  if (!list) return;

  if (!filtered.length) {
    list.innerHTML = `
      <div class="sp-empty-state">
        ${state.filter === 'saved'
          ? 'No followed shows yet. Open any podcast and click Follow to save it here.'
          : 'No heritage podcasts match your search or filter.'}
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map((ed) => {
    const active = ed.id === state.activeEditionId;
    const playing = active && state.isPlaying;
    const tag = ed.isAI ? 'AI Story' : ed.unesco ? 'UNESCO' : (ed.regionLabel || ed.category || 'Karnataka');
    return `
      <button type="button" class="sp-lib-item ${active ? 'active' : ''} ${playing ? 'is-playing' : ''}" data-story-edition="${escapeHtml(ed.id)}">
        <img src="${escapeHtml(safeCover(ed.thumbnail))}" alt="${escapeHtml(ed.siteName)}" class="sp-lib-thumb" loading="lazy">
        <span class="sp-lib-meta">
          <span class="sp-lib-title">${escapeHtml(ed.title)}</span>
          <span class="sp-lib-sub">${escapeHtml(ed.siteName)} · ${escapeHtml(tag)}</span>
        </span>
        <span class="sp-lib-eq">${playing ? equalizerMarkup() : ''}</span>
      </button>
    `;
  }).join('');

  bindImageFallback(list);

  list.querySelectorAll('[data-story-edition]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-story-edition');
      selectEdition(id, false, false);
    });
  });
}

function renderEditionShelf() {
  const shelf = document.getElementById('doc-edition-shelf');
  const sub = document.getElementById('sp-shelf-subtitle');
  const filtered = getFilteredEditions();

  if (sub) {
    const customCount = state.editions.filter((ed) => ed.isAI).length;
    sub.textContent = customCount > 0
      ? `${STORY_EDITIONS.length} curated + ${customCount} custom AI shows`
      : `${state.editions.length} curated five-chapter audio shows`;
  }

  if (!shelf) return;

  if (!filtered.length) {
    shelf.innerHTML = `
      <div class="sp-empty-state sp-empty-grid">
        Try clearing your search or choosing "All" to browse all ${state.editions.length} heritage podcasts.
      </div>
    `;
    return;
  }

  shelf.innerHTML = filtered.map((ed) => {
    const active = ed.id === state.activeEditionId;
    const playing = active && state.isPlaying;
    const metaLabel = ed.isAI
      ? `AI Story · ${estimateShowDurationLabel(ed, state.rate)}`
      : `Ep ${ed.episodeNumber || '—'} · ${ed.siteName} · ${estimateShowDurationLabel(ed, state.rate)}`;
    return `
      <article class="sp-show-card ${active ? 'active' : ''} ${playing ? 'is-playing' : ''}" data-story-edition="${escapeHtml(ed.id)}">
        <div class="sp-card-art-wrap">
          <img src="${escapeHtml(safeCover(ed.thumbnail))}" alt="${escapeHtml(ed.siteName)} podcast cover" class="sp-card-art" loading="lazy">
          ${state.followedIds.has(ed.id) ? '<span class="sp-card-saved-badge" title="Following" aria-label="Following"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"></path></svg></span>' : ''}
          <button type="button" class="sp-card-play-fab" data-card-play="${escapeHtml(ed.id)}" aria-label="Play ${escapeHtml(ed.title)}">
            <svg class="sp-icon-play ${playing ? 'hidden' : ''}" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
            <svg class="sp-icon-pause ${playing ? '' : 'hidden'}" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>
          </button>
        </div>
        <div class="sp-card-body">
          <h3 class="sp-card-title">${escapeHtml(ed.title)}</h3>
          <div class="sp-card-meta">${escapeHtml(metaLabel)}</div>
          <p class="sp-card-desc">${escapeHtml(ed.subtitle)}</p>
        </div>
      </article>
    `;
  }).join('');

  bindImageFallback(shelf);

  shelf.querySelectorAll('.sp-show-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-card-play]')) return;
      const id = card.getAttribute('data-story-edition');
      selectEdition(id, false, true);
    });
  });

  shelf.querySelectorAll('[data-card-play]').forEach((fab) => {
    fab.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = fab.getAttribute('data-card-play');
      selectEdition(id, true, false);
    });
  });
}

function renderActiveStory(resetSpeech = false) {
  if (resetSpeech) stopStoriesPlayback();

  const edition = getActiveEdition();
  if (state.chapterIndex < 0 || state.chapterIndex >= edition.chapters.length) {
    state.chapterIndex = 0;
  }
  const ch = edition.chapters[state.chapterIndex];

  // Subtle hero backdrop tint matched to the active show
  const heroEl = document.getElementById('doc-player-card');
  if (heroEl) {
    const accent = edition.accentColor || (edition.isAI ? '#6B3E52' : '#4E6E58');
    heroEl.style.setProperty('--sp-hero-accent', accent);
  }

  // Cover artwork
  const heroCover = document.getElementById('sp-hero-cover');
  if (heroCover) {
    heroCover.dataset.fallbackApplied = '';
    heroCover.src = safeCover(edition.thumbnail);
    heroCover.alt = `${edition.title} cover art`;
  }

  // AI Interpretation Banner
  const notice = document.getElementById('doc-interpretation-notice');
  if (notice) {
    notice.classList.toggle('hidden', !edition.isAI);
  }

  // Edition header
  const docTitle = document.getElementById('doc-doc-title');
  const docKannada = document.getElementById('doc-doc-kannada');
  const docSub = document.getElementById('doc-doc-subtitle');
  const docPill = document.getElementById('doc-edition-pill');
  const docCounter = document.getElementById('doc-chapter-counter');
  const siteNameEl = document.getElementById('sp-hero-site-name');

  if (docTitle) docTitle.textContent = edition.title;
  if (docKannada) docKannada.textContent = edition.kannadaTitle || '';
  if (docSub) docSub.textContent = edition.subtitle;
  if (siteNameEl) siteNameEl.textContent = edition.siteName;
  if (docPill) {
    const epTag = edition.episodeNumber ? `Episode ${edition.episodeNumber} of ${STORY_EDITIONS.length} · ` : '';
    const unescoTag = edition.unesco ? ' · UNESCO Site' : '';
    const dynamicDur = estimateShowDurationLabel(edition, state.rate);
    docPill.textContent = edition.isAI
      ? `AI-Generated Interpretation · ${dynamicDur}`
      : `${epTag}Heritage Podcast${unescoTag} · ${dynamicDur}`;
  }
  if (docCounter) docCounter.textContent = `Chapter ${state.chapterIndex + 1} / ${edition.chapters.length}`;

  // Active chapter meta
  const stagePeriod = document.getElementById('doc-stage-period');
  const stageEyebrow = document.getElementById('doc-stage-eyebrow');
  const stageTitle = document.getElementById('doc-stage-title');
  const authBadge = document.getElementById('doc-auth-badge');

  if (stagePeriod) stagePeriod.textContent = ch.period;
  if (stageEyebrow) stageEyebrow.textContent = `Chapter ${ch.number} · ${ch.label}`;
  if (stageTitle) stageTitle.textContent = ch.title;
  if (authBadge) {
    authBadge.textContent = edition.isAI ? 'AI Interpretation' : (edition.category || 'Heritage Archive');
    authBadge.classList.toggle('is-ai', Boolean(edition.isAI));
  }

  // Chapter tracklist (5 chapters)
  const strip = document.getElementById('doc-chapters-strip');
  if (strip) {
    strip.innerHTML = edition.chapters.map((item, idx) => {
      const isCurrent = idx === state.chapterIndex;
      const isPlayingNow = isCurrent && state.isPlaying;
      const durText = formatClock(estimateDurationMs(item.narration, state.rate));
      return `
        <button type="button" class="sp-track-row ${isCurrent ? 'active' : ''} ${isPlayingNow ? 'is-playing' : ''}" data-story-chapter="${idx}">
          <span class="sp-track-num">${isPlayingNow ? equalizerMarkup() : `<span class="sp-track-index">${idx + 1}</span><svg class="sp-track-hover-play" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`}</span>
          <span class="sp-track-info">
            <span class="sp-track-title">${escapeHtml(item.title)}</span>
            <span class="sp-track-label">${escapeHtml(item.label)}</span>
          </span>
          <span class="sp-track-period">${escapeHtml(item.period)}</span>
          <span class="sp-track-dur">${escapeHtml(durText)}</span>
        </button>
      `;
    }).join('');

    strip.querySelectorAll('[data-story-chapter]').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = Number(row.getAttribute('data-story-chapter'));
        if (!Number.isFinite(idx)) return;
        if (idx === state.chapterIndex && state.isPlaying) {
          stopStoriesPlayback();
          return;
        }
        stopStoriesPlayback();
        state.chapterIndex = idx;
        renderActiveStory(false);
        playCurrentChapter();
      });
    });
  }

  // Transcript & Historical Notes
  const scriptEl = document.getElementById('doc-script-text');
  const notesEl = document.getElementById('doc-verified-notes');
  const sourceEl = document.getElementById('doc-source-note');
  const linksEl = document.getElementById('doc-chapter-links');

  if (scriptEl) scriptEl.textContent = ch.narration;
  if (sourceEl) sourceEl.textContent = `Source: ${ch.sourceRef}`;
  if (notesEl) {
    notesEl.innerHTML = (ch.verifiedNotes || []).map((n) => `<li>${escapeHtml(n)}</li>`).join('');
  }

  if (linksEl) {
    const targetSlug = ch.siteSlug || edition.siteSlug;
    const mon = ch.monumentSlug ? getMonument(targetSlug, ch.monumentSlug) : null;
    const has3D = mon && mon.modelStatus === 'available';

    linksEl.innerHTML = `
      ${has3D ? `<a href="#/3d-world/${escapeHtml(targetSlug)}/${escapeHtml(ch.monumentSlug)}" class="sp-link-pill sp-link-primary">3D Model</a>` : ''}
      <a href="#/3d-world/${escapeHtml(targetSlug)}" class="sp-link-pill">Explore ${escapeHtml(getDestination(targetSlug)?.name || targetSlug)}</a>
      <a href="#/timeline/${escapeHtml(targetSlug)}" class="sp-link-pill">Timeline</a>
      <a href="#/ai-guide/${escapeHtml(targetSlug)}" class="sp-link-pill">Ask Guide</a>
    `;
  }

  updatePlaybackUI();
}

async function handleGenerateStory(e) {
  e.preventDefault();
  if (state.isGenerating) return;

  const siteSelect = document.getElementById('doc-gen-site');
  const styleSelect = document.getElementById('doc-gen-style');
  const focusInput = document.getElementById('doc-gen-focus');
  const submitBtn = document.getElementById('doc-gen-btn');
  const errBox = document.getElementById('doc-gen-error');

  if (errBox) {
    errBox.textContent = '';
    errBox.classList.add('hidden');
  }

  const destinationSlug = siteSelect?.value || 'hampi';
  const style = styleSelect?.value || 'storyteller';
  const focus = focusInput?.value?.trim() || '';

  state.isGenerating = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Generating...';
  }

  try {
    const data = await fetchJsonWithTimeout('/api/stories/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destinationSlug, style, focus })
    });

    const destMatch = getDestination(destinationSlug);
    const enriched = {
      ...data,
      region: data.region || destMatch?.region || 'central',
      regionLabel: data.regionLabel || destMatch?.regionName || 'Karnataka',
      thumbnail: STORY_EDITIONS.find((ed) => ed.siteSlug === destinationSlug)?.thumbnail || safeCover(data.thumbnail)
    };

    stopStoriesPlayback();
    state.editions = [
      enriched,
      ...state.editions.filter((ed) => ed.id !== enriched.id)
    ].slice(0, STORY_EDITIONS.length + MAX_SAVED_CUSTOM_STORIES);
    saveCustomStories(state.editions);
    state.activeEditionId = enriched.id;
    state.chapterIndex = 0;

    renderLibraryList();
    renderEditionShelf();
    renderActiveStory(true);
    document.getElementById('doc-player-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message || 'Unable to generate narration script right now.';
      errBox.classList.remove('hidden');
    }
  } finally {
    state.isGenerating = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Generate Story';
    }
  }
}

function stepChapter(delta) {
  const edition = getActiveEdition();
  const nextIdx = Math.max(0, Math.min(edition.chapters.length - 1, state.chapterIndex + delta));
  if (nextIdx === state.chapterIndex) return;
  const wasPlaying = state.isPlaying;
  stopStoriesPlayback();
  state.chapterIndex = nextIdx;
  renderActiveStory(false);
  if (wasPlaying) playCurrentChapter();
}

function togglePlayPause() {
  if (state.isPlaying) {
    stopStoriesPlayback();
  } else {
    playCurrentChapter();
  }
}

function toggleMute() {
  state.isMuted = !state.isMuted;
  if (state.isPlaying) {
    playCurrentChapter();
  } else {
    updatePlaybackUI();
  }
}

function setRate(val) {
  const num = Number(val);
  state.rate = Number.isFinite(num) ? num : 1.0;
  if (state.isPlaying) {
    playCurrentChapter();
  } else {
    renderActiveStory(false);
  }
}

function stepShow(delta) {
  const list = getFilteredEditions();
  const pool = list.length > 0 ? list : state.editions;
  const idx = pool.findIndex((ed) => ed.id === state.activeEditionId);
  const nextIdx = idx === -1 ? 0 : (idx + delta + pool.length) % pool.length;
  selectEdition(pool[nextIdx].id, false, true);
}

function toggleFollowActiveShow() {
  const edition = getActiveEdition();
  if (!edition) return;
  if (state.followedIds.has(edition.id)) {
    state.followedIds.delete(edition.id);
  } else {
    state.followedIds.add(edition.id);
  }
  saveFollowedShows(state.followedIds);
  updatePlaybackUI();
  renderLibraryList();
  renderEditionShelf();
}

function seekProgressFromRatio(ratio) {
  const clamped = Math.max(0, Math.min(0.98, ratio));
  const edition = getActiveEdition();
  const ch = edition.chapters[state.chapterIndex];
  const durationMs = estimateDurationMs(ch.narration, state.rate);
  const targetOffsetMs = Math.round(clamped * durationMs);

  const fill = document.getElementById('doc-progress-fill');
  const pbFill = document.getElementById('sp-pb-fill');
  const pbBar = document.getElementById('sp-pb-bar');
  const pbElapsed = document.getElementById('sp-pb-elapsed');
  const pct = Math.round(clamped * 100);
  if (fill) fill.style.width = `${pct}%`;
  if (pbFill) pbFill.style.width = `${pct}%`;
  if (pbBar) pbBar.setAttribute('aria-valuenow', String(pct));
  if (pbElapsed) pbElapsed.textContent = formatClock(targetOffsetMs);

  if (state.isPlaying) {
    clearTimers();
    const token = state.speechToken;
    startProgressTicker(durationMs, token, targetOffsetMs);
    if (state.isMuted || !('speechSynthesis' in window)) {
      state.silentTimer = setTimeout(() => advanceOrStop(token), Math.max(1000, durationMs - targetOffsetMs));
    }
  }
}

function initStoriesControls() {
  if (state.initialized) return;
  state.initialized = true;

  const heroCover = document.getElementById('sp-hero-cover');
  if (heroCover) {
    heroCover.addEventListener('error', () => {
      if (heroCover.dataset.fallbackApplied) return;
      heroCover.dataset.fallbackApplied = '1';
      heroCover.src = FALLBACK_COVER;
    });
  }

  const pbArt = document.getElementById('sp-pb-art');
  if (pbArt) {
    pbArt.addEventListener('error', () => {
      if (pbArt.dataset.fallbackApplied) return;
      pbArt.dataset.fallbackApplied = '1';
      pbArt.src = FALLBACK_COVER;
    });
  }

  const siteSelect = document.getElementById('doc-gen-site');
  if (siteSelect) {
    siteSelect.innerHTML = DESTINATIONS.map(
      (d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`
    ).join('');
  }

  // Primary & bottom-bar transport controls
  document.getElementById('doc-btn-play')?.addEventListener('click', togglePlayPause);
  document.getElementById('sp-pb-play')?.addEventListener('click', togglePlayPause);
  document.getElementById('sp-follow-btn')?.addEventListener('click', toggleFollowActiveShow);
  document.getElementById('doc-btn-prev')?.addEventListener('click', () => stepChapter(-1));
  document.getElementById('sp-pb-prev')?.addEventListener('click', () => stepChapter(-1));
  document.getElementById('doc-btn-next')?.addEventListener('click', () => stepChapter(1));
  document.getElementById('sp-pb-next')?.addEventListener('click', () => stepChapter(1));
  document.getElementById('sp-prev-show-btn')?.addEventListener('click', () => stepShow(-1));
  document.getElementById('sp-next-show-btn')?.addEventListener('click', () => stepShow(1));
  document.getElementById('doc-btn-mute')?.addEventListener('click', toggleMute);
  document.getElementById('sp-pb-mute')?.addEventListener('click', toggleMute);
  document.getElementById('doc-speed-select')?.addEventListener('change', (e) => setRate(e.target.value));
  document.getElementById('sp-pb-speed')?.addEventListener('change', (e) => setRate(e.target.value));

  // Scrubbable bottom progress bar (click + keyboard arrow support)
  const pbBar = document.getElementById('sp-pb-bar');
  if (pbBar) {
    pbBar.addEventListener('click', (e) => {
      const rect = pbBar.getBoundingClientRect();
      if (!rect.width) return;
      seekProgressFromRatio((e.clientX - rect.left) / rect.width);
    });
    pbBar.addEventListener('keydown', (e) => {
      const cur = Number(pbBar.getAttribute('aria-valuenow') || '0') / 100;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekProgressFromRatio(cur + 0.1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekProgressFromRatio(cur - 0.1);
      }
    });
  }

  document.getElementById('sp-pb-transcript-btn')?.addEventListener('click', () => {
    document.getElementById('sp-transcript-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Spacebar play/pause shortcut while on Heritage Stories view
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat) return;
    if (!document.body.classList.contains('is-stories-view')) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select', 'button', 'a'].includes(tag)) return;
    e.preventDefault();
    togglePlayPause();
  });

  // Search input
  document.getElementById('sp-search-input')?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value || '';
    renderLibraryList();
    renderEditionShelf();
  });

  // Filter chips
  document.querySelectorAll('#sp-filter-row [data-sp-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const next = chip.getAttribute('data-sp-filter') || 'all';
      state.filter = next;
      document.querySelectorAll('#sp-filter-row [data-sp-filter]').forEach((btn) => {
        const isActive = btn === chip;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      renderLibraryList();
      renderEditionShelf();
    });
  });

  document.getElementById('doc-gen-form')?.addEventListener('submit', handleGenerateStory);
}

// ----------------------------------------------------------------------------
// Public Entrypoint (#/stories or #/stories/:idOrSiteSlug)
// ----------------------------------------------------------------------------
export function renderStoriesView(target = null) {
  initStoriesControls();

  if (target) {
    const match = state.editions.find(
      (ed) => ed.id === target || ed.siteSlug === target
    );
    if (match) {
      state.activeEditionId = match.id;
      state.chapterIndex = 0;
    }
  }

  renderLibraryList();
  renderEditionShelf();
  renderActiveStory(false);
}
