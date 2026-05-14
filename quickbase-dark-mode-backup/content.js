(function () {
  const FILTER_ID = 'qb-dark-mode-filter';

  async function getStored() {
    const { settings = {} } = await chrome.storage.sync.get('settings');
    const { siteOverrides = {} } = await chrome.storage.sync.get('siteOverrides');
    const host = window.location.hostname.toUpperCase();
    const siteEnabled = siteOverrides[host] !== undefined ? siteOverrides[host] : (settings.siteEnabled !== false);
    const enabled = (settings.enabled !== false) && siteEnabled;
    return {
      enabled,
      brightness: settings.brightness ?? 100,
      contrast: settings.contrast ?? 100,
      sepia: settings.sepia ?? 0,
      grayscale: settings.grayscale ?? 0
    };
  }

  function ensureFilterEl() {
    let el = document.getElementById(FILTER_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = FILTER_ID;
      el.setAttribute('aria-hidden', 'true');
      Object.assign(el.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: '2147483646',
        transition: 'opacity 0.2s ease'
      });
      document.documentElement.appendChild(el);
    }
    return el;
  }

  function buildFilterCss(brightness, contrast, sepia, grayscale) {
    const parts = [];
    if (brightness !== 100) parts.push(`brightness(${brightness}%)`);
    if (contrast !== 100) parts.push(`contrast(${contrast}%)`);
    if (sepia > 0) parts.push(`sepia(${sepia}%)`);
    if (grayscale > 0) parts.push(`grayscale(${grayscale}%)`);
    return parts.length ? parts.join(' ') : 'none';
  }

  function apply(state) {
    const root = document.documentElement;

    if (state.enabled) {
      root.classList.add('qb-dark-mode');
      const filter = buildFilterCss(state.brightness, state.contrast, state.sepia, state.grayscale);
      const overlay = ensureFilterEl();
      overlay.style.display = 'block';
      overlay.style.opacity = '1';
      if (filter !== 'none') {
        overlay.style.background = 'transparent';
        overlay.style.backdropFilter = filter;
        overlay.style.webkitBackdropFilter = filter;
      } else {
        overlay.style.backdropFilter = 'none';
        overlay.style.webkitBackdropFilter = 'none';
      }
    } else {
      root.classList.remove('qb-dark-mode');
      const overlay = document.getElementById(FILTER_ID);
      if (overlay) overlay.style.display = 'none';
    }
  }

  async function refresh() {
    const state = await getStored();
    apply(state);
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'APPLY_SETTINGS') {
      refresh().then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
      return true;
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && (changes.settings || changes.siteOverrides)) refresh();
  });

  refresh();
})();
