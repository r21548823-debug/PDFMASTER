# PDFMaster

An independent bilingual (English/Hindi) browser-based PDF tools starter app. It uses React + Vite, `pdf-lib`, PDF.js, and JSZip. PDF files are processed locally in the browser in this version; no upload backend is included.

## Included working tools

- Merge PDF (multiple files)
- Split PDF by page range
- Extract selected pages
- Basic PDF re-save/structural optimization (not guaranteed to reduce every file)
- PDF to JPG (one JPG per page, delivered as ZIP)
- JPG/PNG to PDF
- Rotate PDF pages (90/180/270 degrees)
- Add text watermark
- Add page numbers
- English/Hindi interface toggle
- Responsive layout, drag-and-drop upload, multi-file selection

## Run locally

Requirements: Node.js 18.18+ (Node 20 LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

The production website is generated in `dist/`.

## Deploy

### Netlify
1. Push this folder to a GitHub repository.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy.

### Vercel
1. Import the GitHub repository in Vercel.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy.

### Static hosting / cPanel
Run `npm run build`, then upload the contents of `dist/` to your hosting public web root. Configure SPA fallback to `index.html` if your host requires it.

## Important limitations / next development phase

This is a functional MVP, not a one-to-one copy of iLovePDF and not yet a complete commercial PDF suite. The current `Compress PDF` tool re-saves the document using PDF object streams; it does not perform advanced image recompression and may not shrink every PDF. Split is implemented as page-range extraction into one output PDF. PDF-to-JPG exports all pages into a ZIP. This version does not include OCR, PDF editing/redaction, signatures, Office-to-PDF conversion, PDF-to-Office conversion, repair, batch cloud jobs, user accounts, subscriptions, or server-side processing.

Before public commercial launch, add automated tests, accessibility checks, file-size limits, error telemetry that excludes file contents, abuse protection if a backend is added, a privacy policy, terms, and clear retention/deletion rules. Test with large, scanned, encrypted, malformed, and rotated PDFs. Do not promise that files are never transmitted if you later add analytics or server processing.

## Branding and legal

PDFMaster is an independent project. Do not use another service's logo, proprietary source code, copied text, or confusingly similar branding. Tool concepts such as merging and converting PDFs can be implemented independently.
