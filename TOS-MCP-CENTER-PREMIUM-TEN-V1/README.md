# MCP Center — premium redesign of ten remaining pages

Published to TOS on December 1, 2026. Run `python3 apply.py` on the authorized TOS server with the existing Overview v4 assets and v11 app entry chunks. The script derives versioned v5 native modules and v12 entry chunks under the production deployment lock, checks JS syntax, and preserves original action handlers. Sidebar and Overview markup are unchanged; no backend or service restart.

SSH, FTP and All Connections: five rows by default, search, page size, paging, type filter for All Connections, responsive cards. OAuth, AI Access, GTM, YouTube, Contra, Meta and Security: premium presentation of existing panels and controls, data-derived counts and states.

QA: `python3 qa_fixture.py` uses browser-local intercepted API fixture responses, not real credentials or production mutations. Verified ten tabs in both languages, desktop 1440 and mobile 390, dark theme rendering, search and pagination, and unchanged Overview scope. No JavaScript errors or content horizontal overflow in that run. Real provider authorization and CRUD submissions were not exercised.
