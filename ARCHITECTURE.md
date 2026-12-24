# Architecture v2
Responsive HTML/CSS, browser JavaScript. model.js defines schema v2 and v1 decoder, chapter defaults, collision-safe merge, whitespace word count. app.js controls rendering, editor, prompt builder and persistence. IndexedDB workspace/books stores a single versioned snapshot; queued writes preserve order within a tab, LocalStorage fallback, memory-only fallback with explicit warning. Debounced 450 ms autosave. No concurrent-tab locking. Backup schema version 2 contains books, metadata, chapters and manual version checkpoints. Imported HTML is reduced to an allowlist of tags without attributes; paste is plain text. No API keys or network research. Service worker caches app shell on secure origin. Future phases should add per-record transactions and asset storage, richer editor and conflict detection. Limits: 1000 books/chapters, 200 versions per chapter, 50 MB import. Word count approximate. Browser storage is not guaranteed permanent.

## Phase 3
Schema 3 adds `studio` per book: topic, research mode/depth, market/gap/findings, style, sources, chapter plan and approval. Research.js validates migrations and builds task-specific manual prompts and bibliography. Studio.js handles UI. Phase 1/2 backups migrate with default research fields. Source verification is user-attested, not automated. Reference attachments are text excerpts only. Chapter creation is additive; chapter plan targets apply to newly created chapters. No provider API or network search in this phase.

## Phase 4 additions
Schema 4 adds per-book `writing` (seven bounded string fields) and per-chapter `summary`. Schema 1–3 decode with defaults; database name and storage key retained for in-place migration. `writing.js` is a pure prompt/check module, `writer-ui.js` binds DOM controls. Context includes book profile, chapter plan, prior three summaries and explicitly selected non-rejected references. Budget is a hard character limit, never silent truncation. AI text is inserted as escaped plain text, after checkpoint and confirmation. Local repetition is exact normalized sentence matching, not semantic detection. Review before approval; edits invalidate chapter summary. Existing version snapshots do not preserve summaries; restore clears them.

## Phase 5
Schema version 5 adds per-project `visual` with style guide, raster assets (data URLs), chapter-linked plans and front/back cover settings. Older versions initialize an empty visual model. visual.js owns validation and prompt construction; visual-ui.js owns raster re-encoding, plan CRUD and canvas rendering. Chapter placements are metadata, not embedded HTML. Cover outputs are standalone PNG. Assets are included in existing backup serialization; large workspace limits and storage quota remain relevant. No external services or fonts are fetched.

## Phase 6
Layout.fresh/clean validates schema v6 project layout configuration and image placement IDs. Schema v1–5 accepted, missing layout defaults assigned. layout-ui.js builds detached sanitized HTML document; iframe sandbox prevents scripts and navigation privileges. Physical print CSS uses @page, optional page counter margin box, and chapter page breaks. Standalone preview download embeds raster assets. No external font requests. Browser pagination, repeating physical headers, page-numbered TOC and production PDF/EPUB/DOCX are not implemented as deterministic rendering engines.

## Phase 7
Quality module is a pure model with schema validation, local heuristic scan, task-specific prompt generation with hard character budget, and revision fingerprint (noncryptographic, not a security guarantee). Quality UI handles manual review marks, final approval, and text report export; no API requests. Schema 7 adds quality state with defaults for older backups. Existing storage key retained. Browser storage access denial falls back to memory where possible; export backups in this mode.

## Phase 8
Schema 8 adds exportMeta (description, keywords, publisher, identifier, language, back). Legacy schemas 1–7 default this field. Exporter builds sanitized HTML using layout engine; EPUB 3 uses XHTML sections, navigation and OPF metadata; DOCX uses OOXML paragraphs, styles, raster image relationships and page fields. A dependency-free stored ZIP writer emits UTF-8 names, CRC32 and central directory. No remote calls. PDF delegates to browser printing. Export preflight uses Quality readiness plus metadata/artwork warnings; drafts require confirmation. No platform validation is implied. PWA cache includes export modules.

Phase 9: ai.js handles request validation and byte-based estimates; ai-ui.js handles explicit consent, in-memory session usage/cache and reviewed transfer. server.py binds loopback only, enforces host/origin/custom header, serves allowlisted static assets and uses fixed HTTPS endpoints. Secrets are environment variables; no third-party browser requests or persistent API cache. Schema 9 retains prior book fields. No hard billing cap or LAN access.

## Phase 10 release
Existing schema 9 retained; release.js adds browser install prompt and practice projects. Service worker cache version changed and caching restricted to explicit static assets. Local API server HEAD now follows the public path allowlist. Static PWA must use HTTPS and manual AI only. Windows launcher requires Python 3. No cross-device sync.


## Phase 11 update
Searchable Hindi Learning Centre: guide-data.js contains 12 lessons; guide-ui.js handles navigation, module links, local learning progress and printable HTML guide. Book data schema unchanged. Open Help & samples → विस्तृत स्टेप-बाय-स्टेप गाइड. See USER_GUIDE_HI.md / HTML. JavaScript syntax and seven model suites passed; test_guide.py passed Chromium 390px workflow including download. Actual Android/PWA installation, persistent storage and paid API tests remain pending; no screenshot tutorial yet.

V2: education.js pure validation/prompt module; education-ui.js separate local workspace and export; extract.py optional local document processing; same-origin /api/extract with bounded body. No external OCR requests. DOCX uses existing ZIP writer. PDF uses browser print. No automatic education API integration.

## V2.1 Architecture (`development/v2.1`)
- IndexedDB `ebook-studio-db` upgraded in-place to v2 with separate `assets` store keyed by `book.id:asset.id` (atomic writes, signature cache, orphan cleanup; `__IDB_ASSET__` sentinel in `workspace/books`, full inline base64 retained in JSON backups and LocalStorage fallback).
- `server.py`: `ThreadingHTTPServer`, loopback allowlist (`127.0.0.1:8765`, `localhost:8765`), matching `Origin`, charset-safe `Content-Type`, CSP/nosniff/DENY/no-referrer headers, Gemini `models/` normalization.
- `export.js`: IEEE 802.3 CRC32 lookup table, image deduplication cache across EPUB/DOCX, `docProps/core.xml`, `w:eastAsia`/`w:cs` Devanagari font, dynamic image alignment.
- `education.js` / `education-ui.js`: exact `×2` half-marks math, `NFKC` duplicate normalization, `Revision notes` & `Flashcards` schemas, upgraded OOXML DOCX with bottom-border answer lines and A4/A5/Letter twips.
- `app.js`: Recovery Mode raw export (blocks autosave/overwrite), `wcCache` word counts, checkpoint `summary`, `#toast`, ARIA tabs, `navigator.storage.persist()`, SW `updatefound` notice.
- Full ES-module de-minification is deferred to a dedicated future refactor (V3.0) to avoid risky regressions during V2.1 hardening.

