chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-extension') {
    chrome.storage.sync.get('settings', ({ settings = {} }) => {
      const enabled = !(settings.enabled !== false);
      chrome.storage.sync.set({
        settings: { ...settings, enabled }
      });
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'APPLY_SETTINGS' }).catch(() => {});
        }
      });
    });
  }
});
