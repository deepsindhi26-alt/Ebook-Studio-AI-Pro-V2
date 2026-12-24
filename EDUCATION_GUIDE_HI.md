# Ebook Studio AI Pro V2 — शिक्षा और प्रश्नपत्र गाइड
1. HTML खोलें, ऊपर Education / Question papers चुनें। Load practice example से तैयार 5 अंक का नमूना देखें।
2. कक्षा, विषय, चैप्टर, भाषा, कठिनाई, कुल अंक, अवधि, सेट और प्रश्न प्रकार चुनें। Custom exam pattern में स्कूल का अंक वितरण लिखें।
3. Strict chapter mode में मूल चैप्टर टेक्स्ट जरूरी है। टेक्स्ट पेस्ट करें या TXT/MD/CSV इंपोर्ट करें। PDF/DOCX और फोटो के लिए Developer server चलाएं।
4. Generate prompt दबाएं, पूरा प्रॉम्प्ट ChatGPT/Gemini में चलाएं। AI का JSON उत्तर कॉपी कर AI response JSON में पेस्ट करें। गलती होने पर AI से सही JSON मांगें। स्रोत टेक्स्ट किसी बाहरी AI को भेजने से पहले गोपनीयता और उपयोग अधिकार जांचें।
5. Validate and preview दबाएं। हर सेट के कुल अंक और हूबहू दोहराए प्रश्न जांचे जाते हैं। कठिनाई, स्कूल पैटर्न, उत्तर और स्रोत खुद जांचें। JSON एडिट कर पुनः validate करें।
6. Worksheet में कुछ प्रश्नों के नीचे उत्तर लिखने की लाइनें मिलती हैं। Exam paper में अलग उत्तर पुस्तिका रखें। Answer key checkbox से उत्तर सहित अलग फाइल बनाएं। Refresh print preview के बाद Print / Save as PDF दबाएं। Word और HTML सीधे डाउनलोड होते हैं। Word में साधारण टेक्स्ट लेआउट है, प्रिंट पूर्व जांचें।
7. Backup education अलग JSON है (`education-backup-YYYY-MM-DD.json`, 5 MB सीमा); यह पुस्तक बैकअप में शामिल नहीं है। Restore education या Load practice example मौजूदा काम होने पर पुष्टि माँगता है। यह वर्तमान शिक्षा कार्यपत्र बदल देता है।
8. Developer: Python 3 में `python -m pip install pypdf python-docx` चलाएं। फोटो OCR के लिए Tesseract और eng/hin/ben भाषा पैक अलग से इंस्टॉल करें और PATH सेट करें। START_WINDOWS.bat या python server.py चलाएं, http://127.0.0.1:8765/ खोलें। PDF टेक्स्ट लेयर से पढ़ा जाता है; स्कैन PDF के पेज को अलग फोटो बनाकर OCR करें। 15 MB, 100 PDF pages, 180000 extracted characters सीमा। OCR गलत हो सकता है; मूल से मिलाएं।
9. Android: HTML/HTTPS PWA में टेक्स्ट पेस्ट या TXT इंपोर्ट। स्थानीय सर्वर इंपोर्ट केवल उसी कंप्यूटर पर। PDF print और PWA installation डिवाइस पर निर्भर हैं।
10. पुराने ई-बुक फीचर्स के लिए Help & Samples में 12 पाठ हैं। API वैकल्पिक है; education prompt अभी copy-paste आधारित है।
