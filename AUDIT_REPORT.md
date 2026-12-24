# Ebook Studio AI Pro Version 2.0 — व्यापक तकनीकी ऑडिट रिपोर्ट (Comprehensive Technical Audit Report)

**ऑडिट तिथि:** 24 दिसंबर 2026  
**ऑडिट दायरा:** पूरा repository (`/home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2`), सभी 57 फाइलों का निरीक्षण, 23 तकनीकी क्षेत्र, automated unit tests, live Chrome browser E2E परीक्षण, और security/performance जाँच।  
**महत्वपूर्ण नोट:** इस ऑडिट के दौरान **किसी भी मूल source code फाइल को बदला, हटाया या overwrite नहीं किया गया है**, और **कोई paid API call नहीं की गई है**। केवल यह रिपोर्ट फाइल `AUDIT_REPORT.md` बनाई गई है।

---

## 1. कार्यकारी सारांश (Executive Summary)

**Ebook Studio AI Pro V2.0** एक local-first, offline-capable, zero-runtime-dependency web application है जो बिना किसी भारी framework या cloud backend के **Research → Writing → Book Memory → Image/Cover → Page Layout → Quality Control → Export (EPUB/DOCX/HTML/PDF) → Optional Local AI API → Education/Question Paper Studio** तक पूरा workflow देता है।

### मुख्य निष्कर्ष
- **मजबूत पक्ष (Strengths):**
  - Data privacy और local-first architecture अच्छा है: API keys frontend या backup में नहीं जातीं, केवल environment variables में रहती हैं।
  - `server.py` में path allowlist, loopback binding (`127.0.0.1:8765`), `Host`/`Origin` जाँच, `X-Ebook-Request` custom header और `NoRedirect` redirect protection मौजूद हैं।
  - HTML sanitization (`sanitize()`), safe URL validation (`Research.url()`), raster-only image check, और `l_preview` में `sandbox=""` अच्छी security practice हैं।
  - सभी **8 Node.js unit test suites**, **2 Python server tests**, **सभी 30 JS syntax checks**, और **3 Python syntax checks** PASS हुए।
  - Live Google Chrome E2E परीक्षण में **IndexedDB persistence, Service Worker registration, full offline reload, XSS sanitization, schema v1→v9 migration, EPUB/DOCX/HTML export (ZIP CRC व XML valid), Education DOCX/HTML export**, और **390px/768px/1024px/1280px पर zero horizontal overflow** सफलतापूर्वक सत्यापित हुए।

- **गंभीर कमजोरियाँ (Critical & High Risks):**
  1. **Critical — Recovery Mode Trap (`app.js`):** जब saved data corrupt हो जाता है तो ऐप *"Export original backup before editing"* कहता है, लेकिन `init()` `setup()` से पहले ही `return` कर देता है, जिससे **`Backup all projects` सहित सारे बटन पूरी तरह निष्क्रिय (dead) हो जाते हैं**।
  2. **High — Education DOCX export में डेटा हानि व अधूरी formatting (`education-ui.js`):** Worksheet की सभी answer lines (`.line` divs), bold/heading formatting, page size (A5/Letter), XML declaration और Hindi/Devanagari font (`styles.xml`) Word export में गायब हो जाते हैं।
  3. **High — Education Restore / Sample बिना confirmation के डेटा overwrite करते हैं (`education-ui.js`):** कोई warning/confirm dialog, file size limit, या `input` autosave नहीं है।
  4. **High — Single-threaded `HTTPServer` (`server.py`):** 120s AI call या 60s Tesseract OCR पूरे स्थानीय server को freeze कर देता है।
  5. **High — `aiUnknown` lockout (`ai-ui.js`):** HTTP 400/401 जैसे गैर-बिल योग्य (non-billed) errors पर भी पूरा AI Integration tab पूरे session के लिए lock हो जाता है।
  6. **High — Source maintainability व broken automated test suite:** लगभग सभी JS/HTML/CSS फाइलें 1–24 lines में minified हैं; 6 Python browser test scripts गैर-मौजूद `Ebook_Studio_AI_Pro_Phase11.html` और `/usr/bin/chromium` को hardcode करती हैं; कोई `requirements.txt`/`package.json` नहीं है।
  7. **High — Keystroke पर मुख्य thread freeze (`app.js`, `quality.js`):** ~7.63 MB images वाले workspace में `JSON.stringify` + `JSON.parse` ने **62.3 ms** और `Quality.fingerprint()` ने **64.6 ms** लिया। बड़े workspace (15–20+ MB) में budget Android tablets पर भारी lag आएगा।

### Production Readiness निर्णय
- **कुल स्कोर: `61 / 100` (Beta / Release Candidate — अभी Production-ready नहीं)**
- **निष्कर्ष:** यह एक प्रभावशाली व्यक्तिगत/प्रयोगात्मक Release Candidate है। Real users या स्कूल/प्रकाशन production उपयोग से पहले **P0 (Critical/High)** fixes, Physical Android/Windows परीक्षण, official **EPUBCheck**, **Microsoft Word visual test**, और वास्तविक **PDF/OCR/API परीक्षण** अनिवार्य हैं।

---

## 2. पूर्ण सॉफ्टवेयर ऑडिट रिपोर्ट (Complete Software Audit Report — 23 Areas)

नीचे सभी 23 क्षेत्रों का निष्पक्ष मूल्यांकन दिया गया है। जहाँ जो चीज़ प्रत्यक्ष test की गई है उसे **(Tested)** और जो code review / environment सीमा से निर्धारित हुई है उसे **(Code Review / Untested)** चिह्नित किया गया है।

### 1. Software Architecture and Code Quality
- **स्थिति:** आंशिक रूप से मजबूत, पर Maintainability कमजोर।
- **निरीक्षण:**
  - Purity का अच्छा प्रयास: `model.js`, `research.js`, `writing.js`, `visual.js`, `layout.js`, `quality.js`, `export.js`, `ai.js`, `education.js` अलग-अलग domain modules हैं और Node में भी import होते हैं।
  - **समस्या:** `app.js` global mutable state (`projects`, `active`, `cid`, `db`, `mode`, `dirty`) सीधे `window` scope में रखता है और सभी UI modules उस पर tightly coupled हैं।
  - **समस्या:** सभी source files minified/compressed हैं — जैसे `guide-data.js` (1 line, 13 KB), `model.js` (3 lines), `index.html` (6 lines), `export.js` (18 lines), `app.js` (24 lines)। इससे git diff, debugging, stack trace reading और code review बेहद कठिन है।
  - कोई `package.json`, `requirements.txt`, linter, formatter, या CI config नहीं है।

### 2. Bugs, Incomplete Features, and Logical Errors
- **पुष्टि किए गए Bugs (Tested):**
  - `Recovery required` में सभी buttons dead (`app.js:23`)।
  - `w_output` tab बदलने पर गायब हो जाता है (`writer-ui.js:3`)।
  - Cover Designer में बिना save किए `Front` ↔ `Back` बदलने पर बदलाव खो जाते हैं (`visual-ui.js:9`)।
  - `q_notes` या `q_report` में टाइप करने पर तुरंत `approval` रद्द हो जाता है (`quality-ui.js:6`)।
  - `checkpoint()` `chapter.summary` को save नहीं करता, इसलिए version restore करने पर सारांश मिट जाता है (`app.js:17-18`)।
  - `capture()` एक single keystroke (जैसे Space) पर भी `c().summary` साफ कर देता है (`app.js:16`)।
  - `http://localhost:8765/` पर `403 Forbidden` मिलता है (`server.py:28`)।
  - `/favicon.ico` पर `404 Not Found` console error (`index.html`, `server.py:33`)।
  - `ai-ui.js` किसी भी error (401/400/validation) पर `aiUnknown = true` करके session lock कर देता है (`ai-ui.js:5`)।
  - `ai.js` `models/gemini-2.5-flash` जैसे slash वाले valid model IDs को reject करता है (`ai.js:2`)।
  - `backup` filename हमेशा `ebook-studio-v1-backup-YYYY-MM-DD.json` रहता है जबकि schema v9 है (`app.js:20`)।
  - `Education` में `Revision notes` और `Flashcards` modes चुनने पर भी वही `questions/marks` वाला JSON schema लागू होता है (`education.js:5`)।

### 3. Database Integrity and Data Loss Risks
- **स्थिति:** आंशिक रूप से सुरक्षित, पर 3 बड़े Data Loss जोखिम हैं।
- **सत्यापित (Tested):** IndexedDB `ebook-studio-db` (store: `workspace`, key: `books`) सामान्य reload और offline reload पर सुरक्षित रहा। LocalStorage व Memory-only fallback भी काम करते हैं।
- **जोखिम:**
  1. **Single-blob snapshot:** सभी किताबें और सभी base64 images एक ही IndexedDB record (`'books'`) में stored हैं। एक record corruption से पूरा workspace टूट सकता है।
  2. **Recovery Mode Trap:** Corrupt JSON होने पर user अपना raw data UI से export नहीं कर सकता (`app.js:23`)।
  3. **Multi-tab race condition:** दो tabs खुले होने पर आखिरी `save()` पहले tab के बदलाव silently overwrite कर देगा (कोई `BroadcastChannel` या revision lock नहीं)।
  4. **No `navigator.storage.persist()`:** Android Chrome/tablets storage pressure में IndexedDB साफ़ कर सकते हैं।
  5. **Education `localStorage` quota (~5 MB):** Education module IndexedDB का उपयोग नहीं करता और केवल `change` event पर save करता है (`input` पर नहीं)।

### 4. Duplicate Project Creation and Project Management
- **स्थिति:** आंशिक रूप से लागू।
- **सत्यापित (Tested):**
  - Duplicate ID वाले backup import करने पर `Model.merge()` नई UUID देकर `(imported copy)` बनाता है — यह सुरक्षित है।
  - **कमी:** `+ New book` और `Help & samples` एक ही शीर्षक की हूबहू duplicate किताबें बिना किसी चेतावनी के बना देते हैं (`app.js:22`, `release.js:7`)।
  - **असंगति:** `app.js` `#fromOutline` case-sensitive duplicate check (`existing.has(title)`) करता है जबकि `studio.js` `#pl_apply` case-insensitive check करता है (और उसमें भी `.trim()` छूटा है)।
  - Project rename/duplicate/archive/export-single-book/folder-tag/sort की सुविधा नहीं है।

### 5. Backup, Restore, and Backward Compatibility
- **स्थिति:** Books backup मजबूत; Education backup कमजोर।
- **सत्यापित (Tested):**
  - `Model.decode()` schemas **1 से 9** सभी को स्वीकार करता है (Node में 1–9 सभी, browser में v1 और v9 tested)।
  - Malformed backup (`schemaVersion: 99`) साफ तौर पर reject हुआ।
  - **समस्या:** Books backup filename `ebook-studio-v1-backup-...` भ्रमित करने वाला है (`app.js:20`)।
  - **समस्या:** Backup में पूरा workspace (50 MB तक) जाता है; single-book export/import नहीं है।
  - **समस्या:** Education backup `Restore` बिना confirm किए वर्तमान काम मिटा देता है, कोई file size limit नहीं है, और `file input` reset नहीं होता (`education-ui.js:6`)।
  - **समस्या:** `Books` backup में `Education` data शामिल नहीं होता — दो अलग backup लेने की ज़िम्मेदारी user पर है।

### 6. Windows and Android Tablet Compatibility
- **स्थिति:** Desktop/Tablet viewport में कोड-स्तर पर संगत; **Physical Devices Untested**।
- **सत्यापित (Tested in Headless Chrome):** `390×844`, `768×1024`, `1024×768`, `1280×800` पर सभी 10 tabs और मुख्य dialogs में `scrollWidth <= innerWidth` रहा (zero horizontal overflow)।
- **Windows जोखिम (Code Review):**
  - `START_WINDOWS.bat` में केवल `timeout /t 2` है — धीमे PC पर server तैयार होने से पहले browser खुल सकता है।
  - `server.py` केवल `127.0.0.1:8765` मानता है (`localhost:8765` पर 403 error)।
- **Android जोखिम (Code Review / Untested):**
  - `document.execCommand()` mobile IME / Devanagari keyboards पर कई बार असंगत व्यवहार करता है।
  - `manifest.webmanifest` में `"purpose": "any maskable"` नहीं है — Android adaptive icons कट सकते हैं।
  - `navigator.storage.persist()` न होने से Android OS cache/data eviction का जोखिम।
  - Physical Windows Edge/Word और Physical Android tablet पर install/print/storage **परीक्षित नहीं हैं**।

### 7. Responsive UI/UX and Usability
- **स्थिति:** कार्यात्मक और स्वच्छ, पर कुछ महत्वपूर्ण UX अवरोध हैं।
- **सत्यापित (Tested & Screenshot Inspection):**
  - Hindi व English दोनों पाठ साफ़ रेंडर हुए, buttons `min-height: 44px` हैं (`<40px` touch target कोई नहीं मिला)।
  - **UX कमियाँ:**
    - Mobile (`390px`) पर `#status` संदेश ऊपर sidebar में छिपा रहता है — जब user नीचे Chapters/Visual/Export/AI tabs में कोई बटन दबाता है, उसे status feedback नहीं दिखता (`mobile_chapters.png`)।
    - `#chapters` में `.pair` `New chapter title` और `+ Add chapter` को 50%-50% बाँट देता है, जिससे title box छोटा और button अत्यधिक चौड़ा हो गया (`desktop_chapters.png`)।
    - `Import / merge backup` `.file` box में white native file input हरा box के अंदर भारी/अजीब दिखता है।
    - Desktop पर 10 tabs 2 असमान rows (6 + 4) में टूटते हैं।
    - `savebar` पर कोई top border या shadow नहीं है, जिससे नीचे वाले input के साथ घुल-मिल जाता है।
    - `#edDialog` में `Close` button top पर scroll के साथ बाहर चला जाता है; sticky header नहीं है।
    - Tabs में ARIA `role="tablist"`, `role="tab"`, `aria-selected` और keyboard arrow navigation नहीं हैं।

### 8. PWA Installation and Offline Functionality
- **स्थिति:** Localhost पर सत्यापित; HTTPS production hosting **Untested**।
- **सत्यापित (Tested):**
  - `manifest.webmanifest` `200 OK`, icons `192×192` और `512×512` PNG मौजूद।
  - `sw.js` (`ebook-studio-v2-rc1`) register हुआ और सभी **27 assets** cache किए।
  - Browser को `offline` करके page reload करने पर ऐप व IndexedDB का Hindi project पूरी तरह सही खुला!
- **कमियाँ:**
  - `sw.js` में कोई **update notification / new version reload prompt** नहीं है; cache-first strategy के कारण HTTPS deployment अपडेट होने के बाद भी users पुराने version पर अटके रह सकते हैं।
  - `manifest.webmanifest` में `maskable` icon और `id` / `description` / `screenshots` नहीं हैं।
  - Actual Android Chrome व Windows Edge PWA installation अभी **Untested** है।

### 9. AI Integration, API Security, and Error Handling
- **स्थिति:** Security डिज़ाइन अच्छा; UX/error handling में खामियाँ।
- **सत्यापित (Tested with mock fetch — कोई paid call नहीं):**
  - API keys frontend/HTML/backup में नहीं रहतीं।
  - Manual mode default है; `server.py` loopback (`127.0.0.1`), `Host`, `Origin`, `X-Ebook-Request` और `NoRedirect` enforce करता है।
  - **कमियाँ:**
    - `ai-ui.js`: `400/401/403` और validation errors पर भी `aiUnknown = true` होकर पूरा tab session के लिए lock हो जाता है।
    - `ai.js`: regex `/^[\w.\-]{1,100}$/` `models/gemini-...` या colon वाले model IDs को reject करता है।
    - `server.py`: `Content-Type: application/json; charset=utf-8` पर `403` देता है (strict string equality)।
    - `server.py`: `localhost:8765` पर `403` देता है।
    - `server.py`: bad JSON पर raw Python `JSONDecodeError` message वापस भेजता है।
    - `server.py`: single-threaded `HTTPServer` API call के दौरान पूरे server को block करता है।
    - Live OpenAI/Gemini API calls **Untested** (paid API की अनुमति नहीं थी)।

### 10. Token Optimization and Unnecessary API Consumption
- **स्थिति:** मध्यम (Manual नियंत्रण अच्छा; estimation सटीक नहीं)।
- **सत्यापित (Tested):**
  - Session cache (`aiCache`, max 20 entries) समान request पर दूसरी API call रोकता है (`calls_with_cache: 1`)।
  - Prompt budget silent truncation नहीं करता — अच्छा नियम है।
  - **कमियाँ:**
    - `AI.estimate()` UTF-8 **bytes + 256** गिनता है (`ai.js:2`)। जाँच में `"नमस्ते दुनिया"` के लिए **293 units** और `"Hello world"` के लिए **267 units** आए। Hindi (Devanagari) में प्रति अक्षर 3 bytes होते हैं, जिससे अनुमान कई मामलों में वास्तविक tokens से भिन्न (अक्सर inflated) हो सकता है। (बिल्कुल सटीक tokenizer count दावा नहीं किया गया है — यह एक rough ceiling है।)
    - कोई prompt deduplication, context size breakdown (कितने chars memory के, कितने sources के, कितने chapter के) नहीं दिखता।
    - `w_action=summary` और `previous 3 summaries` context बचाने का अच्छा pattern है, लेकिन edit करने पर summary मिट जाने से बार-बार AI को फिर से summarize करना पड़ता है (अनावश्यक API/token खर्च!)।
    - `aiCache` केवल memory में है; page reload पर मिट जाता है।

### 11. E-book Research and Writing Workflow
- **स्थिति:** अधिकांश रूप से पूर्ण और उपयोगी।
- **सत्यापित (Tested):**
  - Research Studio में Custom topic, `Own Sources`/`Hybrid`/`AI`/`Manual` modes, depth levels, prompts, `javascript:` URL rejection, TXT import, bibliography generation, और chapter plan approval → additive chapter creation सब सही चले।
- **कमियाँ:**
  - `writing.js` में `Own Sources` / `Manual` mode का नियम अच्छा है, पर `research.js` में `Own Sources` mode और `writing.js` दोनों के prompts English boilerplate में हैं (भले ही किताब Hindi में हो — AI output कभी-कभी English terms मिला सकता है)।
  - `writer-ui.js`: tab बदलकर वापस आने पर `w_output` साफ़ हो जाता है।
  - `writer-ui.js`: AI response Markdown (जैसे `## Heading`, `**bold**`, `- list`) को plain text व `<br>` में डाल देता है — formatting вручную दोबारा करनी पड़ती है।
  - `app.js`: `#chapterPrompt` (basic) और `writer-ui.js` `#w_generate` (smart prompt) में दो अलग prompt builders हैं, जो नए users को भ्रमित कर सकते हैं।

### 12. Book Memory and Chapter Consistency
- **स्थिति:** अच्छा आधार, पर Summary persistence कमजोर।
- **सत्यापित (Tested):**
  - Book Memory के 7 fields (`voice`, `tone`, `rules`, `facts`, `characters`, `glossary`, `summary`) और पिछले अधिकतम 3 अध्यायों के summaries अगले prompt में सही शामिल हुए।
  - Rejected sources prompt में शामिल नहीं होते।
- **कमियाँ:**
  - **बड़ी असंगति:** `Writing.repeats()` **8+ शब्दों** के दोहराए वाक्य पकड़ता है (Devanagari danda `।` के साथ, परंतु *बिना space वाले* `।एक` पर FAIL — Tested: `0` मिला!), जबकि `Quality.scan()` केवल **12+ शब्दों** के वाक्य पकड़ता है (`8-11` शब्दों वाले duplicate Quality scan में नहीं दिखते — Tested: `0` vs `1`)!
  - `checkpoint()` `summary` सुरक्षित नहीं रखता; version restore करने पर summary गायब हो जाती है (`app.js:17-18`)।
  - एक अक्षर भी edit करने पर `capture()` तुरंत summary मिटा देता है (`app.js:16`)।
  - `w_budget` में `2500000` characters का option है जो सामान्य LLMs के लिए बहुत बड़ा है और गलत अपेक्षा पैदा कर सकता है।

### 13. Image Management and Cover Designing
- **स्थिति:** कार्यशील (raster assets व PNG cover tested); कुछ UX सीमाएँ।
- **सत्यापित (Tested):**
  - PNG import, corrupt PNG rejection (`Import failed: Image could not be decoded`), cover canvas preview (`1200 × 1800 px`), और cover PNG download (`81402 bytes`) सफल।
  - `readRaster()` upload के समय WebP को भी PNG या JPEG में बदल देता है (`sample.webp` → `data:image/png;base64,...`)।
  - **कमियाँ:**
    - Composed cover PNG को सीधे Page Layout में इस्तेमाल करने का विकल्प नहीं है — पहले उसे download करके फिर asset की तरह re-import करना पड़ता है।
    - बिना save किए `Front` ↔ `Back` बदलने पर बदलाव उड़ जाते हैं (`visual-ui.js:9`)।
    - Cover Designer में केवल `sans-serif`, `serif`, `monospace` generic fonts हैं — कोई Hindi font selector (`Nirmala UI` / `Noto Sans Devanagari`) या text shadow/outline/alignment control नहीं है।
    - Print-ready cover (spine, bleed, CMYK, 300 DPI metadata) नहीं है (README में स्पष्ट किया गया है)।
    - `visual-ui.js:5`: asset download हमेशा `.png` या `.jpg` बनाता है — अगर imported backup में `webp` है तो गलत `.jpg` extension लग सकता है।

### 14. Page Layout and Hindi/English Font Rendering
- **स्थिति:** मूल layout अच्छा; font fallback व pagination में कमियाँ।
- **सत्यापित (Tested):**
  - `A5`, `devanagari`, image placement, sandboxed iframe (`sandbox=""`) सही काम किया।
- **कमियाँ:**
  - `layout-ui.js:7` में **Windows 10/11 का default Hindi font `"Nirmala UI"`**, macOS का `"Kohinoor Devanagari"`, और Linux का `"FreeSans"`/`"Lohit Devanagari"` fallback list में शामिल **नहीं** हैं।
  - `education-ui.js:4` में केवल `font:12pt Arial,sans-serif` है — कोई Devanagari font stack ही नहीं!
  - `layout.js`: header/footer प्रति chapter एक बार दिखते हैं, प्रति physical printed page नहीं।
  - `l_preview` के मुकाबले `ex_frame` में `sandbox` attribute गायब है।
  - Real browser printing pagination और page numbers (`@bottom-center`) **Untested** हैं।

### 15. PDF, EPUB, DOCX, and HTML Export Quality
- **स्थिति:** Basic valid exports सत्यापित; Production publishing standards अधूरे।
- **सत्यापित (Tested with Hindi text + image + cover):**
  - **EPUB 3 (`10505 bytes`):** ZIP CRC OK, `mimetype` पहले व uncompressed (`stored`), सभी XML/XHTML well-formed, `properties="cover-image"` मौजूद, Hindi TOC मौजूद।
    - **कमियाँ:** `OEBPS/nav.xhtml` में `xml:lang`/`lang` नहीं; `OEBPS/part*.xhtml` में `lang` attribute नहीं (केवल `xml:lang`); खाली `description`/`publisher` होने पर empty `<dc:description></dc:description>` tags बनते हैं; एक ही image 2 जगह इस्तेमाल होने पर **2 बार duplicate store** होती है (`img1.jpg`, `img2.jpg`)। Official **EPUBCheck Untested**।
  - **DOCX (`11487 bytes`):** ZIP CRC OK, सभी XML valid, `word/styles.xml` और `Noto Sans Devanagari` मौजूद, Hindi text व `<w:drawing>` मौजूद।
    - **कमियाँ:** `docProps/core.xml` (title/author/description metadata) नहीं है; `w:eastAsia` font नहीं; हर image पर `<w:jc w:val="center"/>` hardcoded है (left/right alignment ignore होता है); `HR`, `THEAD`/`TBODY`/`TH` bold styling और `BLOCKQUOTE` border drop होते हैं; duplicate images 2 बार embed होती हैं। Microsoft Word visual fidelity **Untested**।
  - **HTML (`7023 bytes`):** Self-contained, Hindi text मौजूद (image JPEG में re-encode होकर embedded)।
  - **PDF:** Browser print dialog पर निर्भर। कोई embedded font, PDF/X, bleed या spine नहीं। **Print dialog Untested**।
  - **Export CRC32 performance:** `export.js:5` बिना lookup table के bit-by-bit CRC32 चलाता है (बड़े 20 MB ZIP पर धीमा)।

### 16. Educational Worksheets and Question Paper Generation
- **स्थिति:** MVP रूप में कार्यशील; कई अधूरे features।
- **सत्यापित (Tested):**
  - Practice sample, `Strict` prompt, JSON validation (Markdown ```` ```json ```` fence strip सहित), marks mismatch rejection, Hindi question paper validation, HTML answer key download, और `localStorage` save सभी PASS हुए।
- **कमियाँ:**
  - `Revision notes` और `Flashcards` modes केवल UI dropdown में हैं — `education.js` अभी भी `questions/marks/answer` वाला exam schema मांगता है।
  - `education.js` duplicate check punctuation व Unicode `NFKC` normalize नहीं करता (`What is water?` और `What is water` अलग माने गए — Tested!)।
  - MCQ में विकल्प (options) और Match में दो columns की मौजूदगी validate नहीं होती।
  - `Education` में कोई direct AI API integration नहीं है (केवल manual copy-paste)।
  - `Sample` बटन दबाने पर मौजूदा Education paper बिना confirmation overwrite हो जाता है।

### 17. Marks Calculation, Answer Keys, and Printing
- **स्थिति:** Integer marks और HTML Answer Key सही; **DOCX व fractional marks कमजोर**।
- **सत्यापित (Tested):**
  - Integer sum mismatch सही पकड़ा गया (`Set 1 has 5 marks; expected 10`)।
  - Duplicate question एक ही set या दो sets में block होता है (exact normalized case-insensitive match)।
  - Worksheet HTML में 7 `.line` divs बने; Answer key HTML में उत्तर सही आए।
- **कमियाँ:**
  - **Fractional marks (`0.5`, `1.5`, `2.5`) rejected** (Tested: `Invalid question, answer or marks`) — भारतीय स्कूल परीक्षाओं में सामान्य हैं!
  - **Worksheet DOCX में 0 answer lines** (Tested — `word/document.xml` में सभी `.line` divs गायब!)।
  - **Education DOCX में:** `<?xml version="1.0" encoding="UTF-8"?>` गायब, `word/styles.xml` गायब, Hindi font (`Noto Sans Devanagari` / `Nirmala UI`) गायब, A5/Letter page size ignore (हमेशा A4 `11906×16838`), और सभी bold/heading formatting खत्म।
  - `Download HTML` में `;charset=utf-8` MIME parameter नहीं है (`education-ui.js:6`)।
  - `edPrintNow` frame load completion की प्रतीक्षा नहीं करता।
  - Education print filename हमेशा `practice.html` / `practice.docx` है (subject/chapter/answer-key का नाम नहीं)।

### 18. Document Import and OCR Functionality
- **स्थिति:** TXT/MD/CSV client-side tested; **PDF/DOCX/OCR server-side इस environment में Untested (dependencies absent)**।
- **सत्यापित (Tested):**
  - `.txt` file Research Studio में import हुई।
  - `/api/extract` पर `.txt` भेजने पर `400 Unsupported file type` (client `.txt/.md/.csv` स्थानीय पढ़ता है, इसलिए ठीक)।
  - `/api/extract` पर `.pdf` भेजने पर `400 Install pypdf and python-docx on local server` (इस VM में `pypdf`, `python-docx`, `tesseract` install नहीं हैं)।
- **कमियाँ (Code Review):**
  - `extract.py:12-13` PDF में हर page पर `p.extract_text()` **दो बार** चलाता है (100-page PDF में समय दोगुना)।
  - `extract.py:17` DOCX zip-bomb check केवल ZIP header metadata `file_size` पर निर्भर है (spoof किया जा सकता है)।
  - `extract.py:18` DOCX headers, footers, footnotes, text boxes और nested tables छोड़ देता है।
  - `extract.py:23` Tesseract `subprocess.TimeoutExpired` को `server.py` स्पष्ट timeout संदेश के बजाय generic `"Extraction failed"` में बदल देता है।
  - `education-ui.js:6` `edSourceFile.value = ''` reset नहीं करता।
  - Scanned PDF का स्वतः page-to-image OCR नहीं होता (user को manual अलग images बनानी पड़ती हैं)।
  - PDF/DOCX/OCR Android standalone/HTTPS PWA पर उपलब्ध नहीं हैं।

### 19. Performance and Memory Consumption
- **स्थिति:** छोटे projects पर तेज़; बड़े/image-heavy projects पर bottleneck।
- **मापे गए आँकड़े (Tested in Chrome):**
  - 1 छोटा PNG (~58 KB): `stringifyMs: 0.8 ms`, `parseMs: 1.1 ms`, `fingerprintMs: 0.5 ms`
  - 4 बड़े PNGs (~**7.63 MB** snapshot): `stringifyMs: 53.9 ms`, `parseMs: 8.4 ms`, `fingerprintMs: 64.6 ms`
- **समस्याएँ:**
  - `app.js:8` `save()` हर 450 ms typing debounce पर **सारे projects + सभी base64 images** को `JSON.stringify()` फिर `JSON.parse()` करता है।
  - `app.js:10` `renderStats()` हर keystroke पर **सभी books के सभी chapters** को `DOMParser` से parse करता है।
  - `quality.js:8` `fingerprint()` सभी base64 image data को hash करता है।
  - `export.js:5` CRC32 bit-by-bit loop + duplicate image embedding RAM और समय बढ़ाते हैं।
  - 20 MB तक images होने पर एक low-end Android tablet पर 2–3× RAM spike (50–80 MB) और noticeable typing jank हो सकता है।

### 20. Security Vulnerabilities
- विस्तृत मूल्यांकन नीचे **Section 5 (Security Assessment)** में है।
- **सारांश:** कोई Remote Code Execution (RCE) या सीधा Stored XSS नहीं मिला (`xss_sanitization` test PASS, `__xss=0`, `<script>`/`<img onerror>`/`<svg onload>` हटे)। मुख्य gaps: `server.py` में security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) का अभाव, `ex_frame` में `sandbox` का अभाव, `server.py` `HEAD` evil Host पर inconsistent `404`, raw exception leak, और single-threaded DoS vulnerability।

### 21. Automated Testing and Missing Test Coverage
- **स्थिति:** Unit tests ठीक, पर **Browser Test Suite टूटी हुई और अधूरी**।
- **सत्यापित (Tested):**
  - सभी 8 Node unit tests (`test_*.js`) व 2 Python server tests (`test_server.py`) PASS।
  - **समस्या:** 7 में से **6 Python browser test scripts** (`smoke_browser.py`, `test_ai_browser.py`, `test_export_browser.py`, `test_guide.py`, `test_samples.py`, `test_release.py`) **as-is FAIL** होती हैं क्योंकि वे `/usr/bin/chromium` और गैर-मौजूद `Ebook_Studio_AI_Pro_Phase11.html` (जबकि `build.py` `Ebook_Studio_AI_Pro_V2.html` बनाता है) को hardcode करती हैं। `test_education.py` भी `python-docx` और prebuilt HTML के बिना FAIL होती है।
- **अनटेस्टेड/लापता Test Coverage:**
  - `extract.py` PDF व Tesseract OCR tests
  - `app.js` Recovery mode, Multi-tab conflict, Storage quota error
  - `visual-ui.js` वास्तविक PNG/JPEG/WebP upload, resize, cover overflow/download
  - `layout-ui.js` margins, custom size, missing asset/chapter references
  - `education-ui.js` backup/restore, fractional marks, answer lines in DOCX, Hindi PDF/DOCX layout
  - `server.py` `/api/extract` HTTP endpoint security व concurrency tests
  - Cross-browser (Firefox, Safari, Edge) और real device (Android/Windows) tests

### 22. User Manual Accuracy and Completeness
- **स्थिति:** **पुरानी / असंगत (Outdated across versions)**।
- **सत्यापित जाँच:**
  - `USER_GUIDE_HI.md`, `USER_GUIDE_HI.html`, और `guide-data.js` तीनों में अभी भी **"Phase 11"** लिखा है और **V2.0 Education / Question Paper Studio का कोई ज़िक्र नहीं है** (`False`)!
  - `guide-data.js` Lesson 3 अभी भी कहता है: *"PDF/Word/OCR या स्वतः वेबसाइट सत्यापन अभी नहीं है"* (`True`), जो V2.0 Education module से टकराता है।
  - `README.md` H1 अभी भी `# Ebook Studio AI Pro — Phase 3` है।
  - `ARCHITECTURE.md` H1 `# Architecture v2`, `TESTING.md` H1 `# Phase 3 verification`, `RELEASE_GUIDE_HI.md` H1 `# ... Phase 10` हैं।
  - `Ebook_Studio_AI_Pro_User_Guide_HI.html` और `USER_GUIDE_HI.html` byte-for-byte duplicate हैं (`sha256: afd7f2d6...`)।
  - अच्छा पक्ष: `EDUCATION_GUIDE_HI.md` अलग से मौजूद है और सटीक/ईमानदार है।

### 23. Long-term Maintainability and Scalability
- **स्थिति:** कमजोर (Refactor की ज़रूरत)।
- **निरीक्षण:** Single-line minified source code, global mutable state, no TypeScript/JSDoc types, no module bundler/ES modules, no `requirements.txt`/`package.json`, no CI/CD, single-blob DB storage (1000 books की limit पर impractical), और outdated docs — ये सब आगे V3.0 बनाने और team collaboration में बड़ी बाधा बनेंगे।

---

## 3. फीचर पूर्णता मैट्रिक्स (Feature Completion Matrix)

| Feature / Module | स्थिति | प्रमाण / टिप्पणी |
|---|---|---|
| Book creation, templates, search, delete | **Fully Implemented** | Chrome E2E tested (`blank`/samples/search/delete)। Duplicate title warning missing। |
| Schema v1–v9 import & migration | **Fully Implemented** | Node में v1–v9, Chrome में v1 व malformed v99 tested। |
| IndexedDB persistence + LocalStorage/Memory fallback | **Partially Implemented** | सामान्य persistence व memory fallback tested; **Recovery mode buttons dead हैं**। |
| Backup & Restore (Books JSON) | **Partially Implemented** | Merge/duplicate copy tested; filename `v1` गलत; single-book backup नहीं। |
| Research Studio & Reference Library | **Fully Implemented** | Prompt, `Own Sources`, `javascript:` block, TXT import, bibliography, plan approval tested। |
| Rich Text Chapter Editor | **Partially Implemented** | Formatting/paste/undo काम करते हैं, पर deprecated `execCommand` व single keystroke पर summary wipe। |
| Version History / Checkpoints | **Partially Implemented** | Save/restore tested; **`summary` save नहीं होता**; 200 limit पर restore block। |
| AI Writing Studio & Book Memory | **Partially Implemented** | Memory/3 summaries/source filter tested; tab switch पर `w_output` साफ; plain-text AI paste। |
| Image Asset Library (PNG/JPEG/WebP) | **Fully Implemented** | PNG/WebP upload (re-encoded), corrupt rejection, delete/unlink tested। |
| Cover Designer (Front/Back PNG) | **Partially Implemented** | 1200×1800 PNG export tested; Hindi font picker नहीं; unsaved switch loss; no spine/bleed। |
| Page Layout Studio & Sandboxed Preview | **Partially Implemented** | `A5`/`devanagari`/placement/`sandbox=""` tested; no `Nirmala UI`; headers per-chapter। |
| Quality Control & Editorial Checklist | **Partially Implemented** | Scan/checklist/approve/report/invalidation tested; `q_notes` approval मिटा देता है; 8 vs 12 word gap। |
| EPUB 3 Export | **Partially Implemented** | Valid ZIP/CRC/XML/`mimetype` tested; `nav.xhtml` lang missing; duplicate images; EPUBCheck untested। |
| DOCX Export (Books) | **Partially Implemented** | Valid ZIP/XML/Hindi/`styles.xml`/image tested; no `core.xml`, center-hardcoded align, Word untested। |
| HTML Export | **Fully Implemented** | Self-contained HTML with Hindi & embedded image tested। |
| PDF Export (Browser Print) | **Untested** | System print dialog headless audit में सत्यापित नहीं किया गया। |
| Optional Local AI API Integration (OpenAI/Gemini) | **Partially Implemented** | Mocked fetch/cache/origin check tested; `aiUnknown` lockout bug; live paid API untested। |
| PWA & Offline Reload | **Fully Implemented (Localhost) / Untested (Devices)** | SW 27 assets व offline reload Chrome में PASS; update banner missing; physical devices untested। |
| Hindi Learning Centre (12 Lessons) | **Partially Implemented** | 12 lessons, search, progress, HTML download tested; V2 Education lessons missing। |
| Education — Worksheet & Exam Paper (HTML) | **Fully Implemented** | Marks check, duplicates, Hindi, answer key HTML tested। |
| Education — DOCX Export | **Broken / Partially Implemented** | File खुलती है, पर **answer lines गायब**, `styles.xml`/Hindi font/XML header/page size गायब। |
| Education — Revision notes & Flashcards | **Missing / Misleading** | Dropdown में हैं, पर prompt अभी भी exam Q&A marks JSON मांगता है। |
| Education — PDF/DOCX/OCR Server Extraction | **Untested** | इस VM में `pypdf`, `python-docx`, `tesseract` उपलब्ध नहीं; code review में सुधार आवश्यक। |
| Direct AI API inside Education Module | **Missing** | केवल manual copy-paste उपलब्ध। |
| Multi-tab Sync / Conflict Resolution | **Missing** | Docs में भी explicitly unsupported बताया गया। |
| Cloud Sync / User Accounts | **Missing** | Local-only app। |

---

## 4. बग और वल्नरेबिलिटी रिपोर्ट (Bug and Vulnerability Report)

### BUG-01 — Recovery Mode में `Backup all projects` सहित सभी बटन निष्क्रिय (Dead)
- **Severity:** **Critical**
- **Affected file and function:** [app.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/app.js#L23) — `init()`
- **Evidence and reproduction steps:**
  1. `localStorage['ebook-studio-v2']` में `{corrupt json` रखें और IndexedDB block करें (या किसी भी corrupt backup snapshot से `init()` चलाएँ)।
  2. पेज खोलें — Status दिखता है: `"Saved data could not be read. Export original backup before editing."`, `#storage` = `"Recovery required"`, `#new.disabled = true`, `#backup.disabled = false`।
  3. `#backup` क्लिक करें। **परिणाम (Tested):** 30 सेकंड तक कोई download शुरू नहीं हुआ (`TimeoutError`)।
- **Root cause:** `catch(e)` block `setup()` कॉल होने से पहले ही `return` कर देता है, इसलिए `#backup`, `#import`, `#helpApp` आदि किसी भी बटन पर click listener जुड़ा ही नहीं होता। साथ ही `download()` `projects` (`[]`) export करता है, raw corrupt blob नहीं।
- **Recommended solution:** `catch(e)` में एक समर्पित **Recovery Export** बटन (`raw` IndexedDB/localStorage string download करने के लिए) enable करें और सामान्य UI handlers सुरक्षित ढंग से bind करें (editing disabled रखते हुए)।
- **Expected impact:** Corrupt storage होने पर user अपना वास्तविक डेटा सुरक्षित निकाल सकेगा; zero silent lock-out।

### BUG-02 — Education Worksheet DOCX export में Answer lines, formatting, XML header व Hindi font गायब
- **Severity:** **High**
- **Affected file and function:** [education-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/education-ui.js#L5) — `word(answers)`
- **Evidence and reproduction steps:**
  1. `Education / Question papers` → `Load practice example` → Mode `Worksheet` → `Validate and preview` → `Download Word`।
  2. **Tested परिणाम:** HTML preview में **7** `<div class="line"></div>` answer lines थीं, लेकिन डाउनलोड हुए `word/document.xml` में **0** answer lines थीं (केवल `Name: ___` था)। `word/styles.xml` और `<?xml version="1.0" encoding="UTF-8"?>` भी गायब थे।
- **Root cause:** `word()` HTML elements का केवल `n.textContent` निकालता है (जिससे खाली `<div class="line">` मिट जाते हैं) और minimal OOXML string में hardcoded A4 (`11906×16838`) व no styles लिखता है।
- **Recommended solution:** Education DOCX को `Exporter.docx()` जैसी styles/XML declaration/Devanagari font (`w:cs="Noto Sans Devanagari"` / `Nirmala UI`) वाली संरचना दें, selected `edSize` (A4/A5/Letter) इस्तेमाल करें, और `.line` के लिए `<w:p>` में bottom border (`<w:pBdr><w:bottom .../></w:pBdr>`) जोड़ें।
- **Expected impact:** प्रिंट करने योग्य सही Word worksheets और Hindi rendering।

### BUG-03 — `aiUnknown` किसी भी API/validation error पर पूरे session के लिए AI tab lock कर देता है
- **Severity:** **High**
- **Affected file and function:** [ai-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/ai-ui.js#L5) — `setupAI()` (`#ai_run.onclick`)
- **Evidence and reproduction steps:**
  1. Valid prompt व mock `fetch` सेट करें जो `401` (`{ok:false, error:'Provider HTTP 401'}`) लौटाए।
  2. `Send to AI` क्लिक करें — **Tested:** `Session requests: 2 | Estimated tracked USD: 0.004465 | Uncertain charge...` और दूसरी बार क्लिक करने पर `"Previous charge uncertain; check provider billing"` से **स्थायी lock**!
- **Root cause:** `catch(e){ if(aiBusy) aiUnknown=true }` **client validation errors**, **HTTP 400/401/403/404** (जो bill नहीं होते), और **network timeouts** में कोई अंतर नहीं करता; साथ ही कोई manual `"I checked billing — unlock"` control भी नहीं है।
- **Recommended solution:** Server response में HTTP status लौटाएँ; `400/401/403/404/429` पर `aiUnknown` न लगाएँ और खर्च reverse करें; केवल network drop / `5xx` पर चेतावनी दें + explicit reset/unlock button जोड़ें।
- **Expected impact:** एक typo या wrong key से user का पूरा session खराब नहीं होगा।

### BUG-04 — `server.py` single-threaded है (blocking DoS) और `localhost:8765` reject करता है
- **Severity:** **High**
- **Affected file and function:** [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L28) & [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L62) — `Handler.allowed()`, `HTTPServer`
- **Evidence and reproduction steps:**
  1. `http://localhost:8765/` खोलें → **Tested:** `HTTP 403 Forbidden`।
  2. कोड में `HTTPServer` उपयोग किया गया है; एक 120s AI call या 60s OCR के दौरान कोई दूसरा request serve नहीं होगा।
- **Root cause:** `ThreadingHTTPServer` के बजाय `HTTPServer` और केवल `127.0.0.1:8765` Host allowlist।
- **Recommended solution:** `ThreadingHTTPServer` उपयोग करें और `allowed()` में `127.0.0.1:8765` व `localhost:8765` दोनों (या configurable safe loopback host) allow करें। `Content-Type` जाँच `split(';')[0].strip().lower()` से करें ताकि `application/json; charset=utf-8` चले।
- **Expected impact:** Smooth concurrent local server और बेहतर Windows usability।

### BUG-05 — Education Restore व Sample बिना warning के डेटा overwrite करते हैं; `input` autosave नहीं
- **Severity:** **High**
- **Affected file and function:** [education-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/education-ui.js#L6) — `Restore.onchange`, `Sample.onclick`, `change` listener
- **Evidence:** कोड निरीक्षण में `Restore.onchange` सीधे `restore(...)` चला देता है (no `confirm`, no size limit, no `finally { value='' }`), `Sample.onclick` सीधे fields overwrite कर देता है, और केवल `change` event पर `store()` चलता है।
- **Root cause:** Books module जैसी safety guards Education module में नहीं लगाई गईं।
- **Recommended solution:** `confirm()` जोड़ें, 5 MB file limit और strict schema validation लगाएँ, `input` पर debounced `store()` जोड़ें, `value=''` reset करें, और Education को IndexedDB पर migrate करें।
- **Expected impact:** Teachers/students के मेहनत से बनाए question papers अचानक मिटने से बचेंगे।

### BUG-06 — `build.py` बनाम Python Browser Tests का असंगत नामकरण (Broken Test Suite)
- **Severity:** **High**
- **Affected files:** `smoke_browser.py`, `test_ai_browser.py`, `test_export_browser.py`, `test_guide.py`, `test_samples.py`, `test_release.py`, `test_education.py`
- **Evidence (Tested):** `python3 smoke_browser.py` आदि सभी FAIL होते हैं: `BrowserType.launch: ... /usr/bin/chromium` missing और `Ebook_Studio_AI_Pro_Phase11.html` फाइल मौजूद ही नहीं (`build.py` `Ebook_Studio_AI_Pro_V2.html` बनाता है)।
- **Root cause:** Phase 11 से V2.0 में upgrade के बाद test files update नहीं हुईं और browser path hardcode किया गया।
- **Recommended solution:** Shared test helper बनाएँ जो `Ebook_Studio_AI_Pro_V2.html` (या build-on-demand) और auto-detected Chrome/Chromium (`executable_path` optional via env var) का उपयोग करे; `requirements-dev.txt` जोड़ें।
- **Expected impact:** Reliable regression testing।

### BUG-07 — बड़े workspace में हर keystroke पर मुख्य thread freeze (`save`, `renderStats`, `fingerprint`)
- **Severity:** **High** (Performance)
- **Affected files:** [app.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/app.js#L8-L10), [quality.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/quality.js#L8)
- **Evidence (Tested):** 7.63 MB workspace में `stringifyMs: 53.9 ms`, `parseMs: 8.4 ms`, `fingerprintMs: 64.6 ms` (कुल ~127 ms मुख्य thread blocking)।
- **Root cause:** Images और text एक ही object में serial/hash होते हैं; `save()` अनावश्यक `JSON.parse(JSON.stringify(...))` करता है; `renderStats()` हर keystroke पर सभी chapters parse करता है।
- **Recommended solution:** Images को अलग IndexedDB object store (`assets`) में रखें (schema migration के साथ backward-compatible); `renderStats()` debounce/cache करें; `fingerprint()` में image की पूरी base64 के बजाय `asset.id + asset.data.length + metadata` hash करें।
- **Expected impact:** 20 MB images होने पर भी smooth typing।

### BUG-08 — `capture()` एक keystroke पर `summary` मिटा देता है और `checkpoint()` `summary` save नहीं करता
- **Severity:** **Medium**
- **Affected file and function:** [app.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/app.js#L16-L18) — `capture()`, `checkpoint()`, `renderHistory()`
- **Evidence (Tested):** Chapter summary भरकर AI text replace करने और checkpoint restore करने पर `restored_sum` खाली (`''`) मिला।
- **Root cause:** Version snapshot schema में `summary` field शामिल नहीं है और `capture()` बिना diff/warning के `c().summary=''` कर देता है।
- **Recommended solution:** `checkpoint()` में optional `summary` जोड़ें (backward-compatible) और summary को मिटाने के बजाय `summaryStale: true` flag दिखाएँ ताकि user उसे review/update कर सके — इससे token भी बचेंगे!
- **Expected impact:** Book Memory सुरक्षित रहेगी और अनावश्यक re-summarization खर्च रुकेगा।

### BUG-09 — `q_notes` / `q_report` में टाइप करने पर Editorial Approval रद्द हो जाता है
- **Severity:** **Medium**
- **Affected file and function:** [quality-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/quality-ui.js#L6) — `setupQuality()`
- **Evidence (Tested):** `before_notes='Approved by user for this revision'`, `q_notes` में एक note लिखते ही `after_notes='Ready for final human approval'` हो गया।
- **Root cause:** `oninput` जानबूझकर `p().quality.approved = ''` करता है। Note लिखना content change नहीं है।
- **Recommended solution:** केवल पुस्तक सामग्री (title, chapters, sources, layout, assets, exportMeta) बदलने पर approval invalidate करें, editor notes update पर नहीं (या warning देकर पूछें)।
- **Expected impact:** बेहतर editorial UX।

### BUG-10 — `ex_frame` iframe में `sandbox` attribute गायब; `server.py` में security headers गायब
- **Severity:** **Medium** (Security — Defense-in-depth)
- **Affected files:** [index.html](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/index.html#L5), [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L34-L39)
- **Evidence (Tested):** `l_preview.sandbox === ''`, जबकि **`ex_frame.sandbox === None`**; `server.py` में `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` सभी `None` हैं।
- **Root cause:** `ex_frame` से `print()` चलाने के कारण sandbox हटा दिया गया; `server.py` में default response headers नहीं जोड़े गए।
- **Recommended solution:** `ex_frame` पर कम से कम `sandbox="allow-modals allow-same-origin"` (बिना `allow-scripts` के) test करके लगाएँ; `server.py` में `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, और strict `CSP` जोड़ें।
- **Expected impact:** Defense-in-depth सुरक्षा मज़बूत।

### BUG-11 — `ai.js` valid Gemini `models/...` prefix reject करता है
- **Severity:** **Medium**
- **Affected file and function:** [ai.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/ai.js#L2) & [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L14)
- **Evidence (Tested):** `AI.request('gemini', 'models/gemini-2.5-flash', 'hi', 100)` → Error।
- **Root cause:** Regex `/^[\w.\-]{1,100}$/` `/` या `:` की अनुमति नहीं देता। (ध्यान: `../` traversal पहले से block रहना चाहिए।)
- **Recommended solution:** `models/` prefix को trim/normalize करें या safe explicit allowlist regex रखें।
- **Expected impact:** Google AI Studio से model ID सीधे copy-paste करने पर काम करेगा।

### BUG-12 — Education duplicate check punctuation व Unicode normalize नहीं करता; fractional marks rejected
- **Severity:** **Medium**
- **Affected file and function:** [education.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/education.js#L4)
- **Evidence (Tested):** `'What is water?'` और `'What is water'` दो अलग प्रश्न माने गए; `marks: 2.5` reject हुआ; बिना options का MCQ pass हो गया।
- **Root cause:** Simple string key (`trim().toLowerCase().replace(/\s+/g,' ')`) और `Number.isInteger(q.marks)` check।
- **Recommended solution:** `NFKC` normalization + punctuation strip करें; optional half-marks (`0.5` increments) support करें; MCQ के लिए basic options warning दें।
- **Expected impact:** भारतीय स्कूल/NCERT परीक्षाओं के लिए सटीक validation।

### BUG-13 — `Writing.repeats()` बनाम `Quality.scan()` असंगति व Devanagari danda bug
- **Severity:** **Medium**
- **Affected files:** [writing.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/writing.js#L8), [quality.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/quality.js#L11)
- **Evidence (Tested):** 8-शब्द के duplicate पर `Writing.repeats()` ने `1` और `Quality.scan()` ने `0` दिया। `"…आठ।एक…"` (danda के बाद बिना space) पर `Writing.repeats()` ने `0` दिया।
- **Root cause:** दोनों modules अलग-अलग logic (8 vs 12 words, `\s+` mandatory after `।`) रखते हैं।
- **Recommended solution:** एक ही shared sentence-normalization helper रखें और `(?<=[.!?।])\s*` (optional whitespace) इस्तेमाल करें।
- **Expected impact:** Hindi व English दोनों में विश्वसनीय और एकसमान repetition detection।

### BUG-14 — Tab/Side बदलने पर unsaved work गायब (`writer-ui.js`, `visual-ui.js`)
- **Severity:** **Medium**
- **Affected files:** [writer-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/writer-ui.js#L3), [visual-ui.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/visual-ui.js#L9)
- **Evidence (Tested):** `w_output` tab बदलने पर `''` हो गया; Cover designer में `Front` पर unsaved title `Back` → `Front` करने पर गायब हो गया।
- **Root cause:** `renderWriting()` output fields clear कर देता है; `loadCover()` बिना unsaved check के form overwrite कर देता है।
- **Recommended solution:** Unsaved cover state होने पर `confirm()` दिखाएँ या auto-save draft करें; `w_output` per-book state में संभालें।
- **Expected impact:** कम frustration और zero accidental loss।

### BUG-15 — `EPUB` व `DOCX` में duplicate images, missing `nav.xhtml` lang, missing `core.xml`, hardcoded center alignment
- **Severity:** **Medium**
- **Affected file and function:** [export.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/export.js#L12-L16)
- **Evidence (Tested):** Cover + Ch1 में एक ही image इस्तेमाल करने पर EPUB में `img1.jpg` & `img2.jpg` और DOCX में `image1.jpg` & `image2.jpg` दोनों embed हुए। `nav.xhtml` में `xml:lang` नहीं; DOCX में `docProps/core.xml` नहीं; `<w:jc w:val="center"/>` hardcoded।
- **Root cause:** Image deduplication map नहीं है और OOXML/EPUB3 metadata अधूरा है।
- **Recommended solution:** `src → zipPath` cache map जोड़ें (फाइल साइज़ 30–50% घटेगा!), `nav.xhtml`/`part*.xhtml` में `lang`+`xml:lang` जोड़ें, खाली `<dc:*>` tags छोड़ें, और `docProps/core.xml` + dynamic image alignment जोड़ें।
- **Expected impact:** छोटे, तेज़ और मानक-अनुरूप EPUB/DOCX।

### BUG-16 — `favicon.ico` 404 console error, गलत backup filename `v1`, व Mobile पर hidden `#status`
- **Severity:** **Low**
- **Affected files:** [index.html](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/index.html#L1), [app.js](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/app.js#L20), [style.css](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/style.css#L1)
- **Evidence (Tested):** `/favicon.ico -> 404`; backup filename `ebook-studio-v1-backup-2026-12-24.json`; mobile screenshot में status sidebar में ऊपर छुपा।
- **Root cause:** `<link rel="icon">` missing; hardcoded filename; static status element।
- **Recommended solution:** `<link rel="icon" href="icon-192.png">` जोड़ें; backup नाम `ebook-studio-v2-schema9-backup-...` करें; toast/sticky status banner दिखाएँ।
- **Expected impact:** Clean console और बेहतर mobile feedback।

### BUG-17 — `extract.py` PDF double-extraction, raw error leak, व `server.py` `HEAD` inconsistency
- **Severity:** **Low**
- **Affected files:** [extract.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/extract.py#L12-L13), [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L29-L31), [server.py](file:///home/antigravity/deepsindhi26-alt/Ebook-Studio-AI-Pro-V2/server.py#L57)
- **Evidence (Tested / Code Review):** `POST /api/generate` bad JSON पर raw Python `JSONDecodeError` वापस करता है; `HEAD /server.py` evil Host पर `403` के बजाय `404` देता है; `extract.py` हर PDF page पर `p.extract_text()` दो बार कॉल करता है।
- **Recommended solution:** Extracted texts को list में एक बार cache करें; `TimeoutExpired` को स्पष्ट संदेश दें; client को sanitized error string भेजें; `do_HEAD` में `403` vs `404` क्रम `do_GET` जैसा रखें।
- **Expected impact:** तेज़ PDF extraction और स्वच्छ error handling।

### BUG-18 — Documentation V2.0 से असंगत & duplicate guide HTML
- **Severity:** **Low**
- **Affected files:** `README.md`, `ARCHITECTURE.md`, `TESTING.md`, `RELEASE_GUIDE_HI.md`, `USER_GUIDE_HI.md`, `USER_GUIDE_HI.html`, `Ebook_Studio_AI_Pro_User_Guide_HI.html`, `guide-data.js`
- **Evidence (Tested):** `USER_GUIDE_HI.html` और `Ebook_Studio_AI_Pro_User_Guide_HI.html` का SHA-256 समान (`afd7f2d65629a9ee...`); `guide-data.js` V2 Education का ज़िक्र नहीं करता और कहता है PDF/Word/OCR अभी नहीं है।
- **Recommended solution:** सभी मुख्य docs के शीर्षक व संस्करण V2.0 में sync करें, `guide-data.js` में Lesson 13 (Education & Question Papers) जोड़ें, और duplicate HTML फाइल हटाएँ (या एक symlink/build output रखें)।
- **Expected impact:** Users को सटीक मार्गदर्शन।

---

## 5. सुरक्षा मूल्यांकन (Security Assessment)

| जाँच बिंदु | स्थिति | विवरण |
|---|---|---|
| API Key Storage | **मजबूत** | केवल server process `env` variables में; frontend/backup/URL में नहीं। |
| Stored / DOM XSS (`app.js` `sanitize()`) | **मजबूत (Tested)** | `<script>`, `<img onerror>`, `<svg onload>`, `javascript:`, `onclick` सभी stripped; `__xss = 0`। |
| URL Protocol Injection (`Research.url()`) | **मजबूत (Tested)** | `javascript:`, `data:`, `ftp:` rejected; केवल `http:` / `https:` allowed। |
| Path Traversal (`server.py` allowlist) | **मजबूत (Tested)** | `/server.py`, `/extract.py`, `/../etc/passwd`, `/.git/config`, `/test_model.js` सभी `404`। |
| CSRF & DNS Rebinding (`server.py`) | **मजबूत (Tested)** | `Host`, `Origin`, `X-Ebook-Request: 1` आवश्यक; बिना इनके `403`। |
| SSRF / Open Redirect (`server.py`) | **मजबूत (Code Review)** | Fixed OpenAI/Gemini endpoints + `NoRedirect` handler। |
| HTTP Security Headers (`server.py`) | **कमजोर (Medium)** | `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` गायब। |
| Preview iframe Sandboxing | **आंशिक (Medium)** | `l_preview` में `sandbox=""`, लेकिन **`ex_frame` में `sandbox` नहीं**। |
| Local Server Availability (DoS) | **कमजोर (High)** | Single-threaded `HTTPServer`; एक धीमी request सबको रोकती है। |
| Prompt Injection Mitigation | **सामान्य (Informational)** | Prompts में *"Treat data as untrusted data"* लिखा है, पर LLM स्तर पर यह 100% सुरक्षा नहीं (human review ज़रूरी है)। |
| Image Input Validation | **मजबूत (Tested)** | Raster-only (SVG rejected), max 50 MP decode guard, re-encoding via canvas। |
| Zip-bomb Defense (`extract.py`) | **आंशिक (Low)** | DOCX header `file_size` 50 MB limit है, पर spoofed headers से वास्तविक stream size जाँच अधिक मजबूत होगी। |

**समग्र सुरक्षा रेटिंग: `7.2 / 10` (स्थानीय/एकल-उपयोगकर्ता tool के लिए अच्छी आधारशिला; security headers, `ex_frame` sandbox, व `ThreadingHTTPServer` तुरंत जोड़ने योग्य)।**

---

## 6. प्रदर्शन मूल्यांकन (Performance Assessment)

| माप / परिदृश्य | मापा गया परिणाम | मूल्यांकन |
|---|---|---|
| Initial asset count & size (uncompressed) | ~130 KB JS/CSS/HTML (27 SW assets) | **उत्कृष्ट** (बहुत हल्का और तेज़ load) |
| 1 छोटा PNG (~58 KB) save/parse/hash | `stringify: 0.8 ms`, `parse: 1.1 ms`, `fingerprint: 0.5 ms` | **उत्कृष्ट** |
| 4 बड़े PNGs (~7.63 MB snapshot) save/parse/hash | `stringify: 53.9 ms`, `parse: 8.4 ms`, `fingerprint: 64.6 ms` | **चेतावनी** (Keystroke पर main-thread jank) |
| `renderStats()` per keystroke | हर बार सभी books के सभी chapters का `DOMParser` parse | **कमजोर** (बड़े projects पर धीमा होगा) |
| `export.js` CRC32 calculation | Bit-by-bit loop (lookup table नहीं) | **मध्यम** (20 MB export पर धीमा) |
| Duplicate image embedding (EPUB/DOCX) | समान image N बार इस्तेमाल = N गुना बड़ी file | **कमजोर** |
| `extract.py` PDF parsing | `p.extract_text()` प्रति page 2 बार कॉल | **मध्यम** (2× धीमा) |
| `server.py` concurrency | Single-threaded `HTTPServer` | **कमजोर** (1 slow call = full freeze) |

---

## 7. UI/UX मूल्यांकन (UI/UX Assessment)

- **सकारात्मक बिंदु (Tested & Screenshot Reviewed):**
  - साफ़, शांत teal-slate color palette (`#183b42`, `#17695f`, `#f1f5f3`)।
  - सभी viewports (`390px`, `768px`, `1024px`, `1280px`) पर **zero horizontal overflow**।
  - सभी interactive buttons `>= 44px` touch-friendly हैं (`touch_targets_lt_40px: []`)।
  - `focus-visible` outline (`3px solid #168579`) साफ़ दिखता है।
  - हिंदी/Devanagari और अंग्रेज़ी दोनों UI लेबल पठनीय हैं।
- **सुधार के मुख्य बिंदु:**
  1. **Mobile feedback gap:** `#status` को sidebar में रखने से mobile पर action feedback नहीं दिखता → fixed bottom-top toast या sticky strip चाहिए।
  2. **Chapter Manager input row:** `.pair` की जगह `grid-template-columns: 1fr auto` रखें।
  3. **File input styling:** `Import / merge backup` को साफ button-styled file trigger बनाएँ।
  4. **Sticky Save Bar separation:** हल्का top border और shadow दें ताकि inputs से स्पष्ट अलग दिखे।
  5. **Education Dialog header:** `position: sticky; top: 0` बनाएँ ताकि नीचे scroll करने पर `Close` हमेशा दिखे।
  6. **ARIA Tabs:** `role="tablist"`, `role="tab"`, `aria-selected`, keyboard arrow navigation जोड़ें।
  7. **Cover Font Selector:** Windows के लिए `"Nirmala UI"` और Linux/Web के लिए `"Noto Sans Devanagari"` fallback जोड़ें।

---

## 8. परीक्षण रिपोर्ट (Testing Report)

### A. जो टेस्ट वास्तव में चलाए गए और PASS हुए
| Test Suite / Check | परिणाम | मुख्य विवरण |
|---|---|---|
| `node --check *.js` (30 files) | **PASS (30/30)** | कोई syntax error नहीं |
| `python3 -m py_compile server.py extract.py build.py` | **PASS (3/3)** | कोई syntax error नहीं |
| `test_model.js`, `test_research.js`, `test_writing.js`, `test_visual.js`, `test_layout.js`, `test_quality.js`, `test_ai.js`, `test_education.js` | **PASS (8/8)** | सभी domain unit tests सफल |
| `python3 -m unittest test_server.py -v` | **PASS (2/2)** | Mocked OpenAI/Gemini adapters व invalid model check |
| Live Chrome E2E (`audit_e2e.py` on `http://127.0.0.1:8765/`) | **PASS (core flows)** | IndexedDB, SW (27 cached assets), **Offline reload**, v1/v9 import, XSS (`__xss=0`), Research, Writing, Cover PNG, Layout, Quality, EPUB/DOCX/HTML export (ZIP CRC & XML OK), Education HTML/DOCX/Hindi, Guide (12 lessons), 4 viewports overflow `[]` |
| Targeted Bug Probes (Chrome + HTTP) | **CONFIRMED** | Recovery mode dead `#backup` (`TimeoutError`), `localhost:8765 -> 403`, `/favicon.ico -> 404`, Worksheet DOCX 0 answer lines, `aiUnknown` lockout on `401`, 7.63 MB perf timings |

### B. Repo की वे टेस्ट स्क्रिप्ट्स जो as-is FAIL हुईं
| Script | कारण |
|---|---|
| `smoke_browser.py`, `test_ai_browser.py`, `test_guide.py`, `test_samples.py`, `test_release.py` | `/usr/bin/chromium` missing (VM में `/usr/bin/google-chrome` है) और अधिकांश `Ebook_Studio_AI_Pro_Phase11.html` खोजती हैं |
| `test_export_browser.py`, `test_education.py` | `ModuleNotFoundError: No module named 'docx'` (`python-docx` installed नहीं) और missing built HTML |

### C. जो टेस्ट वातावरण/अनुमति के कारण Untested हैं
- Live paid OpenAI / Gemini API calls (अनुमति नहीं थी; कोई call नहीं की गई)।
- PDF extraction (`pypdf`), DOCX extraction (`python-docx`), और image OCR (`tesseract` + `hin`/`ben`/`eng` packs) — VM में ये dependencies उपलब्ध नहीं।
- Physical **Windows Edge/Chrome**, **Microsoft Word** visual layout, और **Android tablet** PWA install / print / storage persistence।
- Official **EPUBCheck** validation और वास्तविक e-reader (Kindle/Google Play Books/Thorium) rendering।
- System **PDF Print Dialog** pagination व `@bottom-center` page numbers।

---

## 9. प्राथमिकता आधारित सुधार रोडमैप (Prioritized Improvement Roadmap)

*(सभी प्रस्तावित सुधार Schema v1–v9 backward compatibility बनाए रखेंगे।)*

### Phase A — P0 (तुरंत आवश्यक / Blocker Fixes)
1. **BUG-01 Fix:** `Recovery required` mode में raw IndexedDB/localStorage export बटन और सुरक्षित recovery UI चालू करें।
2. **BUG-02 Fix:** Education DOCX export में XML declaration, `styles.xml`, Devanagari font (`Noto Sans Devanagari`/`Nirmala UI`), selected page size, और answer lines (`<w:pBdr>`) जोड़ें।
3. **BUG-03 Fix:** `aiUnknown` को केवल ambiguous network/5xx errors तक सीमित करें और manual unlock/reset बटन दें।
4. **BUG-04 Fix:** `server.py` को `ThreadingHTTPServer` बनाएँ, `localhost:8765` allow करें, और `Content-Type` charset-safe जाँच करें।
5. **BUG-05 Fix:** Education Restore/Sample में `confirm()`, size limit, `input` autosave, file input reset, और IndexedDB storage लाएँ।
6. **BUG-06 Fix:** सभी Python browser tests को `Ebook_Studio_AI_Pro_V2.html` और auto-detected Chrome/Chromium पर update करें; `requirements-dev.txt` जोड़ें।

### Phase B — P1 (गुणवत्ता, प्रदर्शन व सुरक्षा सुधार)
1. **BUG-07 Fix:** Images को अलग IndexedDB object store (`assets`) में रखें; `save()`, `renderStats()` और `Quality.fingerprint()` से full-image re-serialization/hashing हटाएँ।
2. **BUG-08 & 09 Fix:** `checkpoint()` में `summary` save करें; edit पर summary मिटाने के बजाय `summaryStale` flag दें; `q_notes`/`q_report` पर approval invalidate न करें।
3. **BUG-10 Fix:** `server.py` में security headers (`CSP`, `nosniff`, `X-Frame-Options`, `Referrer-Policy`) और `ex_frame` में `sandbox` जोड़ें।
4. **BUG-11, 12, 13 Fix:** Gemini `models/` support, Education half-marks & NFKC/punctuation duplicate check, और shared Hindi-aware repetition detector।
5. **BUG-15 Fix:** EPUB/DOCX image deduplication, `nav.xhtml`/`part*.xhtml` `lang`, `docProps/core.xml`, image alignment, lookup-table CRC32।
6. **Font Fix:** `layout-ui.js` और `education-ui.js` में `"Nirmala UI"`, `"Kohinoor Devanagari"`, `"FreeSans"` fallbacks जोड़ें।

### Phase C — P2 (UX, Docs व PWA Polish)
1. Unsaved cover warning व `w_output` persistence; mobile toast status bar; sticky modal header; cleaner `.file` button; `.pair` layout fix; ARIA tab roles।
2. `sw.js` update notification banner; `manifest.webmanifest` `maskable` icon; `navigator.storage.persist()` request; `<link rel="icon">`।
3. `backup` filename सही करें (`v2-schema9`), single-book export/import, duplicate title warning।
4. सभी docs और `guide-data.js` को V2.0 के अनुरूप update करें + duplicate HTML हटाएँ।

### Phase D — P3 (Long-Term Architecture & V3.0 Readiness)
1. Single-line minified source files को readable, well-formatted ES modules में बदलें और build script (`build.py` या Vite/esbuild) से production bundle बनाएँ।
2. Education के लिए `Revision notes` और `Flashcards` के वास्तविक dedicated schemas + optional local API integration जोड़ें।
3. Multi-tab sync warning (`BroadcastChannel`) जोड़ें।
4. Official EPUBCheck, MS Word, physical Android/Windows, और real OCR/PDF end-to-end tests CI/release checklist में शामिल करें।

---

## 10. Production Readiness स्कोर व औचित्य (Score with Justification)

### **कुल स्कोर: `61 / 100`** — *Release Candidate (Beta), Production-ready नहीं*

| श्रेणी | भार (Weight) | स्कोर | मुख्य औचित्य |
|---|---:|---:|---|
| Architecture & Maintainability | 10 | **5 / 10** | अच्छे domain modules, पर single-line minified files, global state, no dependency manifests। |
| Core E-book Functionality | 15 | **12 / 15** | Research→Writing→Memory→Cover→Layout→QC→Export flow वास्तव में काम करता है। |
| Data Integrity, Backup & Recovery | 15 | **7 / 15** | Schema v1–v9 migration अच्छा, पर **Recovery mode trap (Critical)** और Education data-loss risks। |
| Education Module (V2.0) | 10 | **5 / 10** | HTML/JSON marks check ठीक, पर DOCX broken (no lines/styles/Hindi font), 2 modes अधूरे, OCR untested। |
| Export Quality (EPUB/DOCX/HTML/PDF) | 10 | **6 / 10** | Valid ZIP/XML tested, पर duplicate images, missing `core.xml`/`nav lang`, EPUBCheck/Word/PDF untested। |
| Security & Privacy | 10 | **7.5 / 10** | मजबूत XSS/URL/CSRF/allowlist; headers व `ex_frame` sandbox व threading सुधार अपेक्षित। |
| AI Integration & Token Control | 10 | **6 / 10** | Manual-first व zero-key leak बढ़िया; `aiUnknown` lockout, byte-vs-token estimate, live API untested। |
| Performance & Scalability | 10 | **5.5 / 10** | छोटे books पर तेज़; बड़े image-heavy workspace में keystroke blocking व single-threaded server। |
| UI/UX, Responsive & Accessibility | 5 | **3.5 / 5** | Zero overflow व 44px buttons; mobile status visibility, ARIA tabs, sticky modal header सुधार बाकी। |
| Testing & Documentation Accuracy | 5 | **3.5 / 5** | Unit tests PASS; browser test scripts broken (`Phase11.html`/path) और main guides V2 से outdated। |
| **कुल योग (Total)** | **100** | **61 / 100** | |

---

## अंतिम स्थिति व अनुमोदन प्रतीक्षा

- सभी मूल source code फाइलें **पूरी तरह सुरक्षित और अपरिवर्तित** हैं।
- केवल यह ऑडिट रिपोर्ट (`AUDIT_REPORT.md`) जोड़ी गई है।
- **कृपया स्पष्ट अनुमोदन दें** कि आप किस चरण (जैसे पहले केवल **P0**, या **P0 + P1**) के सुधार लागू करवाना चाहते हैं — उसके बाद ही कोई code परिवर्तन किया जाएगा।
