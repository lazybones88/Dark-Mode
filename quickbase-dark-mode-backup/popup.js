const DEFAULT_SETTINGS = {
  enabled: true,
  siteEnabled: true,
  brightness: 100,
  contrast: 100,
  sepia: 0,
  grayscale: 0
};

const SLIDER_NEUTRAL = { brightness: 100, contrast: 100, sepia: 0, grayscale: 0 };

let currentHost = '';

async function getSettings() {
  const { settings = {} } = await chrome.storage.sync.get('settings');
  return { ...DEFAULT_SETTINGS, ...settings };
}

async function getSiteOverrides() {
  const { siteOverrides = {} } = await chrome.storage.sync.get('siteOverrides');
  return siteOverrides;
}

async function saveSettings(updates) {
  const current = await getSettings();
  const settings = { ...current, ...updates };
  await chrome.storage.sync.set({ settings });
  await notifyContent();
}

async function saveSiteOverride(host, enabled) {
  const overrides = await getSiteOverrides();
  overrides[host] = enabled;
  await chrome.storage.sync.set({ siteOverrides: overrides });
  await notifyContent();
}

async function getFilterSettings(host) {
  const settings = await getSettings();
  const overrides = await getSiteOverrides();
  const siteEnabled = overrides[host] !== undefined ? overrides[host] : settings.siteEnabled;
  return {
    enabled: settings.enabled && siteEnabled,
    brightness: settings.brightness,
    contrast: settings.contrast,
    sepia: settings.sepia,
    grayscale: settings.grayscale
  };
}

function notifyContent() {
  return chrome.runtime.sendMessage({ type: 'APPLY_SETTINGS' }).catch(() => {});
}

function formatSliderValue(name, value) {
  if (name === 'brightness' || name === 'contrast') {
    return value === 100 ? 'off' : `${value}%`;
  }
  return value === 0 ? 'off' : `${value}%`;
}

function isSliderActive(name, value) {
  if (name === 'brightness' || name === 'contrast') return value !== 100;
  return value !== 0;
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url) {
    try {
      const u = new URL(tab.url);
      currentHost = u.hostname.toUpperCase();
    } catch (_) {
      currentHost = '';
    }
  }

  const settings = await getSettings();
  const overrides = await getSiteOverrides();
  let siteEnabled = overrides[currentHost] !== undefined ? overrides[currentHost] : settings.siteEnabled;

  // On/Off
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.classList.toggle('active', (btn.dataset.value === 'on') === settings.enabled);
    btn.addEventListener('click', async () => {
      const on = btn.dataset.value === 'on';
      document.querySelectorAll('.toggle-btn').forEach(b => b.classList.toggle('active', (b.dataset.value === 'on') === on));
      await saveSettings({ enabled: on });
    });
  });

  // Site domain display & toggle
  const siteDomainEl = document.getElementById('siteDomain');
  const siteCheckEl = document.getElementById('siteCheck');
  const siteToggleEl = document.getElementById('siteToggle');
  if (siteDomainEl) siteDomainEl.textContent = currentHost || '—';
  if (siteCheckEl) siteCheckEl.style.visibility = siteEnabled ? 'visible' : 'hidden';

  if (siteToggleEl) {
    siteToggleEl.addEventListener('click', async () => {
      siteEnabled = !siteEnabled;
      if (siteCheckEl) siteCheckEl.style.visibility = siteEnabled ? 'visible' : 'hidden';
      await saveSiteOverride(currentHost, siteEnabled);
      try { await notifyContent(); } catch (_) {}
    });
  }

  // Sliders
  ['brightness', 'contrast', 'sepia', 'grayscale'].forEach(name => {
    const input = document.getElementById(name);
    const valueEl = document.querySelector(`.slider-value[data-for="${name}"]`);
    if (!input || !valueEl) return;

    input.value = String(settings[name] ?? (name === 'brightness' || name === 'contrast' ? 100 : 0));
    valueEl.textContent = formatSliderValue(name, Number(input.value));
    valueEl.classList.toggle('active', isSliderActive(name, Number(input.value)));

    const update = async () => {
      const v = Number(input.value);
      valueEl.textContent = formatSliderValue(name, v);
      valueEl.classList.toggle('active', isSliderActive(name, v));
      await saveSettings({ [name]: v });
    };

    input.addEventListener('input', update);
    document.querySelectorAll(`[data-control="${name}"]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const step = name === 'brightness' || name === 'contrast' ? 5 : 5;
        const min = Number(input.min);
        const max = Number(input.max);
        let v = Number(input.value);
        v = btn.classList.contains('minus') ? Math.max(min, v - step) : Math.min(max, v + step);
        input.value = String(v);
        update();
      });
    });
  });

  // Footer buttons (placeholders)
  const subBtn = document.getElementById('subscriptionBtn');
  const supportBtn = document.getElementById('supportBtn');
  if (subBtn) subBtn.addEventListener('click', () => window.close());
  if (supportBtn) supportBtn.addEventListener('click', () => window.close());
}

init();
