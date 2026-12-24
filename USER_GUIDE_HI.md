# Ebook Studio AI Pro — V2.1 विस्तृत हिंदी गाइड

## 1. शुरुआत और इंस्टॉलेशन

1. HTML डाउनलोड करके Chrome/Edge में खोलें। Android पर यदि HTML नहीं खुलता तो HTTPS PWA इस्तेमाल करें।
2. Windows पर Developer ZIP extract करें, Python 3 इंस्टॉल करें और START_WINDOWS.bat चलाएं। 127.0.0.1:8765 पर खोलें।
3. Android पर केवल PWA ZIP की static files HTTPS hosting पर रखें। Chrome के Install app / Add to Home screen विकल्प का इस्तेमाल करें।
4. पहली बार Help & samples में अभ्यास प्रोजेक्ट बनाएं।

**उदाहरण:** Yoga sample चुनें और Create sample copy दबाएं।

**अपेक्षित परिणाम:** Project library में नया sample दिखाई देगा।

**ध्यान दें:** HTML फाइल अपने आप PWA नहीं बनती। अलग browser/URL का डेटा अलग है।

## 2. नई किताब और प्रोजेक्ट लाइब्रेरी

1. + New book दबाएं; title और template चुनें; Create दबाएं।
2. Book settings में Language, Category, Audience और Objective भरें।
3. Outline में हर पंक्ति में एक चैप्टर लिखें; Add chapters from outline दबाएं।
4. Save now दबाएं; Project library में किताब खोजने के लिए Search books इस्तेमाल करें।

**उदाहरण:** Title: रोजमर्रा की अंग्रेजी; Language: Hindi; Audience: Beginners; Outline: अभिवादन
परिचय
अभ्यास

**अपेक्षित परिणाम:** तीन चैप्टर वाला प्रोजेक्ट।

**ध्यान दें:** Delete book से पहले JSON backup लें।

## 3. रिसर्च और स्रोत

1. Custom topic, Research mode और Depth चुनें।
2. Ideas & titles, Market & gaps, Deep research बारी-बारी दबाएं; Copy prompt से AI में भेजें।
3. AI के परिणाम Market & reader analysis, Content gap और Research findings में पेस्ट करें।
4. Reference library में Source title, Author, URL और Excerpt भरकर Add reference दबाएं। TXT/MD नोट्स इंपोर्ट कर सकते हैं।
5. मूल स्रोत देखकर status तय करें; Generate bibliography दबाएं।

**उदाहरण:** Topic: रोजमर्रा की अंग्रेजी; mode: Own Sources; अपने नोट्स में लिखें: Good morning = सुप्रभात।

**अपेक्षित परिणाम:** रिसर्च नोट और स्रोत सूची सुरक्षित होगी।

**ध्यान दें:** स्वतः वेबसाइट सत्यापन अभी नहीं है; Education Studio में वैकल्पिक local server द्वारा PDF/DOCX/OCR extraction उपलब्ध है (अतिरिक्त Python/Tesseract टूल आवश्यक)। Own Sources में बाहरी जानकारी न जोड़ने का निर्देश दें।

## 4. चैप्टर प्लान और एडिटर

1. Research studio के Chapter research plan में title, subtopics, target words भरकर Add chapter plan दबाएं।
2. Approve plan के बाद Create chapters from approved plan दबाएं।
3. Chapters & editor में चैप्टर चुनें या + Add chapter दबाएं।
4. टेक्स्ट लिखें; B, I, U, Heading, Paragraph और List से फॉर्मेट करें; Status और Target words सेट करें।
5. Save named version से महत्वपूर्ण ड्राफ्ट रखें; Save now दबाएं।

**उदाहरण:** Chapter: Greetings; Target: 100; पाठ: Good morning! How are you?

**अपेक्षित परिणाम:** चैप्टर में फॉर्मेट किया हुआ पाठ और शब्द गिनती।

**ध्यान दें:** Approved करने से तथ्य स्वतः सही नहीं होते।

## 5. AI लेखन और Book Memory

1. AI writing studio खोलें; संबंधित चैप्टर, task, style और tone चुनें।
2. Book memory में आवश्यक तथ्य, शब्दावली, किरदार और पिछले चैप्टर का सार रखें।
3. Relevant sources चुनें; Generate smart prompt और Copy prompt दबाएं।
4. ChatGPT/Gemini का जवाब result क्षेत्र में पेस्ट करें; Apply with confirmation से समीक्षा के बाद लागू करें।
5. Summary task का परिणाम सारांश में रखें; Check exact repeated sentences से हूबहू दोहराव जांचें।

**उदाहरण:** Style: Simple; Tone: Friendly; memory: हर उदाहरण के साथ हिंदी अर्थ।

**अपेक्षित परिणाम:** चैप्टर में अभ्यास सहित सरल पाठ; पहले का ड्राफ्ट checkpoint में।

**ध्यान दें:** प्रॉम्प्ट की अक्षर सीमा टोकन की सटीक गिनती नहीं है।

## 6. चित्र और कवर

1. Visual style और character notes सेट करें।
2. Chapter visual plan में विषय, भूमिका और अनुपात चुनकर Add visual plan करें; Copy AI image prompt दबाएं।
3. बाहरी AI से चित्र बनाएं; PNG/JPEG/WebP चुनकर Import image करें।
4. चित्र का स्रोत, अनुमति और alt text भरें।
5. Cover designer में front/back, title, रंग, आकार और image चुनें; Save cover settings & preview फिर Download cover PNG।

**उदाहरण:** विषय: अभिवादन करते दो विद्यार्थी; शैली: flat vector; ratio: 3:2।

**अपेक्षित परिणाम:** एक chapter illustration और PNG cover।

**ध्यान दें:** AI चित्र की शुद्धता और उपयोग अधिकार जांचें; WebP को EPUB/DOCX से पहले बदलें।

## 7. पेज डिजाइन

1. Page layout में theme और page size चुनें।
2. Font, size, margins, spacing और alignment सेट करें।
3. Author, subtitle, copyright, dedication, preface और TOC जरूरत के अनुसार भरें।
4. Chapter और image चुनकर alignment, width और caption सेट करें; Add image placement दबाएं।
5. Save layout & refresh preview; Download preview HTML से जांचें।

**उदाहरण:** A5, Modern, 12 pt, 18 mm margins; image center।

**अपेक्षित परिणाम:** स्क्रॉल होने वाला पुस्तक प्रीव्यू।

**ध्यान दें:** सटीक pagination प्रिंट ब्राउजर पर निर्भर; चित्र अभी चैप्टर के आरंभ/अंत में लगते हैं।

## 8. गुणवत्ता और संपादकीय समीक्षा

1. Run local checks दबाएं; खाली चैप्टर और blockers ठीक करें।
2. Review task, chapters और sources चुनकर Build review prompt दबाएं।
3. AI की समीक्षा पेस्ट करें और जरूरी सुधार करें।
4. Checklist में केवल वास्तव में जांचे गए आइटम टिक करें। Approve reviewed revision दबाएं।
5. Download editorial report से रिपोर्ट रखें।

**उदाहरण:** जांचें कि सभी अंग्रेजी उदाहरणों का हिंदी अर्थ दिया गया है।

**अपेक्षित परिणाम:** Review report; स्वीकृत revision यदि कोई blocker शेष नहीं।

**ध्यान दें:** AI तथ्य या plagiarism की गारंटी नहीं देता। बदलाव के बाद फिर समीक्षा करें।

## 9. एक्सपोर्ट और पब्लिशिंग

1. Export & publish में author, description, keywords, publisher और identifier भरें।
2. Refresh final preview दबाएं; preflight warnings ठीक करें।
3. Print / Save PDF से ब्राउजर में Save as PDF चुनें; paper size और margins जांचें।
4. Download EPUB, Download DOCX और Download HTML से अलग फाइलें बनाएं।
5. हर फाइल उचित reader/Word/browser में खोलकर जांचें। Build publishing metadata prompt से विवरण बनवाएं।

**उदाहरण:** Description: शुरुआती विद्यार्थियों के लिए अंग्रेजी अभ्यास।

**अपेक्षित परिणाम:** PDF/EPUB/DOCX/HTML में किताब।

**ध्यान दें:** PDF/X, bleed, spine और platform approval की गारंटी नहीं; PDF print support डिवाइस पर निर्भर।

## 10. वैकल्पिक API और खर्च

1. Manual mode में कोई key जरूरी नहीं; Load existing prompt, Copy for manual AI इस्तेमाल करें।
2. Windows Developer ZIP में OPENAI_API_KEY या GEMINI_API_KEY environment variable सेट करके local server चलाएं।
3. AI integration में API/Hybrid, provider, exact model ID और वर्तमान input/output rates भरें।
4. Session budget और Max output tokens तय करें; Estimate cost देखें; Send to AI की पुष्टि करें।
5. AI response जांचें; Review in Writing Studio से भेजें; जरूरत पर Clear response and cache।

**उदाहरण:** पहले Manual mode में छोटा Greetings prompt आजमाएं।

**अपेक्षित परिणाम:** प्रॉम्प्ट या API response समीक्षा के लिए उपलब्ध।

**ध्यान दें:** API key चैट/बैकअप में न रखें। वास्तविक खर्च अनुमान से अलग हो सकता है; Android static PWA में API नहीं।

## 11. बैकअप, रिस्टोर और समस्या समाधान

1. Save now के बाद Backup all projects से JSON सुरक्षित रखें (फाइल नाम: `ebook-studio-v2-schema9-backup-YYYY-MM-DD.json`)।
2. नए HTML/ब्राउजर/डिवाइस में Import / merge backup से JSON चुनें।
3. Chapter चुनकर Version history में पुराना checkpoint देखें और restore करें।
4. Memory only, Storage full या Save failed दिखे तो बंद करने से पहले बैकअप लें। `Recovery mode` दिखे तो पहले `Export raw corrupted data` से मूल डेटा सुरक्षित करें।
5. Install विकल्प न दिखे तो HTTPS/localhost जांचें; PDF में फॉन्ट और पेज ब्रेक जांचें।

**उदाहरण:** एक छोटा sample export करें, JSON backup लें और दूसरी browser profile में import करें।

**अपेक्षित परिणाम:** प्रोजेक्ट की प्रति दिखाई देगी; duplicate ID नई copy बनाती है।

**ध्यान दें:** Browser data साफ करने पर प्रोजेक्ट मिट सकते हैं; स्वतः sync नहीं।

## 12. पूरा अभ्यास: अंग्रेजी की छोटी ई-बुक

1. Help & samples → Spoken English → Create sample copy।
2. Book settings में title, audience बदलें; Research studio में अपने नोट्स और स्रोत जोड़ें।
3. Chapters & editor में Greetings और Exercises पूरा करें; एक नया Practice chapter जोड़ें।
4. AI writing studio से एक छोटा prompt बनाकर उदाहरण सुधारें।
5. Image & cover studio में कवर; Page layout में A5 और TOC सेट करें।
6. Quality control से जांचें; Export & publish से DOCX/EPUB/HTML और PDF बनाएं।
7. अंत में JSON backup लें और डाउनलोड की गई फाइल खोलकर पढ़ें।

**उदाहरण:** Good morning — सुप्रभात। How are you? — आप कैसे हैं? अभ्यास: तीन अभिवादन लिखें।

**अपेक्षित परिणाम:** एक छोटी अभ्यास पुस्तक, उसका संपादकीय रिकॉर्ड और बैकअप।

**ध्यान दें:** यह अभ्यास है, बिक्री के लिए तैयार पुस्तक नहीं।

## 13. शिक्षा और प्रश्नपत्र स्टूडियो (V2.1)

1. हेडर से Education / Question papers खोलें। `Load practice example` से 5 अंक का नमूना देखें।
2. कक्षा, विषय, चैप्टर, भाषा, कुल अंक (`0.5` increments सहित), सेट और मोड चुनें (`Worksheet`, `Exam paper`, `Question bank`, `Revision notes`, `Flashcards`)।
3. Strict chapter mode में अध्याय टेक्स्ट पेस्ट या इंपोर्ट करें। Generate prompt को AI में चलाएं और JSON जवाब पेस्ट करें।
4. Validate and preview दबाएं — कुल अंक, punctuation/Unicode सामान्यीकृत दोहराव और MCQ/स्रोत चेतावनियां जांची जाएंगी।
5. Worksheet में answer lines HTML और Word (DOCX) दोनों में मिलती हैं; Answer key checkbox से उत्तर सहित अलग फाइल बनाएं।

**उदाहरण:** Water cycle, Worksheet, A5, 5 अंक (2 + 3); या `Revision notes` / `Flashcards` मोड आजमाएं।

**अपेक्षित परिणाम:** सत्यापित प्रश्नपत्र/वर्कशीट, उत्तर कुंजी या फ्लैशकार्ड (meaningful filename के साथ)।

**ध्यान दें:** Education backup अलग JSON है (`education-backup-YYYY-MM-DD.json`, 5 MB सीमा)। Restore/Sample मौजूदा काम होने पर पुष्टि माँगते हैं।
