# Changelog — Ebook Studio AI Pro V2.1

All notable changes on branch `development/v2.1` are documented here. Schema v1–v9 backups remain backward compatible.

## [V2.1 — Phase 23: Comprehensive Testing & Final Release] - 2026-12-24

### Added / Fixed
- **Repeatable Browser Test Helper (`test_browser_util.py`, `requirements-dev.txt`):** Chrome/Chromium auto-detection और `../Ebook_Studio_AI_Pro_V2.html` auto-build helper जोड़ा गया; optional dev deps दस्तावेज़ित।
- **7 Legacy Repository Browser Tests Repaired:** `smoke_browser.py`, `test_ai_browser.py`, `test_export_browser.py`, `test_guide.py`, `test_samples.py`, `test_release.py`, और `test_education.py` को V2.1 (13 lessons, CSP-safe predicates, stdlib `zipfile`/`ET` DOCX & `core.xml` checks) पर अपडेट करके **7/7 PASS** सत्यापित किया गया।
- **Final Release Reports:** `PHASE_23_TEST_REPORT.md` और `FINAL_RELEASE_REPORT_V2.1.md` तैयार (V2.0 `61/100` → V2.1 `84/100`, सभी external/device untested सीमाएँ ईमानदारी से दर्ज)।

## [V2.1 — Phase 22: Code Refactoring & Documentation] - 2026-12-24

### Added / Changed
- **Hindi Learning Centre (`guide-data.js`, `USER_GUIDE_HI.md`):** Lesson 3 की पुरानी PDF/OCR चेतावनी सुधारी गई और नया **Lesson 13 (शिक्षा और प्रश्नपत्र स्टूडियो V2.1)** जोड़ा गया (अब 13 पाठ)।
- **Core Docs Synced to V2.1:** `README.md`, `ARCHITECTURE.md`, `TESTING.md`, और `RELEASE_GUIDE_HI.md` को Phases 16–22 के साथ अपडेट किया गया।
- **SW & Build:** Cache `ebook-studio-v2.1-p22`; `../Ebook_Studio_AI_Pro_V2.html` rebuilt (171 KB)।

## [V2.1 — Phase 21: Tablet UI/UX & PWA Improvement] - 2026-12-24

### Added / Fixed
- **Favicon & Toast (BUG-16):** `<link rel="icon" href="icon-192.png">` से 404 खत्म; mobile/tablet पर visible `#toast` feedback banner जोड़ा गया।
- **Accessibility & Layout Polish:** ARIA `tablist`/`tab`/`aria-selected` + `ArrowRight`/`ArrowLeft` navigation; sticky `#edDialog .edhead`; `.savebar` top border/shadow; `#chapters > .pair` layout fix; cleaner `.file input`।
- **Unsaved Work Guards (BUG-14):** Tab बदलने पर `w_output` सुरक्षित रहता है (same book); Cover Designer में unsaved edits होने पर `Front` ↔ `Back` switch पर `confirm()` चेतावनी।
- **PWA Enhancement:** `manifest.webmanifest` में `id`, `description`, `"any maskable"` icons; `navigator.storage.persist()`; SW `updatefound` notification; cache `ebook-studio-v2.1-p21`।

## [V2.1 — Phase 20: Publishing & Export Quality] - 2026-12-24

### Added / Fixed
- **EPUB 3 & DOCX Deduplication & Metadata (BUG-15):** Cover + chapter में समान image होने पर अब ZIP में केवल 1 बार store होती है; EPUB `nav.xhtml`/`part*.xhtml` में `xml:lang`+`lang`, `<dc:subject>`, empty `<dc:*>` omitted; DOCX में `docProps/core.xml`, `w:eastAsia="Noto Sans Devanagari"`, dynamic image alignment (`left`/`center`/`right`), `HR`/`BLOCKQUOTE`/`TH` styling।
- **Cross-Platform Devanagari Font Fallbacks:** `layout-ui.js` में `"Nirmala UI"`, `"Kohinoor Devanagari"`, `FreeSans`/`FreeSerif`, `"Noto Sans Devanagari"`, `Mangal` जोड़े गए।
- **Checkpoint `summary` Preservation (BUG-08):** `model.js` व `app.js` में version checkpoints अब `summary` save व restore करते हैं (backward-compatible)।
- **Quality Notes Approval UX (BUG-09):** `q_notes`/`q_report` edit करने पर अब editorial approval रद्द नहीं होता।
- **Hindi Danda & Repeat Consistency (BUG-13):** `Writing.repeats()` में बिना space `।` split और `Quality.scan()` में 8-word threshold + `NFKC` normalization।

### Changed
- **SW & Build:** Cache `ebook-studio-v2.1-p20`; `../Ebook_Studio_AI_Pro_V2.html` rebuilt (167 KB)।

## [V2.1 — Phase 19: AI Integration & Security] - 2026-12-24

### Fixed & Hardened
- **`aiUnknown` Lockout Fix (BUG-03):** HTTP `400/401/403/404/429` अब session lock नहीं करते और अनुमानित cost/count reverse हो जाता है; `5xx`/network errors पर `#ai_unlock` manual unlock बटन जोड़ा गया।
- **Server Concurrency & Loopback (BUG-04):** `server.py` अब `ThreadingHTTPServer` है, `127.0.0.1:8765` और `localhost:8765` दोनों स्वीकार करता है, और `Content-Type` charset-safe है।
- **Security Headers & Sandbox (BUG-10):** `CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` जोड़े गए; `#ex_frame` पर `sandbox="allow-modals allow-same-origin"` लगाया गया।
- **Gemini `models/` Prefix (BUG-11):** `ai.js` और `server.py` में सुरक्षित normalization (`models/../bad` अभी भी rejected)।
- **Extract & Error Hygiene (BUG-17):** Clean `Invalid JSON request body`, `do_HEAD` `403` consistency, single PDF text extraction pass, और OCR `TimeoutExpired` message।

### Changed
- **Tests & Build:** `test_ai.js`, `test_server.py` विस्तारित; SW cache `ebook-studio-v2.1-p19`; `../Ebook_Studio_AI_Pro_V2.html` rebuilt (165 KB)।

## [V2.1 — Phase 18: Database & Performance Optimization] - 2026-12-24

### Added / Changed
- **IndexedDB v2 Separate `assets` Store (BUG-07):** `ebook-studio-db` v1 → v2 in-place upgrade; images stored separately under `book.id:asset.id` with atomic writes, signature caching, and orphan cleanup; `'books'` record reduced from 7.63 MB to 2.6 KB (`>500×` faster stringify, no `JSON.parse()` on save)। JSON backups remain 100% portable with embedded base64 images।
- **Cached Word Counts (`wcCache`):** `renderStats()` अब केवल बदले हुए chapters को `DOMParser` से parse करता है।
- **Fast `Quality.fingerprint()`:** बड़ी images पर O(1) `length+head+mid+tail` digest (`233.4 ms → 44.3–65.9 ms`, middle-byte edits detected)।
- **CRC32 Lookup Table (`export.js`):** 256-entry `Uint32Array` table से 2 MB ZIP CRC32 `242.2 ms → 27.8–31.7 ms` (~8× तेज़)।
- **Service Worker & Build:** Cache `ebook-studio-v2.1-p17` → `ebook-studio-v2.1-p18`; `../Ebook_Studio_AI_Pro_V2.html` rebuilt (164 KB)।

## [V2.1 — Phase 17: Education Studio Improvement] - 2026-12-24

### Fixed
- **Education Worksheet DOCX (BUG-02):** `word()` में सभी XML parts पर `<?xml version="1.0" encoding="UTF-8"?>`, `word/styles.xml` (`Noto Sans Devanagari` `w:cs`/`w:eastAsia`), selected page size (`A4`/`A5`/`Letter` twips), bold headings, section page breaks, और `<w:pBdr><w:bottom .../>` worksheet answer lines जोड़ी गईं।
- **Half-marks & Duplicate Check (BUG-12):** Exact `×2` integer math से `0.5` अंक increments support; Unicode `NFKC` + punctuation-stripped duplicate detection (`normQ()`); `Education.audit()` soft warnings (MCQ missing options, Match missing columns, missing source)।

### Added
- **Dedicated `Revision notes` & `Flashcards` Modes:** अलग prompts, `validateNotes()`, `validateFlashcards()`, और printable HTML/DOCX layouts।
- **Meaningful Filenames & Devanagari HTML Fonts:** `chapter-mode[-answer-key].docx/.html` filenames और `"Noto Sans Devanagari", "Nirmala UI", ...` font stack।

### Changed
- **Service Worker:** Cache `ebook-studio-v2.1-p16` → `ebook-studio-v2.1-p17`।
- **Tests & Docs:** `test_education.js` विस्तारित; `EDUCATION_GUIDE_HI.md` अपडेट; `../Ebook_Studio_AI_Pro_V2.html` rebuilt (161 KB)।

## [V2.1 — Phase 16: Critical Bug Fix & Data Protection] - 2026-12-24

### Fixed
- **Recovery Mode Trap (BUG-01):** Corrupt IndexedDB/localStorage होने पर अब `#backup` व `#recoveryPanel` सक्रिय रहते हैं और खाली `projects: []` के बजाय **असली raw corrupted data** (`ebook-studio-raw-recovery-YYYY-MM-DD.json`) export करते हैं।
- **Education Overwrite & Autosave Risk (BUG-05):** `Load practice example` और `Restore education` में overwrite confirmation, 5 MB file size limit, `types`/`fields` schema validation, `finally` file input reset, और `400 ms` debounced `input` autosave जोड़ा गया।
- **Backup Filename:** Book backup filename `ebook-studio-v1-backup-...` से सही करके `ebook-studio-v2-schema9-backup-YYYY-MM-DD.json` किया गया; Education backup में भी तारीख जोड़ी गई (`education-backup-YYYY-MM-DD.json`)।
- **Safe Autosave & Storage Failure Handling:** `Memory only` mode में बेवजह `JSON.parse()` रोका गया और `QuotaExceededError` पर स्पष्ट warning दी गई। Recovery mode में automatic save पूरी तरह blocked है।
- **Education HTML Export MIME:** `text/html` की जगह `text/html;charset=utf-8` किया गया।
- **Outline Duplicate Matching:** `#fromOutline` में case-insensitive normalized title check (`titleKey`) लागू किया गया।

### Added
- **Duplicate Project & Sample Prevention:** `#dupDialog` द्वारा समान नाम की किताब या Sample जोड़ने पर `Open existing`, `Create another copy`, या `Cancel` चुनने का विकल्प।
- **Accidental Deletion Protection:** स्थायी `Delete book` के लिए किताब के नाम व अध्याय संख्या के साथ `confirm()` और `prompt()` में **`DELETE`** टाइप करना अनिवार्य।
- **Guarded Recovery Reset:** Recovery panel में केवल raw backup सुरक्षित करने के बाद **`RESET`** टाइप करने पर ही corrupted storage reset होता है।

### Changed
- **Service Worker:** Cache version `ebook-studio-v2-rc1` → `ebook-studio-v2.1-p16`।
- **Standalone HTML:** `python3 build.py` द्वारा `../Ebook_Studio_AI_Pro_V2.html` rebuild किया गया।
- **Hindi Documentation:** `guide-data.js` (Lessons 2 & 11), `USER_GUIDE_HI.md` (Sections 2 & 11), और `EDUCATION_GUIDE_HI.md` (Step 7) अपडेट किए गए।
