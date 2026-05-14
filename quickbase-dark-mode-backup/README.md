# Quickbase Dark Mode – Chrome Extension

A Chrome extension that turns Quickbase pages into dark mode, with an On/Off toggle, site-specific control, and brightness, contrast, sepia, and grayscale sliders—similar to the reference extension.

## Features

- **On/Off toggle** – Enable or disable the extension globally.
- **Keyboard shortcut** – `Alt+Shift+D` toggles the extension (when focus is in the tab).
- **Site-specific** – “Change mode on current site” with a checkmark for the current domain (e.g. `RCPINC.QUICKBASE.COM`).
- **Visual adjustments** – Brightness, Contrast, Sepia, and Grayscale with minus/plus buttons and sliders (shows “off” when neutral).
- **Dark theme** – Dark charcoal backgrounds, light text, and blue accents on Quickbase.

## Installation (load unpacked)

1. Open Chrome and go to `chrome://extensions/`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `quickbase-dark-mode` folder (the one that contains `manifest.json`).

The extension will only run on `*.quickbase.com` (and `*.QUICKBASE.COM`) URLs.

## Usage

1. Go to any Quickbase page (e.g. `https://rcpinc.quickbase.com/...`).
2. Click the extension icon to open the popup.
3. Use **On/Off** to enable or disable dark mode.
4. Use the **site toggle** (domain with checkmark) to enable/disable dark mode for the current site only.
5. Adjust **Brightness**, **Contrast**, **Sepia**, and **Grayscale** as needed (sliders and ± buttons).
6. Use **Alt+Shift+D** in the Quickbase tab to toggle the extension on or off.

Settings are stored in Chrome sync storage and apply across your signed-in Chrome profile.

## Optional: Icons

To add custom icons, create an `icons` folder in `quickbase-dark-mode` with:

- `icon16.png` (16×16)
- `icon48.png` (48×48)
- `icon128.png` (128×128)

Then add this back under `action` in `manifest.json`:

```json
"default_icon": {
  "16": "icons/icon16.png",
  "48": "icons/icon48.png",
  "128": "icons/icon128.png"
}
```

## Files

- `manifest.json` – Extension manifest (Manifest V3).
- `popup.html` / `popup.css` / `popup.js` – Popup UI and logic.
- `content.js` / `content.css` – Injected into Quickbase to apply dark mode and filters.
- `background.js` – Handles `Alt+Shift+D` and storage.
