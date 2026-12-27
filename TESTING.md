# Phase 3 verification
Passed: Node syntax checks for model.js, app.js, sw.js; model tests for v1 migration, v2 round trip, templates, Hindi word count, duplicate validation and merge IDs. Browser automation attempts at file and localhost were blocked by environment policy (ERR_BLOCKED_BY_ADMINISTRATOR). Runtime UI, service worker, and actual Android/Windows testing therefore remain pending.

Manual acceptance: create blank/template books, type Hindi chapter, wait for Saved locally, reload and verify; reorder chapters; save checkpoint, modify, restore; export/import v1 and v2 backups; confirm malformed backup rejected and duplicate copy preserved; check 390/800/1280px widths; install PWA on HTTPS, reload offline; verify storage-denied and quota errors. Avoid production reliance until these checks pass.

Phase 3: Node syntax checks and model/research tests passed (migration, round trip, own-source prompt, URL rejection, bibliography). Manual browser tests pending: create custom project, save/reload research, add/edit/delete reference, TXT import, review status, approval invalidation, apply chapters without duplicates, backup/import, touch layout and offline installation. No live AI or external verification test applicable.

## Phase 4 checks
Run `node test_model.js`, `node test_research.js`, `node test_writing.js` and `node --check` on application JS. Writing test covers migration, round-trip, memory context, selected source filtering, own-source constraint, context limit, repeated sentence detection and malformed data. Browser/device tests pending: select chapter, save memory, generate each task, apply response, restore checkpoint, reopen backup, test offline PWA and tablet touch UI. No claim of live AI verification.

## Phase 5 checks
Executed: node --check for all JS modules; test_model.js, test_research.js, test_writing.js, test_visual.js. Passed migration from schema 4 without visual data, schema 5 roundtrip, Hindi prompt, visual style, invalid SVG data URL rejection, duplicate asset IDs, invalid cover dimensions. These are model/syntax tests, not browser image decoding tests.
Pending manual browser and Android: import each supported raster format, resize/transparency, corrupt image error, asset metadata edits, linked plan status, delete/unlink, save both cover sides, PNG download and Hindi rendering, backup/restore with actual images, quota errors, PWA installation/offline cache. Verify cover text and image placement visually before use.

## Phase 6 checks
Run node test_layout.js alongside test_model.js, test_research.js, test_writing.js and test_visual.js. Check every JS file with node --check. Manual pending: desktop and Android browser startup, imported backup, layout settings persistence, Hindi rendering with installed fonts, image positioning, preview HTML download, print dimensions, page numbering support, long chapter pagination, and PWA installation. Verify unsupported page counters gracefully. No claim of device testing.

## Phase 7 actual verification
All six Node test groups passed (model, research, writing, visual, layout, quality); JS syntax passed. Quality tests cover schema 6 migration, schema 7 roundtrip, revision invalidation, prompt budget and Hindi content. Chromium headless smoke passed via page.set_content of the standalone HTML at 800x1000: book creation, editing, scan, prompt, checklist, approval, TXT download and invalidation after edit. Browser environment blocked file and HTTPS navigation (ERR_BLOCKED_BY_ADMINISTRATOR); injected HTML test used memory fallback, so persistent storage, installed PWA and real Android/Windows devices remain unverified. Fixed existing init issue when localStorage is denied. To run smoke, install Python Playwright and Chromium, adjust executable path in smoke_browser.py, build first. No automatic external fact or copyright checks.

## Phase 8 verification
- All JS syntax and six inherited model test groups passed.
- Chromium inherited smoke passed (project, editor, quality, approval, invalidation).
- `python test_export_browser.py` passed: Hindi preview, actual EPUB/DOCX/HTML downloads, ZIP CRC, XML parsing, EPUB mimetype first/stored, DOCX Hindi text roundtrip via python-docx.
- Not verified: PDF system print dialog, actual Android/Windows, EPUBCheck, Word visual fidelity, complex tables and images across readers, installed PWA. Test these before production use.

Phase 9: node test_ai.js and python test_server.py cover validation and mocked provider adapters. Browser smoke and export tests rerun against Phase 9. test_ai_browser.py mocks fetch; no live API credentials used. Localhost navigation blocked by environment; real local server browser connection, actual paid calls, tablet and installed PWA remain unverified.

## Phase 10 actual results
- PASS: all JS syntax checks; seven Node test suites; two Python mocked provider tests; Chromium editorial smoke, EPUB/DOCX/HTML export, mocked AI workflow; four sample projects and 390px editor viewport.
- BLOCKED: test_release.py attempted real localhost navigation; Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR. Python HTTP probe reached local server, but browser storage persistence, service-worker offline reload and actual installation were not verified.
- Pending: physical Windows/Android, actual paid provider requests, official EPUBCheck, Word visual layout, PDF print dialog, full security/performance audit. Release candidate, not certified production release.


## Phase 11 update
Searchable Hindi Learning Centre: guide-data.js contains 12 lessons; guide-ui.js handles navigation, module links, local learning progress and printable HTML guide. Book data schema unchanged. Open Help & samples → विस्तृत स्टेप-बाय-स्टेप गाइड. See USER_GUIDE_HI.md / HTML. JavaScript syntax and seven model suites passed; test_guide.py passed Chromium 390px workflow including download. Actual Android/PWA installation, persistent storage and paid API tests remain pending; no screenshot tutorial yet.

## V2 additions
Passed: all seven inherited Node test groups; new education validation tests; Chromium 390px smoke with mocked localStorage, actual DOCX and answer HTML downloads, strict prompt and wrong marks rejection, old guide access; DOCX extraction function. Browser navigation blocked by administrator, so genuine storage, installed PWA, local HTTP extraction endpoint, PDF printing, live API and physical tablet not verified. OCR and PDF extraction not end-to-end tested. No claim of full production audit.

## V2.1 verification (`development/v2.1` — Phases 16–22)
- PASS: All 30 `node --check *.js`, 3 Python `py_compile`, 8/8 Node unit suites (`test_education.js` and `test_ai.js` expanded), 3/3 Python server tests (`test_server.py`).
- PASS (live Chrome E2E on `http://127.0.0.1:8765/`): Phase 16 (25/25), Phase 17 (17/17), Phase 18 (12/12 + before/after benchmark), Phase 19 (12/12 HTTP/CSP/AI), Phase 20 (8/8 EPUB/DOCX/font/summary/quality), Phase 21 (favicon 0 404s, toast, ARIA tabs, sticky edhead, unsaved guards, 4-viewport zero overflow).
- Pending (Phase 23 / External): Updating legacy Python browser scripts (`Phase11.html`/Chromium path), physical Windows/Android devices, official EPUBCheck, Microsoft Word visual check, system PDF print dialog, `pypdf`/`python-docx`/`tesseract` OCR runtime tests, live paid API calls.

