# Quickbase Dark Mode – Project state

## Your previous extension (saved)

- **Backup location:** `d:\Treasure Map\quickbase-dark-mode-backup`
- That folder is a full copy of your custom Quickbase dark mode extension (popup, content script, CSS, etc.). You can load it again anytime in Chrome via **Load unpacked** and choosing `quickbase-dark-mode-backup`.

## New approach: Benchmark extension + Tables fix

- **Extension to use:** `d:\Treasure Map\Benchmark` (Dark Reader–style extension)
- **Change made:** Only the **Quickbase “Tables” section** in the sidebar is forced to dark mode so it matches the “App home” section.

### What was edited

- **File:** `Benchmark\config\dynamic-theme-fixes.config`
- **Section:** `quickbase.com`
- **Added:** CSS that targets the Tables section in the sidebar and applies:
  - Dark background and light text (using Benchmark’s `--darkreader-neutral-background` and `--darkreader-neutral-text`)
  - Selectors: `[data-test-id="secondary-nav"]`, `nav[aria-label="Tables in this app"]`, and their children
  - Hover state for links/buttons in that section

### How to use

1. In Chrome, go to `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the folder:  
   `d:\Treasure Map\Benchmark`
4. Open a Quickbase site and turn on the extension’s dark mode (same as before with Benchmark).
5. The **Tables** section in the left sidebar (list of tables under “Tables”) should now use the same dark theme as the top “App home” section.

### If the Tables section is still light

- Quickbase may use different class names or structure on some pages.
- In that case, right‑click the Tables section → **Inspect**, and note the `id` or `data-test-id` (or other stable selector) on the container. That selector can be added to the same `quickbase.com` CSS block in `dynamic-theme-fixes.config` using the same pattern (dark background + light text).
