# Ebook Studio AI Pro — Version 2.1 (development/v2.1)

## इस्तेमाल करने का तरीका
HTML edition को Chrome/Edge में खोलें। Android पर HTML खोलना ब्राउज़र और फाइल मैनेजर पर निर्भर है। यदि न खुले तो ZIP का PWA संस्करण HTTPS पर उपलब्ध कराएँ। कंप्यूटर पर ZIP extract करके इस directory में `python -m http.server 8000` चलाएँ और `http://localhost:8000` खोलें। टैबलेट पर installable PWA के लिए trusted HTTPS चाहिए; साधारण LAN HTTP पर्याप्त नहीं है।

1. New book → शीर्षक लिखें (किसी भी विषय का) → Blank या template → Create.
2. Book settings में भाषा, audience, category, objective, research notes व outline भरें। हर लाइन एक chapter है। Add chapters from outline दबाएँ।
3. Chapters & editor में chapter चुनें, लिखें या AI का text paste करें। Bold, italic, heading और lists उपलब्ध हैं। Paste plain text है। Draft, Review या Approved चुनें। Target words दें।
4. Build chapter prompt → Copy prompt → ChatGPT/Gemini में paste करें → उत्तर editor में paste करें। API अभी नहीं जुड़ी है।
5. Save named version से checkpoint बनाएं; Version history में Restore करें। Restore से पहले वर्तमान draft का checkpoint बनता है। Auto-save केवल नवीनतम draft रखता है।
6. Backup all projects से JSON सुरक्षित करें। दूसरे डिवाइस पर Import / merge backup करें। Duplicate project IDs नए copies बनाते हैं। Phase 1 से पहले JSON export करें और Phase 2 में import करें।

उदाहरण: 'योग और प्राणायाम' शीर्षक, Hindi, Practical guide template; पाठक Beginners; अध्याय 'श्वास की मूल बातें'; 800 शब्द लक्ष्य। स्वास्थ्य संबंधी दावों की विशेषज्ञ समीक्षा करें।

डेटा browser profile और origin में रहता है; browser data साफ होने, private mode, storage limits, device change से डेटा खो सकता है। नियमित JSON backup रखें। एक ही origin पर एक tab में काम करें; simultaneous edits supported नहीं हैं। HTML और hosted edition के बीच auto sync नहीं है।

## Developer
No external runtime dependencies. `node test_model.js`, `node --check app.js`, `python build.py` (single HTML output parent directory में)। PWA manifest और service worker bundled हैं। Final PDF/EPUB/DOCX, online research, API and cloud sync are future phases.

## Phase 3 — Research Studio
नई किताब बनाकर Research studio टैब खोलें। किसी भी विषय को Custom topic में लिखें, जैसे “योग और प्राणायाम से तनाव प्रबंधन”। भाषा और पाठक Book settings में सेट करें। Hybrid / Deep चुनें, फिर Ideas & titles, Market & gaps, Deep research या Outline बटन से अलग-अलग प्रॉम्प्ट बनाएं। Copy prompt दबाकर ChatGPT/Gemini में पेस्ट करें। शोध के परिणाम वापस संबंधित बॉक्स में पेस्ट करें। यह ऐप स्वयं इंटरनेट नहीं खोजता।

Reference library में शीर्षक, लेखक, URL और अपने नोट्स जोड़ें। TXT/MD फाइल आयात करके Add reference दबाएं। PDF/DOCX से अधिकृत अंश अभी मैन्युअली पेस्ट करें। Open source से मूल वेबसाइट खोलकर तथ्य जांचें; फिर Verified by user चुनें। Generate bibliography से संदर्भ सूची बनाएं।

Chapter research plan में हर चैप्टर का शीर्षक, उपविषय और शब्द लक्ष्य जोड़ें। उदाहरण: परिचय / तनाव की परिभाषा / 1000 शब्द। Edit और तीर बटन से बदलें। Approve plan, फिर Create chapters from approved plan दबाएं। मौजूदा चैप्टर हटाए या ओवरराइट नहीं किए जाते।

Phase 2 में Backup all projects से JSON लें और Phase 3 में Import / merge backup करें। संस्करण 3 के बैकअप पुराने ऐप में वापस नहीं खुलेंगे। नियमित बैकअप रखें। HTML संस्करण ऑफलाइन खुलेगा; ब्राउजर की स्थानीय स्टोरेज नीति लागू होती है। PWA इंस्टॉलेशन के लिए HTTPS/localhost चाहिए।

## Phase 4 — AI Writing Studio
1. Phase 3 में Backup all projects से JSON सुरक्षित करें। Phase 4 HTML खोलकर Import / merge backup करें, यदि प्रोजेक्ट पहले से नहीं दिख रहा। डुप्लिकेट इंपोर्ट से अलग कॉपी बनेगी।
2. किताब चुनें, Chapters में अध्याय बनाएं, फिर AI writing studio खोलें। Author voice, Tone, Writing rules, Facts, Characters, Glossary और Whole-book notes भरें। उदाहरण: सरल हिंदी, छोटे पैराग्राफ, बिना अप्रमाणित चिकित्सा दावे।
3. अध्याय और task चुनें; संबंधित references टिक करें। Generate smart prompt से प्रॉम्प्ट बनाकर ChatGPT/Gemini में पेस्ट करें। API की जरूरत नहीं।
4. जवाब की समीक्षा कर Import reviewed AI response में पेस्ट करें। Replace, Append या Save as chapter summary चुनें और पुष्टि करें। Replace/Append पहले पुराने कंटेंट का checkpoint बनाते हैं, फिर status Review करते हैं। Markdown इस चरण में plain text के रूप में आएगा; editor में format करें।
5. Summarize task से अध्याय सार बनवाकर Save as chapter summary चुनें। अगले अध्याय के प्रॉम्प्ट में पिछले अधिकतम तीन अध्यायों के सार तथा Book Memory शामिल होते हैं। सार की शुद्धता स्वयं जांचें। अध्याय संपादन पर उसका सार साफ होता है; नया सार तैयार करें।
6. Check exact repeated sentences से आठ या अधिक शब्द वाले हूबहू दोहराए वाक्य खोजें। यह semantic plagiarism या fact check नहीं है। Continuity review AI prompt अलग है।
7. Context limit अक्षरों में है, tokens में नहीं। सीमा पार होने पर पूरा prompt रोक दिया जाता है; स्रोत कम करें या सीमा बढ़ाएं।
8. Final review के बाद Chapters में Approved करें, Save now और Backup all projects करें।

Phase 4 still uses manual AI. No automatic summaries, AI calls, semantic checking or verified research. HTML file storage varies by browser; use backups. PWA requires HTTPS or localhost; no device sync. Avoid simultaneous edits in multiple tabs.

## Phase 5 — Image & Cover Studio
Phase 4 का JSON backup लेकर नए संस्करण में import करें। Image & cover studio खोलें। Visual style guide में शैली, रंग, किरदार और नियम लिखें। PNG/JPEG/WebP चुनें, role और compression चुनें, Import image दबाएं। हर asset की alt text, source और license notes भरें। मूल चित्र अलग रखें; JPEG में transparency सफेद हो जाती है। चित्र अधिकतम 2400 px तक resize होते हैं, 80 assets और 20 MB encoded data प्रति पुस्तक की सीमा है; प्रत्येक encoded image अधिकतम 4 million characters है। बड़े PNG को JPEG में बदलें या बाहर resize करें।

उदाहरण: योग की किताब में श्वास वाले chapter को चुनें, Diagram, 3:2 और विषय 'श्वास प्रक्रिया का सरल चित्र' दर्ज करें। Add visual plan, Generate prompt, Copy AI image prompt दबाएं। बाहरी AI में prompt और जरूरी reference image स्वयं दें। प्राप्त चित्र की शारीरिक शुद्धता जांचकर import करें और plan से link करें। Review status स्वयं बदलें।

Cover designer में Front या Back चुनें। शीर्षक, लेखक, रंग, layout, dimensions और artwork चुनें। Save cover settings & preview दबाएं, फिर Download cover PNG। दूसरे side पर जाने से पहले settings save करें। लंबे text के लिए preview जांचें। हिंदी font rendering डिवाइस के fonts पर निर्भर है। Cover केवल digital front/back है; print bleed, spine, PDF/EPUB layout और chapter image placement अभी नहीं हैं। AI generation manual है; कोई API call नहीं।

सभी asset data JSON backup में शामिल हैं। Import की 50 MiB सीमा पूरे backup पर लागू है; बहुत बड़े workspace के लिए अलग-अलग project backups की जरूरत हो सकती है (यह सुविधा अभी नहीं है)। IndexedDB recommended; localStorage quota कम हो सकता है। Save status जांचें।

## Phase 6 — Page Layout Studio
पहले पुराने संस्करण से JSON बैकअप लें। Phase 6 खोलें, जरूरत होने पर Import / Merge Backup करें। पुस्तक चुनें और Page layout टैब खोलें। A4, A5, 6×9 या Custom आकार, फॉन्ट, मार्जिन, थीम, लाइन स्पेसिंग चुनें। Author, Subtitle, Copyright, Dedication और Preface भरें। Chapter और Image चुनकर चित्र को चैप्टर के पहले या बाद में जोड़ें; चौड़ाई, alignment और caption तय करें। Save layout & refresh preview दबाएँ। Download preview HTML से एक स्वतंत्र HTML पुस्तक मिलेगी, जिसे ब्राउजर में खोलकर Print / Save as PDF आजमा सकते हैं। यह Phase 8 का पूर्ण निर्यात इंजन नहीं है। Preview लगातार बहने वाला है, वास्तविक पृष्ठ विभाजन प्रिंट में होगा। TOC लिंक आधारित है, पृष्ठ संख्या ब्राउजर के CSS margin box सपोर्ट पर निर्भर है। Header/footer प्रति चैप्टर हैं। फॉन्ट डिवाइस पर उपलब्ध होना चाहिए। Front artwork विकल्प केवल आयातित artwork दिखाता है; composed PNG कवर को पहले asset के रूप में आयात करें। इमेज placement चैप्टर की शुरुआत/अंत में है, inline drag/drop नहीं। पुराने फेज के फीचर यथावत हैं।

## Phase 7 — Quality Control (latest)
Open a book, then Quality control. Run local checks; resolve blockers in the chapter editor or layout studio. Select chapters and relevant non-rejected sources, choose a review task and character budget, and copy the generated prompt to ChatGPT/Gemini. Paste reviewed results in AI review results. Document any non-applicable checklist item in Editor notes. Check each item only after manual review, then approve the revision and download the TXT editorial report. Approval and all checklist marks expire after book-content changes. The percentage is checklist completion, not a quality or accuracy score. Local checks flag empty/unapproved chapters, short drafts, repeated long sentences, missing source reviews, image metadata and broken placements. No automatic fact verification, plagiarism certification or semantic grammar checking. Back up Phase 6 as JSON before updating; schema 1–7 accepted. In-memory fallback requires backup before closing. Android and actual installed PWA not tested. Run `python build.py` to produce standalone HTML in parent directory.

## Phase 8 — Export & publishing
1. पुराने संस्करण का JSON backup लें। Phase 8 में import करें।
2. Page layout में author, cover artwork, page size और images सेट करें। Quality control में समीक्षा करें।
3. Export & publish में description, keywords, publisher, identifier और वैकल्पिक language code भरें। Back cover के लिए Image Studio में चुनी हुई artwork जरूरी है।
4. Refresh final preview दबाएं। Preflight flags देखें; draft export के लिए पुष्टि आवश्यक है।
5. EPUB, DOCX, HTML सीधे डाउनलोड होते हैं। PDF के लिए Print / Save PDF दबाएं और सिस्टम print dialog में Save as PDF चुनें। विकल्प न चले तो HTML डाउनलोड करके browser में print करें।
6. EPUB reflowable है: page size और fixed pagination लागू नहीं होते। DOCX में basic headings, paragraphs, bold/italic/underline, simple lists/tables और PNG/JPEG images हैं; Word में final layout जांचें। EPUB/DOCX में WebP उपयोग करने से पहले PNG/JPEG में बदलें।
7. Metadata prompt बाहरी AI में इस्तेमाल करें। कोई live publishing या KDP approval नहीं होता। EPUBCheck और वास्तविक e-reader/Word परीक्षण अलग से करें।
8. Export metadata बदलने पर editorial approval दोबारा करना होगा। Phase 7 approval भी upgrade में invalid हो सकता है।

PDF browser और installed fonts पर निर्भर है; embedded fonts, PDF/X, bleed, spine, exact print pagination और automatic page-number TOC का दावा नहीं है। HTML edition offline file generation करती है। PWA के लिए HTTPS/localhost आवश्यक है।

## Phase 9 — AI Integration (Hindi)
HTML फाइल में Manual mode पहले जैसा चलता है। API के लिए ZIP extract करें, Python 3 स्थापित करें और उसी folder में PowerShell खोलें। नीचे के आदेश में अपनी key डालने के बजाय सुरक्षित prompt में दें:

```powershell
$env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'OpenAI key' -AsSecureString)).Password
$env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Gemini key' -AsSecureString)).Password
python server.py
```
केवल जिस provider का उपयोग करना है उसकी key दें। Chrome में http://127.0.0.1:8765/ खोलें। पुराने HTML से JSON backup import करें। AI integration tab में Hybrid या API चुनें, अपने account में उपलब्ध exact model ID और वर्तमान input/output USD per million tokens दर्ज करें। Research/Writing studio में prompt बनाकर AI integration में Load existing prompt करें, estimate देखें और Send पर पुष्टि करें। Result की समीक्षा करें और Copy या Review in Writing Studio चुनें। Summary task के लिए Writing Studio में Save as chapter summary चुनें। पुराने chapter पर लागू करने से पहले checkpoint बनता है।

API keys server process environment में ही रहती हैं। PowerShell बंद करने के बाद process समाप्त करें। Local server केवल उसी कंप्यूटर पर चलता है; इसे LAN या public internet पर expose न करें। Android पर HTML का manual workflow पहले जैसा है; automatic API के लिए Android-compatible सुरक्षित backend अभी नहीं दिया गया। API requests provider को पाठ भेजते हैं। Session budget अनुमान है, hard billing cap नहीं; restart पर usage और cache reset होते हैं। Provider billing controls अलग से सेट करें। Error पर automatic retry नहीं; billing जांचकर ही फिर भेजें। Model IDs और rates user-configured हैं; automatic model routing, external custom provider, search grounding, image generation और automatic summary scheduling अभी नहीं हैं।

## Phase 10
Read RELEASE_GUIDE_HI.md for current Windows/Android installation and Hindi instructions. This is a release candidate; see TESTING.md for unresolved device checks.


## Phase 11 update
Searchable Hindi Learning Centre: guide-data.js contains 12 lessons; guide-ui.js handles navigation, module links, local learning progress and printable HTML guide. Book data schema unchanged. Open Help & samples → विस्तृत स्टेप-बाय-स्टेप गाइड. See USER_GUIDE_HI.md / HTML. JavaScript syntax and seven model suites passed; test_guide.py passed Chromium 390px workflow including download. Actual Android/PWA installation, persistent storage and paid API tests remain pending; no screenshot tutorial yet.

## Version 2.0 RC
Open Education / Question papers from header. Read EDUCATION_GUIDE_HI.md. Education workspace is separate from books and uses a separate backup. Manual AI JSON workflow, exact marks and duplicate checks, printable HTML, basic DOCX, browser PDF printing. Optional local PDF/DOCX/OCR extraction requires additional dependencies. Existing guide remains available. See TESTING.md for pending tests.

## Version 2.1 (`development/v2.1` — Phases 16–22)
- **Phase 16 (Data Protection):** Recovery Mode raw corrupted data export (`ebook-studio-raw-recovery-*.json`), `#dupDialog` duplicate prevention for books/samples, `DELETE` confirmation, Education overwrite/autosave protection, dated backup filenames (`ebook-studio-v2-schema9-backup-*.json`).
- **Phase 17 (Education Studio):** Upgraded Worksheet DOCX (`styles.xml`, Devanagari font, A4/A5/Letter twips, answer lines), `0.5` half-marks exact math, NFKC/punctuation duplicate detection, `Education.audit()` warnings, dedicated `Revision notes` & `Flashcards` modes, meaningful filenames.
- **Phase 18 (Performance & DB):** IndexedDB v2 separate `assets` store (`book.id:asset.id`), cached `renderStats()` (`wcCache`), fast `Quality.fingerprint()`, IEEE CRC32 lookup table in `export.js`.
- **Phase 19 (AI & Security):** Non-billed `4xx` errors no longer lock session (`#ai_unlock` manual unlock for uncertain `5xx`/network errors), `ThreadingHTTPServer`, `localhost:8765` + charset-safe `Content-Type`, CSP/security headers, `#ex_frame` sandbox, Gemini `models/` prefix support, single-pass PDF extraction.
- **Phase 20 (Publishing & Export):** EPUB/DOCX image deduplication, `nav`/`part` `lang`, `docProps/core.xml`, dynamic DOCX image alignment, `HR`/`BLOCKQUOTE`/`TH`, cross-platform Devanagari font fallbacks, checkpoint `summary` preservation, `q_notes` approval fix, 8-word/danda repeat consistency.
- **Phase 21 (UI/UX & PWA):** `<link rel="icon">` (no 404), mobile `#toast`, ARIA `tablist` + Arrow keys, sticky `#edDialog .edhead`, `w_output` & cover dirty guards, `maskable` icons, `navigator.storage.persist()`, SW `updatefound` notice.
- **Phase 22 (Docs & Guide):** Hindi Learning Centre updated to 13 lessons (`guide-data.js`, `USER_GUIDE_HI.md`); core docs synced to V2.1. Schema v1–v9 backups remain backward-compatible. See `CHANGELOG_V2.1.md` and `DEVELOPMENT_PROGRESS.md`.

