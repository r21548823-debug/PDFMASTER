PDFMaster - New Feature Update (Hindi)

Is update me 5 naye tools add kiye gaye hain:
1. PDF to TXT - PDF me se selectable text ko TXT me export karta hai.
2. PDF to HTML - PDF ke selectable text ko simple HTML file me export karta hai.
3. Compare PDF - do PDF files ke extractable text ko page-wise compare karke TXT report banata hai.
4. Crop PDF - har page ke visible crop area ko diye gaye margin ke hisab se set karta hai. Ye secure redaction nahi hai aur content ko permanently erase nahi karta.
5. Remove PDF metadata - title, author, subject, keywords, producer aur creator jaise common fields clear karta hai.

Install steps (Windows):
1. Pehle apne existing project folder ka backup bana lein.
2. Is ZIP ko extract karein.
3. Extracted src folder ke main.jsx ko apne project ke src folder me replace karein.
4. style.css ko bhi replace karein (design same rakha gaya hai; file included hai).
5. Apne project folder me CMD khol kar npm run build chalayein.
6. Build successful ho to npm run dev se local website chala kar naye tools test karein.

Important limitations:
- PDF to TXT / HTML / Compare selectable text par kaam karte hain. Scanned/image-only PDF ke liye OCR abhi included nahi hai.
- Compare PDF text differences batata hai; pixel-perfect visual comparison nahi karta.
- Crop PDF visible page crop box set karta hai; sensitive content ko permanently delete nahi karta.
- Metadata tool common information fields clear karta hai; har possible embedded metadata/attachment ko sanitize karne ki guarantee nahi deta.
- Password-protected/encrypted PDF ko bypass nahi kiya jata.
