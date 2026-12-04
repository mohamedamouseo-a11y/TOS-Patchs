# TOS MCP Center — Salla Store + Shopify connector cards

Deployed live-first on 2026-12-04 to the active TOS release `tos-phase080-ramzy-plugin-layout-fix-20261201` (served via `/opt/apps/tamiyouz-front/build`).

## Where to find the cards
- Settings > MCP Center > Overview: `/settings/#mcpcenter-overview`
- Settings > MCP Center > All Connections: `/settings/#mcpcenter-connections`

Both sections render the two cards. The MCP Center sidebar was not modified.

## Salla Store
- Official Remote HTTP endpoint: `https://mcp.salla.dev/mcp`.
- Auth is OAuth (Sign in with Salla); approval must be initiated by a compatible MCP client. No pasted token or custom OAuth app.
- Separate Salla Partners MCP link is shown with OAuth 2.1 PKCE and an approximately 14-day session note; it is explicitly not store data.

## Shopify
- States that public direct Shopify MCP is not yet available.
- Links to the official ChatGPT Shopify connector.
- Includes Shopify Dev MCP docs for developers (local Node tool for docs/schema/validation, no store data).
- No Admin API token or credential field.

## Actual live files changed
1. `settings/index.html` — selects a new versioned App entry via both import-map declarations.
2. `assets/App-docs-phase11-20261129-main-v3-fixed14-mcp-settings-v1-mcp-premium-v13-tws-graph-fix-v51-mcp-phase2-3-native-v13-salla-shopify.js` — versioned copy of active v50 App bundle pointing to the new SettingsPage chunk.
3. `assets/SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v16-premium-v4-database-v1-light-v1-mcp-v13-salla-shopify.js` — versioned copy loading the new Arabic/English adapters.
4. `assets/tos-mcp-ui-native-ar-v13-salla-shopify.js` — Arabic MCP Center cards in Overview and All Connections.
5. `assets/tos-mcp-ui-native-en-v13-salla-shopify.js` — English MCP Center cards in Overview and All Connections.
6. `assets/tos-mcp-ui-native-premium-v10-salla-shopify.css` — responsive styling consistent with the existing MCP Center design.

New immutable asset names are used to avoid stale cached v50/v12 assets. No restart or backend change was needed. No sidebar code was changed.

## Repository payload
The exact six deployed files are stored under this package's `payload/` directory, including the updated Settings entry and all versioned runtime assets. `deployment.patch` records their hashes, routes, validation, and rollback instructions.

## Verification
- Syntax checks passed for both adapters, SettingsPage chunk, and App chunk.
- Local nginx returned HTTP 200 for `/settings/` and every versioned asset.
- Headless Chromium rendered both cards from the actual deployed Arabic adapter in Overview and All Connections. Desktop fixture: 1280px, two columns, no horizontal overflow. Mobile emulation at exactly 390px: one column, scrollWidth 390, no horizontal overflow.
- No real account was connected and no credentials were stored.

## Rollback
Backups: `/opt/apps/tamiyouz-front/rollback/salla-shopify-mcp-20261204/`.
Restore `settings-index-active-v50.prechange.html` to revert the entrypoint. Original v12 adapters and v9 CSS are retained in the same folder.
