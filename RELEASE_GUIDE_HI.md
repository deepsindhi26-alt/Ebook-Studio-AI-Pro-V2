# Ebook Studio AI Pro — 1.0 Release Candidate (Phase 10)

## कौन सी फाइल इस्तेमाल करें?
- HTML: Chrome/Edge में खोलें। इंटरनेट के बिना एडिटिंग/स्थानीय एक्सपोर्ट; AI के लिए बाहरी सेवा। Android पर स्थानीय HTML खोलना ब्राउजर पर निर्भर है।
- Windows: Developer ZIP को Extract All करें। Python 3 इंस्टॉल हो तो START_WINDOWS.bat चलाएं। स्थानीय सर्वर की विंडो खुली रखें। Chrome/Edge में http://127.0.0.1:8765/ खोलें। ब्राउजर मेनू में Install app उपलब्ध हो तो चुनें। Windows shortcut के लिए BAT पर right click → Send to → Desktop (create shortcut)। यह shortcut PWA installation नहीं है।
- Android: PWA ZIP के सभी फाइलों को भरोसेमंद HTTPS static hosting पर रखें। मुफ्त hosting संभव है, पर उसके नियम और सीमा अलग हैं। Chrome में उस HTTPS URL को खोलें और Install app या Add to Home screen चुनें। पहली बार इंटरनेट चाहिए; offline cache सफल होने के बाद ऑफलाइन खोल सकते हैं। यह APK नहीं है। Static PWA में केवल Manual AI चलती है। API key या developer ZIP को public host पर न रखें।

## पहली किताब — अभ्यास
Help & samples → Yoga / Spoken English / Children's story / Research guide → Create sample copy। ये छोटे अभ्यास प्रोजेक्ट हैं, प्रकाशित करने योग्य पूर्ण किताबें नहीं।
1. New book से कोई भी विषय या template चुनें। Book settings में भाषा, पाठक और लक्ष्य भरें।
2. Research studio में custom topic, mode और depth चुनें। Ideas, Market, Deep research और Outline prompts को ChatGPT/Gemini में चलाएं। जवाब और स्रोत दर्ज करें। स्वयं मूल स्रोत जांचें।
3. Chapter plan को review करके approve करें; chapters बनाएं। Chapters & editor में सामग्री लिखें।
4. AI writing studio में style, tone, memory, chapter summary और relevant sources सेट करें। Prompt copy करके AI में चलाएं, जवाब paste करें, समीक्षा के बाद apply करें।
5. Image & cover studio में prompt बनाएं, बाहरी AI से चित्र प्राप्त करें, import करें, उपयोग अधिकार लिखें। Cover designer से PNG बनाएं।
6. Page layout में page size, font, margins, title page, TOC और image placement सेट करें। Preview जांचें।
7. Quality control में local checks चलाएं, AI review prompts से समीक्षा करें। तथ्य और अधिकार स्वयं जांचें। Checklist पूरी करके approve करें।
8. Export & publish में metadata भरें। PDF के लिए Print / Save as PDF, बाकी EPUB/DOCX/HTML डाउनलोड करें। वास्तविक फाइल खोलकर जांचें।
9. Backup all projects से JSON डाउनलोड करें। अलग डिवाइस या नए URL पर Import / merge backup करें। Duplicate IDs नई copies बनाते हैं।

## API (वैकल्पिक)
Windows पर developer ZIP और Python local server उपयोग करें। OPENAI_API_KEY या GEMINI_API_KEY environment variable सुरक्षित रूप से सेट करें (key को chat, source, backup या public hosting में न रखें)। Server उसी environment से शुरू करें। AI integration में provider, exact model ID, current token rates, session budget और max output दर्ज करें। Prompt review करके Send to AI दबाएं। खर्च अनुमान है, hard billing cap नहीं। कोई live API call release testing में नहीं किया गया।

## डेटा सुरक्षा / troubleshooting
- एक ही browser origin पर एक समय में एक editing tab रखें; अलग tabs के simultaneous edits sync नहीं होते।
- नया URL, नया ब्राउजर या अलग HTML path में डेटा स्वतः नहीं आएगा। पुराने संस्करण से JSON backup लेकर import करें।
- Save failed या Memory only दिखे तो बंद करने से पहले backup लें। Browser data साफ करने पर local projects मिट सकते हैं।
- Install विकल्प न दिखे तो HTTPS/localhost, manifest और browser support जांचें। Android पर LAN का साधारण HTTP पर्याप्त नहीं है।
- API error पर key/model/billing जांचें। अनिश्चित charge पर दोबारा कॉल करने से पहले provider usage देखें।
- PDF में page breaks और Hindi fonts जाँचें। EPUB में reader compatibility और DOCX में Word layout जाँचें। Print-ready PDF/X, spine/bleed और official EPUBCheck certification शामिल नहीं हैं।

## भविष्य में बदलाव
Developer ZIP को Google Antigravity या अन्य code editor में खोलें। AGENTS.md, ARCHITECTURE.md, TESTING.md पढ़ें। Data schema 9 जानबूझकर बरकरार है। JS बदलाव के बाद node --check और test_*.js चलाएं, फिर python build.py। API server को public network पर expose न करें।


## Phase 11 update
Searchable Hindi Learning Centre: guide-data.js contains 12 lessons; guide-ui.js handles navigation, module links, local learning progress and printable HTML guide. Book data schema unchanged. Open Help & samples → विस्तृत स्टेप-बाय-स्टेप गाइड. See USER_GUIDE_HI.md / HTML. JavaScript syntax and seven model suites passed; test_guide.py passed Chromium 390px workflow including download. Actual Android/PWA installation, persistent storage and paid API tests remain pending; no screenshot tutorial yet.

## V2.1 update (`development/v2.1`)
- Learning Centre अब **13 पाठों** का है (Lesson 13: शिक्षा और प्रश्नपत्र स्टूडियो)।
- Backup filename: `ebook-studio-v2-schema9-backup-YYYY-MM-DD.json` (Education: `education-backup-YYYY-MM-DD.json`).
- Recovery Mode में `Export raw corrupted data` से मूल डेटा सुरक्षित किया जा सकता है।
- `server.py` अब `ThreadingHTTPServer`, `127.0.0.1:8765` / `localhost:8765`, और security headers (CSP) के साथ चलता है।
- विवरण के लिए `CHANGELOG_V2.1.md`, `DEVELOPMENT_PROGRESS.md`, और `USER_GUIDE_HI.md` देखें।

