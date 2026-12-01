# TOS MCP Center — Premium Overview (V1)

Approved desktop-first redesign for **Settings → MCP Center → Overview** on `tos.tamiyouz.com`.

## Scope

- Replaces only the MCP Center Overview content with a premium TOS-native layout.
- Keeps all existing connection data and actions wired to the original MCP Center handlers.
- Shows four live-derived KPI values, a ChatGPT OAuth summary, compact SSH and FTP previews (three rows each), and the AI Access Profiles state.
- Uses real authorization, token, protocol, authentication, and read/write values from the existing state payload. It does not invent connection health.
- Provides responsive mobile cards instead of a horizontally scrolling desktop table.
- Includes the original native MCP theme stylesheet plus the new Overview styles, so both light and dark TOS themes retain their tokens.

## Explicit non-scope

- No sidebar component, sidebar CSS, navigation structure, or sidebar behavior changes.
- No backend, API contract, database, credential, permission, OAuth, or MCP service changes.
- No service restart.
- No connection/profile writes are performed by the deployment or the QA run.

## Payload

- `payload/tos-mcp-ui-native-ar-v4.js`
- `payload/tos-mcp-ui-native-en-v4.js`
- `payload/tos-mcp-ui-native-overview-v4.css`

## Apply

Run on the TOS server as an authorized deployment operator:

```bash
python3 apply_tos_mcp_center_overview_premium_v1.py
```

The script targets the current live build release and its `frontend/public/assets` source asset directory. It creates versioned SettingsPage/App entry chunks and updates only the four HTML import-map references needed to load the new MCP content bundle. It is idempotent: an existing target is accepted only if its bytes match the expected payload.

## Verification performed

- JavaScript syntax checks for the new Arabic/English modules and versioned entry chunks.
- Browser test with fixture state: 14 SSH, 17 FTP, zero profiles; KPI totals 31 / 17 / 14 / 0.
- Arabic and English language switching.
- Light and dark theme rendering.
- Desktop preview tables and 390px mobile card layout; no horizontal overflow.
- Add SSH dialog opens; SSH/FTP/OAuth view navigation works.
- No JavaScript errors in the successful desktop/mobile language/theme test.
- No form submission or production data mutation.
