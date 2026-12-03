# T-Slides — Slide Numbers (Batch 02)

This package records the exact live artifacts after Ahmed's successful live verification.

## Scope
- Bottom-left slide numbering in the editor and Present Mode.
- Persistent per-presentation “أرقام الشريحة” preference.
- RTL-safe isolated numerals and collision-aware badge placement.
- PPTX and PDF slide-number export.

## Live source paths
- Frontend: /opt/apps/tamiyouz-front/releases/tos-phase080-ramzy-plugin-layout-fix-20261201/assets/TwsPage-docs-phase11-20261129-main-v3-fixed6.js
- Backend: /var/www/TOS/backend/src/services/workspace.service.js
- Export: /var/www/TOS/backend/src/utils/workspaceExport.js
- Tests: /var/www/TOS/backend/src/utils/slideCorePhase2.test.js

The backend sanitizer preserves `showSlideNumber` on every slide and defaults legacy slides to enabled; without this field being retained, the toolbar preference would reset on reload and exports would not receive the selected state.

No build, deploy, or live changes are included in this repository commit. The payload files are snapshots of the verified live files.
