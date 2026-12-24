# Development contract
Preserve schema v1/v2 import, user data portability, local-first behavior, arbitrary topics, Hindi/English and responsive UI. No external requests or secrets without explicit opt-in. Keep manual AI usable. Validate all imported data and sanitize markup. Avoid unverified source claims. Run syntax and model tests before release; test real browser and tablet before production. Keep README and limitations current. Implement Phase 3 research/reference library next; do not claim unimplemented features. Maintain source modularity and human approvals; optimize prompts without sacrificing quality.

Phase 3: preserve schema 3 and migrations; run node test_model.js and node test_research.js. Never label AI output verified without evidence; preserve user-attested review state and safe URL protocols. Maintain manual mode and offline build. Rebuild standalone HTML and update service worker assets on changes.

## Phase 4 developer rules
Preserve schema 1–4 migration and book memory. Never silently truncate context or send rejected sources. Never interpret AI output as executable HTML. Preserve human confirmation and checkpoints. Character limits are not token counts. Rebuild with `python build.py`; run all three Node tests; verify Android and Windows browser behavior before release. Future API integration must use secure key storage, not embedded keys.

Phase 5: preserve visual assets, plan links and cover settings through schema migration. Keep raster-only inputs, bounded image dimensions and explicit license records. Do not claim rights verification or image generation. Future layout engine should resolve chapter-linked assets and captions without rewriting chapter HTML. Preserve all earlier tests and run test_visual.js.

## Phase 6 constraints
Keep v1–6 migration compatible. Validate layout through Layout.clean. Never inject unsanitized chapter HTML or user CSS. Keep preview sandboxed. Preserve image asset IDs and skip missing references. Do not claim browser-dependent pagination or page numbering is universally supported. Maintain layout settings in backup, and keep manual AI mode independent of layout rendering.

## Phase 7 rules
Preserve quality.js / quality-ui.js and schema 7 migration. Never present checklist completion as a quality score or local flags as certified fact checking. Invalidate review marks on book changes; keep AI review human-controlled. Run all test_*.js, node --check and browser smoke before release. Maintain mobile-friendly controls.

Phase 8: preserve Exporter schema and backwards migration. Keep EPUB mimetype first and uncompressed; validate ZIP CRC/XML, relationships and navigation. Never claim PDF/X or EPUBCheck compliance without testing. Never silently omit unsupported images: reject and explain. Do not publish externally without explicit user authorization. Preserve offline/manual workflow.

Phase 9: Never store API credentials in frontend, project or backup. Keep loopback adapter fixed-host and origin checked. Never auto-retry potentially billed calls; preserve explicit review. Estimates must never be described as hard billing caps. Preserve manual mode and previous backup migration.

## Phase 10
Preserve schema 9 migration compatibility. release.js adds installation help and four practice project generators. Keep static hosting manual-only; never expose server keys. Retest backup/restore and PWA installation on physical devices before production claims. See RELEASE_GUIDE_HI.md and test_release.py.


## Phase 11 update
Searchable Hindi Learning Centre: guide-data.js contains 12 lessons; guide-ui.js handles navigation, module links, local learning progress and printable HTML guide. Book data schema unchanged. Open Help & samples → विस्तृत स्टेप-बाय-स्टेप गाइड. See USER_GUIDE_HI.md / HTML. JavaScript syntax and seven model suites passed; test_guide.py passed Chromium 390px workflow including download. Actual Android/PWA installation, persistent storage and paid API tests remain pending; no screenshot tutorial yet.

## V2 education module
Preserve existing modules. Education state is separately backed up; never silently overwrite books. Validate JSON and exact marks before exporting; source correctness needs human review. Keep document extraction loopback only, bounded, and optional. Update tests and offline asset list on every change.
