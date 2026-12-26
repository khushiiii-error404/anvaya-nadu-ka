// ============================================================================
// ANVAYA NĀDU — SETTINGS, ACCESSIBILITY CONTROLS & READ-ALOUD SUPPORT
// ============================================================================
const STORAGE_KEY_A11Y = 'anvaya_nadu_a11y_v1';
const STORAGE_KEY_SETTINGS = 'anvaya_nadu_settings_v1';

const DEFAULT_PREFS = {
  textScale: 'normal', // 'normal' | 'large' | 'xl'
  highContrast: false,
  dyslexiaSpacing: false,
  reduceMotion: false
};

const DEFAULT_APP_SETTINGS = {
  speechRate: 0.96, // 0.88 | 0.96 | 1.15
  autoRotate3D: false
};

let prefs = loadPrefs();
let appSettings = loadAppSettings();
let activeReadButton = null;

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_A11Y);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      textScale: ['normal', 'large', 'xl'].includes(parsed?.textScale) ? parsed.textScale : 'normal',
      highContrast: Boolean(parsed?.highContrast),
      dyslexiaSpacing: Boolean(parsed?.dyslexiaSpacing),
      reduceMotion: Boolean(parsed?.reduceMotion)
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function savePrefs() {
  try {
    localStorage.setItem(STORAGE_KEY_A11Y, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function loadAppSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    const parsed = JSON.parse(raw);
    const rate = Number(parsed?.speechRate);
    return {
      speechRate: [0.88, 0.96, 1.15].includes(rate) ? rate : DEFAULT_APP_SETTINGS.speechRate,
      autoRotate3D: Boolean(parsed?.autoRotate3D)
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

function saveAppSettings() {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(appSettings));
  } catch {
    // Ignore storage errors
  }
}

export function getAppSettings() {
  return { ...appSettings };
}

function flashStatus(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
}

export function applyAccessibilityPrefs() {
  const root = document.documentElement;
  root.classList.remove('a11y-text-large', 'a11y-text-xl');
  if (prefs.textScale === 'large') root.classList.add('a11y-text-large');
  if (prefs.textScale === 'xl') root.classList.add('a11y-text-xl');

  document.body.classList.toggle('a11y-high-contrast', prefs.highContrast);
  document.body.classList.toggle('a11y-dyslexia', prefs.dyslexiaSpacing);
  document.body.classList.toggle('a11y-reduce-motion', prefs.reduceMotion);

  // Sync Accessibility settings UI inside Settings view
  document.querySelectorAll('[data-a11y-scale]').forEach((btn) => {
    const active = btn.getAttribute('data-a11y-scale') === prefs.textScale;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const contrastToggle = document.getElementById('a11y-opt-contrast');
  if (contrastToggle) {
    contrastToggle.setAttribute('aria-pressed', String(prefs.highContrast));
    contrastToggle.classList.toggle('active', prefs.highContrast);
  }

  const dyslexiaToggle = document.getElementById('a11y-opt-dyslexia');
  if (dyslexiaToggle) {
    dyslexiaToggle.setAttribute('aria-pressed', String(prefs.dyslexiaSpacing));
    dyslexiaToggle.classList.toggle('active', prefs.dyslexiaSpacing);
  }

  const motionToggle = document.getElementById('a11y-opt-motion');
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(prefs.reduceMotion));
    motionToggle.classList.toggle('active', prefs.reduceMotion);
  }

  // Sync Audio & 3D Viewer settings UI
  document.querySelectorAll('[data-setting-speech-rate]').forEach((btn) => {
    const active = Number(btn.getAttribute('data-setting-speech-rate')) === appSettings.speechRate;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const autoRotateToggle = document.getElementById('setting-auto-rotate');
  if (autoRotateToggle) {
    autoRotateToggle.setAttribute('aria-pressed', String(appSettings.autoRotate3D));
    autoRotateToggle.classList.toggle('active', appSettings.autoRotate3D);
  }
}

export function isReduceMotionEnabled() {
  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return Boolean(prefs.reduceMotion || osReduced);
}

export function announceRoute(message) {
  const announcer = document.getElementById('a11y-route-announcer');
  if (!announcer || !message) return;
  announcer.textContent = '';
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 50);
}

export function stopReadAloud() {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
  if (activeReadButton) {
    activeReadButton.classList.remove('active');
    activeReadButton.setAttribute('aria-pressed', 'false');
    const idleLabel = activeReadButton.getAttribute('data-idle-label') || 'Listen';
    activeReadButton.textContent = idleLabel;
    activeReadButton = null;
  }
}

export function toggleReadAloud(text, btnEl) {
  const cleanText = String(text || '').trim();
  if (!cleanText || !btnEl) return;

  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    const idle = btnEl.getAttribute('data-idle-label') || 'Listen';
    btnEl.textContent = 'Audio unsupported';
    window.setTimeout(() => {
      btnEl.textContent = idle;
    }, 2000);
    return;
  }

  const wasSameButton = activeReadButton === btnEl;
  stopReadAloud();
  if (wasSameButton) return;

  const idleLabel = btnEl.getAttribute('data-idle-label') || btnEl.textContent.trim() || 'Listen';
  btnEl.setAttribute('data-idle-label', idleLabel);
  btnEl.textContent = 'Stop Audio';
  btnEl.classList.add('active');
  btnEl.setAttribute('aria-pressed', 'true');
  activeReadButton = btnEl;

  try {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-IN';
    utterance.rate = appSettings.speechRate || 0.96;

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const preferred =
      voices.find((v) => /en-IN/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => {
      if (activeReadButton === btnEl) stopReadAloud();
    };
    utterance.onerror = () => {
      if (activeReadButton === btnEl) stopReadAloud();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    stopReadAloud();
  }
}

export function setSettingsCategory(tab = 'all') {
  const tabs = document.querySelectorAll('[data-settings-tab]');
  const sections = document.querySelectorAll('[data-settings-section]');
  if (!tabs.length || !sections.length) return;

  tabs.forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-settings-tab') === tab);
  });

  sections.forEach((sec) => {
    const key = sec.getAttribute('data-settings-section');
    sec.classList.toggle('hidden', tab !== 'all' && key !== tab);
  });
}

export function initAccessibilityControls() {
  applyAccessibilityPrefs();

  // Settings category tabs
  document.querySelectorAll('[data-settings-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      setSettingsCategory(tabBtn.getAttribute('data-settings-tab') || 'all');
    });
  });

  // Accessibility: Text Scale
  document.querySelectorAll('[data-a11y-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefs.textScale = btn.getAttribute('data-a11y-scale') || 'normal';
      savePrefs();
      applyAccessibilityPrefs();
      flashStatus('settings-a11y-status', 'Text size updated');
    });
  });

  // Accessibility: High Contrast
  document.getElementById('a11y-opt-contrast')?.addEventListener('click', () => {
    prefs.highContrast = !prefs.highContrast;
    savePrefs();
    applyAccessibilityPrefs();
    flashStatus('settings-a11y-status', prefs.highContrast ? 'High Contrast enabled' : 'High Contrast off');
  });

  // Accessibility: Dyslexia Spacing
  document.getElementById('a11y-opt-dyslexia')?.addEventListener('click', () => {
    prefs.dyslexiaSpacing = !prefs.dyslexiaSpacing;
    savePrefs();
    applyAccessibilityPrefs();
    flashStatus('settings-a11y-status', prefs.dyslexiaSpacing ? 'Reading spacing enabled' : 'Reading spacing off');
  });

  // Accessibility: Reduce Motion
  document.getElementById('a11y-opt-motion')?.addEventListener('click', () => {
    prefs.reduceMotion = !prefs.reduceMotion;
    savePrefs();
    applyAccessibilityPrefs();
    window.dispatchEvent(new CustomEvent('anvaya-motion-pref-changed'));
    flashStatus('settings-a11y-status', prefs.reduceMotion ? 'Reduce Motion enabled' : 'Reduce Motion off');
  });

  // Accessibility: Reset to Default
  document.getElementById('a11y-reset-btn')?.addEventListener('click', () => {
    prefs = { ...DEFAULT_PREFS };
    savePrefs();
    applyAccessibilityPrefs();
    window.dispatchEvent(new CustomEvent('anvaya-motion-pref-changed'));
    flashStatus('settings-a11y-status', 'Reset to defaults');
  });

  // Audio: Read-Aloud Speed
  document.querySelectorAll('[data-setting-speech-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.getAttribute('data-setting-speech-rate'));
      if (!Number.isFinite(rate)) return;
      appSettings.speechRate = rate;
      saveAppSettings();
      applyAccessibilityPrefs();
    });
  });

  // 3D Viewer: Auto-Rotate on Load
  document.getElementById('setting-auto-rotate')?.addEventListener('click', () => {
    appSettings.autoRotate3D = !appSettings.autoRotate3D;
    saveAppSettings();
    applyAccessibilityPrefs();
  });

  // Saved Data: Reset All Settings
  document.getElementById('settings-reset-all-btn')?.addEventListener('click', () => {
    prefs = { ...DEFAULT_PREFS };
    appSettings = { ...DEFAULT_APP_SETTINGS };
    savePrefs();
    saveAppSettings();
    applyAccessibilityPrefs();
    window.dispatchEvent(new CustomEvent('anvaya-motion-pref-changed'));
    flashStatus('settings-a11y-status', 'Reset to defaults');
    flashStatus('settings-data-status', 'All settings restored to defaults.');
  });

  // Saved Data: Clear Saved Trip & Story Drafts
  document.getElementById('settings-clear-drafts-btn')?.addEventListener('click', () => {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith('anvaya_nadu_') && k !== STORAGE_KEY_A11Y && k !== STORAGE_KEY_SETTINGS) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      flashStatus(
        'settings-data-status',
        keysToRemove.length > 0
          ? `Cleared ${keysToRemove.length} saved local draft${keysToRemove.length === 1 ? '' : 's'}.`
          : 'No saved drafts found.'
      );
    } catch {
      flashStatus('settings-data-status', 'Unable to clear browser storage.');
    }
  });
}
