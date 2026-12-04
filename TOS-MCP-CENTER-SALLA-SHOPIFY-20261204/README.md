# TOS MCP Center — Salla Store + Shopify connector cards

Deployed live-first on 2026-12-04 to active TOS release `tos-phase080-ramzy-plugin-layout-fix-20261201`.

## Scope
- Adds Salla Store and Shopify cards to the existing `McpCenterImportedPage-v3.js` MCP Center view.
- Salla Store uses only the official Remote HTTP endpoint `https://mcp.salla.dev/mcp`; OAuth consent is delegated to a compatible MCP client. No pasted token or custom OAuth app.
- Shows separate Salla Partners MCP link and OAuth 2.1 PKCE / approximately 14-day session note, clearly distinguished from store data.
- Shopify states public direct MCP is not available; links to the official ChatGPT Shopify connector. No Admin API token or credential field.
- Includes the Shopify Dev MCP developer-only documentation link and clarifies it does not access store data.
- Adds isolated responsive card styles; no sidebar or other route changes.
- Bumps stylesheet query version in root and Settings entry HTML.

## Live files changed
- `assets/McpCenterImportedPage-v3.js`
- `tos-mcp-native-v3.css`
- `index.html`
- `settings/index.html`

## Validation
- `node --check` passed.
- Live HTTP returned 200 for Settings HTML, component module, and versioned stylesheet; served module contained both card labels.
- Headless Chromium verified desktop at 1280px: two columns, scrollWidth 1280 (no horizontal overflow). Mobile emulation at exactly 390px: one column, scrollWidth 390 (no horizontal overflow).
- No credentials were entered, stored, or connected. Salla OAuth is initiated by a compatible MCP client, not by a browser-only HTML link.

## Rollback
Backups: `/opt/apps/tamiyouz-front/rollback/salla-shopify-mcp-20261204/`.
The accompanying `deployment.patch` is the unified diff from the pre-change live files.
