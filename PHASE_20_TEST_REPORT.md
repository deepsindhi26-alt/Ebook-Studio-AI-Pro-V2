# Phase 20 Test Report — Publishing & Export Quality

**लक्ष्य संस्करण:** Ebook Studio AI Pro V2.1  
**Branch:** `development/v2.1`  
**तिथि:** 24 दिसंबर 2026  

---

## 1. Syntax, Unit & Build Tests (Tested — PASS)

| जाँच | परिणाम |
|---|---|
| `node --check *.js` (सभी 30 फाइलें) | **PASS** |
| `python3 -m py_compile server.py extract.py build.py` | **PASS** |
| सभी 8 Node unit suites | **PASS (8/8)** |
| `python3 -m unittest test_server.py -v` | **PASS (3/3)** |
| `python3 build.py` | **PASS** (`../Ebook_Studio_AI_Pro_V2.html`, 167 KB) |

---

## 2. Live Chrome Browser E2E Tests (Tested — 8/8 PASS)

| # | Test Case | स्थिति | प्रमाण |
|---|---|---|---|
| 1 | `sw_cache_v2_1_p20` | **PASS** | `['ebook-studio-v2.1-p20']` active |
| 2 | `hindi_danda_and_8word_repeat_consistency` | **PASS** | `Writing.repeats()` (`।एक` no-space) = `1`, `Quality.scan()` (8-word) = `1` |
| 3 | `checkpoint_preserves_summary` | **PASS** | Restore के बाद `'यह महत्वपूर्ण सारांश है।'` सुरक्षित मिला |
| 4 | `layout_devanagari_font_fallbacks` | **PASS** | `"Nirmala UI"`, `"Kohinoor Devanagari"`, `FreeSans`, `"Noto Sans Devanagari"` मौजूद |
| 5 | `quality_notes_preserves_approval` | **PASS** | `q_notes` edit करने पर भी `'Approved by user for this revision'` बना रहा |
| 6 | `epub_dedup_lang_and_metadata` | **PASS** | `imgs=['OEBPS/images/img1.jpg']` (deduplicated!), `nav.xhtml`/`part1.xhtml` में `xml:lang="hi" lang="hi"`, `<dc:subject>` present, empty `<dc:description>`/`<dc:publisher>` omitted, ZIP CRC & XML valid, `mimetype` first/stored |
| 7 | `docx_dedup_core_align_and_blocks` | **PASS** | `imgs=['word/media/image1.jpg']` (deduplicated!), `docProps/core.xml` present, `w:eastAsia="Noto Sans Devanagari"`, `<w:jc w:val="right"/>`, blockquote left border, HR bottom border, ZIP CRC & XML valid |
| 8 | `zero_page_errors` | **PASS** | `[]` |

---

## 3. Untested / Pending

- Official EPUBCheck validator।
- Real Microsoft Word visual check।
- System PDF print dialog & physical Windows/Android devices।
