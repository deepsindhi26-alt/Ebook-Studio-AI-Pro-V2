# Changelog — Ebook Studio AI Pro V2.1

All notable changes on branch `development/v2.1` are documented here. Schema v1–v9 backups remain backward compatible.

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
