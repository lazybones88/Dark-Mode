(function () {
  var MSG = { GET: 'ui-get-data', CHANGE: 'ui-change-settings', THEME: 'ui-set-theme', TOGGLE_SITE: 'ui-toggle-active-tab' };
  function send(type, data, cb) {
    var p = chrome.runtime.sendMessage({ type: type, data: data || {} }, function (res) {
      if (chrome.runtime.lastError) return;
      if (cb && res && res.data) cb(res.data);
    });
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }
  function getData(cb) {
    send(MSG.GET, null, cb);
  }
  function setEnabled(on) {
    send(MSG.CHANGE, { enabled: on });
  }
  function setTheme(theme) {
    send(MSG.THEME, theme);
  }
  function toggleSite() {
    send(MSG.TOGGLE_SITE);
  }

  var brightness = document.getElementById('brightness');
  var contrast = document.getElementById('contrast');
  var sepia = document.getElementById('sepia');
  var grayscale = document.getElementById('grayscale');
  var siteDomain = document.getElementById('siteDomain');
  var siteCheck = document.getElementById('siteCheck');
  var siteToggle = document.getElementById('siteToggle');

  function updateSliders(theme) {
    if (!theme) return;
    brightness.value = theme.brightness || 100;
    contrast.value = theme.contrast || 100;
    sepia.value = theme.sepia || 0;
    grayscale.value = theme.grayscale || 0;
    document.querySelector('[data-for="brightness"]').textContent = (theme.brightness || 100) + '%';
    document.querySelector('[data-for="contrast"]').textContent = (theme.contrast || 100) + '%';
    document.querySelector('[data-for="sepia"]').textContent = (theme.sepia || 0) + '%';
    document.querySelector('[data-for="grayscale"]').textContent = (theme.grayscale || 0) + '%';
  }

  function updateUI(data) {
    if (!data) return;
    var on = data.isEnabled !== false;
    document.querySelectorAll('.toggle-btn').forEach(function (btn) {
      btn.classList.toggle('active', (btn.getAttribute('data-value') === 'on') === on);
    });
    if (data.settings && data.settings.theme) updateSliders(data.settings.theme);
    var tab = data.activeTab;
    var host = (tab && tab.url) ? (function () {
      try { return new URL(tab.url).hostname; } catch (e) { return ''; }
    })() : '';
    siteDomain.textContent = host || '\u2014';
    var siteOn = tab && tab.isProtected !== true && (data.settings.applyToListedOnly
      ? (data.settings.siteList || []).indexOf(host) >= 0
      : (data.settings.siteListEnabled || []).indexOf(host) < 0);
    siteCheck.style.visibility = siteOn ? 'visible' : 'hidden';
  }

  getData(updateUI);
  chrome.runtime.onMessage.addListener(function (msg) {
    if (msg && msg.type === 'bg-changes' && msg.data) updateUI(msg.data);
  });
  send('ui-subscribe-to-changes');

  document.querySelectorAll('.toggle-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('data-value') === 'on';
      document.querySelectorAll('.toggle-btn').forEach(function (b) {
        b.classList.toggle('active', (b.getAttribute('data-value') === 'on') === on);
      });
      setEnabled(on);
    });
  });

  if (siteToggle) siteToggle.addEventListener('click', function () {
    toggleSite();
    getData(updateUI);
  });

  function themeFromInputs() {
    return {
      brightness: parseInt(brightness.value, 10),
      contrast: parseInt(contrast.value, 10),
      sepia: parseInt(sepia.value, 10),
      grayscale: parseInt(grayscale.value, 10)
    };
  }
  ['brightness', 'contrast', 'sepia', 'grayscale'].forEach(function (id) {
    var input = document.getElementById(id);
    var valueEl = document.querySelector('[data-for="' + id + '"]');
    if (!input || !valueEl) return;
    input.addEventListener('input', function () {
      valueEl.textContent = input.value + '%';
      setTheme(themeFromInputs());
    });
  });
})();
