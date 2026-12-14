import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import './style.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4242').replace(/\/$/, '');
const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT || '';
const ADSENSE_SLOT = import.meta.env.VITE_ADSENSE_SLOT || '';

const TOOLS = [
  ['merge', 'Merge PDF', 'Combine PDFs in the order you want with visual previews', '▤', 'PDF मिलाएँ', 'organize', '#fee2e2', '#dc2626', ''],
  ['split', 'Split PDF', 'Separate one page or a whole set for easy conversion', '✂', 'PDF बाँटें', 'organize', '#ffedd5', '#ea580c', ''],
  ['extract', 'Extract pages', 'Click page thumbnails to extract them into a new PDF', '⇧', 'पेज निकालें', 'organize', '#fef3c7', '#d97706', 'Visual'],
  ['delete', 'Delete pages', 'Click page thumbnails you want to remove from your PDF', '⌫', 'पेज हटाएँ', 'organize', '#ffe4e6', '#e11d48', 'Visual'],
  ['reorder', 'Reorder pages', 'Visually move and arrange PDF pages in any order', '⇅', 'पेज क्रम बदलें', 'organize', '#f3e8ff', '#9333ea', 'Visual'],
  ['compress', 'Compress PDF', 'Reduce file size while optimizing for maximal PDF quality', '⇣', 'PDF छोटा करें', 'optimize', '#dcfce7', '#16a34a', ''],
  ['pdfjpg', 'PDF to JPG', 'Convert each PDF page into a high-quality JPG image', '▧', 'PDF से JPG', 'convert', '#fef9c3', '#ca8a04', ''],
  ['pdfpng', 'PDF to PNG', 'Convert every PDF page into lossless PNG images', '▣', 'PDF से PNG', 'convert', '#e0f2fe', '#0284c7', ''],
  ['jpgpdf', 'JPG to PDF', 'Convert JPG & PNG images to PDF with orientation & margins', '🖼', 'JPG से PDF', 'convert', '#fce7f3', '#db2777', ''],
  ['pdftxt', 'PDF to TXT', 'Extract clean selectable text from your PDF document', 'T', 'PDF से TXT', 'convert', '#e0e7ff', '#4338ca', ''],
  ['pdfhtml', 'PDF to HTML', 'Turn PDF document text into a clean web-ready HTML file', '⌘', 'PDF से HTML', 'convert', '#dbeafe', '#2563eb', ''],
  ['editor', 'Edit PDF', 'Add text, images, signatures, and highlights to your PDF', '✎', 'PDF एडिट करें', 'edit', '#ede9fe', '#7c3aed', 'Pro UI'],
  ['rotate', 'Rotate PDF', 'Rotate all pages or individual pages just the way you need', '↻', 'PDF घुमाएँ', 'edit', '#ccfbf1', '#0d9488', ''],
  ['watermark', 'Watermark', 'Stamp an image or text over your PDF with custom opacity', '❖', 'वॉटरमार्क', 'edit', '#fae8ff', '#c026d3', ''],
  ['numbers', 'Page numbers', 'Add customizable page numbers into PDFs with ease', '№', 'पेज नंबर', 'edit', '#ffedd5', '#c2410c', ''],
  ['crop', 'Crop PDF', 'Crop margins of PDF documents or trim visible page areas', '◰', 'PDF क्रॉप', 'edit', '#e0f2fe', '#0369a1', ''],
  ['compare', 'Compare PDF', 'Show a side-by-side text diff report between two PDFs', '⇄', 'PDF तुलना', 'security', '#f1f5f9', '#334155', ''],
  ['metadata', 'Sanitize Metadata', 'Strip author, title, creator, and hidden metadata tags', '⌧', 'मेटाडेटा हटाएँ', 'security', '#fee2e2', '#b91c1c', ''],
  ['reverse', 'Reverse pages', 'Flip the entire page sequence from last to first', '↶', 'पेज उलटें', 'organize', '#f3e8ff', '#7e22ce', ''],
  ['blank', 'Add blank page', 'Insert a clean blank page at the end or beginning', '＋', 'खाली पेज जोड़ें', 'organize', '#e2e8f0', '#475569', ''],
  ['info', 'PDF Inspector', 'Inspect exact page dimensions, count, and metadata details', 'ⓘ', 'PDF जानकारी', 'security', '#dbeafe', '#1d4ed8', ''],
];

const CATEGORIES = [
  ['all', 'All PDF Tools', 'सभी टूल'],
  ['organize', 'Organize PDF', 'व्यवस्थित करें'],
  ['optimize', 'Optimize PDF', 'ऑप्टिमाइज़'],
  ['convert', 'Convert PDF', 'कन्वर्ट करें'],
  ['edit', 'Edit PDF', 'एडिट करें'],
  ['security', 'Compare & Security', 'तुलना और सुरक्षा'],
];

const COPY = {
  en: {
    tag: 'EVERY TOOL YOU NEED TO WORK WITH PDFS IN ONE PLACE',
    headline: 'Every tool you need to use PDFs, at your fingertips.',
    sub: '100% browser-based PDF suite. Merge, split, compress, convert, rotate, and edit PDFs with visual page previews — your files never leave your device.',
    select: 'Select files',
    drop: 'or drop files here',
    run: 'Process PDF',
    working: 'Processing…',
    downloadAgain: 'Download File Again',
    back: 'Back to all tools',
    language: 'हिंदी',
    all: 'All PDF Tools',
    need: 'Please select the required file(s) first.',
    error: 'Error: ',
    footer: 'PDFMaster — Fast, private, browser-native PDF tools.',
  },
  hi: {
    tag: 'PDF के साथ काम करने के लिए हर टूल एक ही जगह',
    headline: 'आपके सभी PDF टूल, अब आपकी उंगलियों पर।',
    sub: '100% ब्राउज़र-आधारित PDF सूट। विज़ुअल पेज प्रीव्यू के साथ PDF मिलाएँ, बाँटें, छोटा करें, कन्वर्ट और एडिट करें — आपकी फाइलें आपके डिवाइस से बाहर नहीं जातीं।',
    select: 'फाइल चुनें',
    drop: 'या फाइल यहाँ लाकर छोड़ें',
    run: 'PDF प्रोसेस करें',
    working: 'प्रोसेस हो रहा है…',
    downloadAgain: 'फाइल दोबारा डाउनलोड करें',
    back: 'सभी टूल पर वापस जाएं',
    language: 'English',
    all: 'सभी PDF टूल',
    need: 'कृपया पहले आवश्यक फाइल चुनें।',
    error: 'त्रुटि: ',
    footer: 'PDFMaster — तेज़ और सुरक्षित ब्राउज़र-आधारित PDF टूल।',
  },
};

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function parseRanges(value, max) {
  const out = new Set();
  for (const part of value.split(',').map((x) => x.trim()).filter(Boolean)) {
    if (part.includes('-')) {
      const [a, b] = part.split('-').map(Number);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a || b > max) {
        throw new Error(`Invalid range "${part}". Valid pages: 1–${max}.`);
      }
      for (let i = a; i <= b; i++) out.add(i - 1);
    } else {
      const n = Number(part);
      if (!Number.isInteger(n) || n < 1 || n > max) {
        throw new Error(`Invalid page "${part}". Valid pages: 1–${max}.`);
      }
      out.add(n - 1);
    }
  }
  return [...out].sort((a, b) => a - b);
}

function App() {
  const [lang, setLang] = useState('en');
  const [view, setView] = useState('home');
  const [active, setActive] = useState('merge');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const [files, setFiles] = useState([]);
  const [pageThumbs, setPageThumbs] = useState([]);
  const [thumbsLoading, setThumbsLoading] = useState(false);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [outputFile, setOutputFile] = useState(null);
  const [drag, setDrag] = useState(false);

  const [range, setRange] = useState('1-3');
  const [angle, setAngle] = useState('90');
  const [quality, setQuality] = useState('0.85');
  const [jpgScale, setJpgScale] = useState('1.5');
  const [compressLevel, setCompressLevel] = useState('recommended');
  const [watermark, setWatermark] = useState('CONFIDENTIAL');
  const [watermarkPos, setWatermarkPos] = useState('diagonal');
  const [fontSize, setFontSize] = useState('42');
  const [numPos, setNumPos] = useState('bottom-center');
  const [cropMargin, setCropMargin] = useState('24');
  const [imgOrientation, setImgOrientation] = useState('fit');
  const [imgMargin, setImgMargin] = useState('0');

  const [editorText, setEditorText] = useState('');
  const [editorMode, setEditorMode] = useState('text');
  const [editorFontSize, setEditorFontSize] = useState(22);
  const [editorColor, setEditorColor] = useState('#1e2330');
  const [editorMarks, setEditorMarks] = useState([]);
  const [editorSelectedId, setEditorSelectedId] = useState(null);
  const editorDragRef = useRef(null);
  const [editorPage, setEditorPage] = useState(1);
  const [editorPageCount, setEditorPageCount] = useState(0);
  const [editorViewport, setEditorViewport] = useState(null);
  const [editorLoading, setEditorLoading] = useState(false);
  const editorCanvasRef = useRef(null);

  const [premiumActive, setPremiumActive] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');

  const t = COPY[lang];
  const selectedTool = TOOLS.find((x) => x[0] === active) || TOOLS[0];
  const isMulti = ['merge', 'jpgpdf', 'compare'].includes(active);
  const fileAccept = active === 'jpgpdf' ? 'image/jpeg,image/png' : 'application/pdf';

  const visibleTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      const catMatch = category === 'all' || tool[5] === category;
      const q = search.trim().toLowerCase();
      const textMatch = !q || `${tool[1]} ${tool[2]} ${tool[4]}`.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [category, search]);

  const openTool = (id) => {
    setActive(id);
    setView('tool');
    setFiles([]);
    setPageThumbs([]);
    setErrorMsg('');
    setOutputFile(null);
    setProgress(0);
    setEditorMarks([]);
    setEditorSelectedId(null);
    editorDragRef.current = null;
    setEditorPage(1);
    setEditorViewport(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    let cancelled = false;
    async function buildThumbnails() {
      if (!files.length || active === 'editor') {
        setPageThumbs([]);
        return;
      }
      setThumbsLoading(true);
      try {
        if (active === 'jpgpdf') {
          const items = await Promise.all(
            files.map(
              (f, idx) =>
                new Promise((resolve) => {
                  const reader = new FileReader();
                  reader.onload = () =>
                    resolve({ id: `${f.name}-${idx}`, index: idx, name: f.name, dataUrl: reader.result, rotation: 0, selected: true });
                  reader.readAsDataURL(f);
                })
            )
          );
          if (!cancelled) setPageThumbs(items);
        } else if (['merge', 'compare'].includes(active)) {
          const items = [];
          for (let i = 0; i < files.length; i++) {
            const pdf = await pdfjsLib.getDocument({ data: await files[i].arrayBuffer() }).promise;
            const page = await pdf.getPage(1);
            const vp = page.getViewport({ scale: 0.35 });
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(vp.width);
            canvas.height = Math.ceil(vp.height);
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
            items.push({
              id: `${files[i].name}-${i}-${Date.now()}`,
              fileIndex: i,
              name: files[i].name,
              pageCount: pdf.numPages,
              size: files[i].size,
              dataUrl: canvas.toDataURL('image/jpeg', 0.7),
              rotation: 0,
            });
          }
          if (!cancelled) setPageThumbs(items);
        } else {
          const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
          const limit = Math.min(pdf.numPages, 60);
          const items = [];
          for (let n = 1; n <= limit; n++) {
            if (cancelled) return;
            const page = await pdf.getPage(n);
            const vp = page.getViewport({ scale: 0.32 });
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(vp.width);
            canvas.height = Math.ceil(vp.height);
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
            items.push({
              id: `page-${n}`,
              index: n - 1,
              pageNum: n,
              dataUrl: canvas.toDataURL('image/jpeg', 0.7),
              rotation: 0,
              selected: active === 'extract' ? n <= 3 : false,
            });
          }
          for (let n = limit + 1; n <= pdf.numPages; n++) {
            items.push({
              id: `page-${n}`,
              index: n - 1,
              pageNum: n,
              dataUrl: null,
              rotation: 0,
              selected: false,
            });
          }
          if (!cancelled) setPageThumbs(items);
        }
      } catch (err) {
        if (!cancelled) setErrorMsg(t.error + (err?.message || 'Could not read PDF file.'));
      } finally {
        if (!cancelled) setThumbsLoading(false);
      }
    }
    buildThumbnails();
    return () => {
      cancelled = true;
    };
  }, [files, active]);

  useEffect(() => {
    let cancelled = false;
    async function renderEditorPage() {
      if (active !== 'editor' || !files[0] || !editorCanvasRef.current) return;
      setEditorLoading(true);
      try {
        const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
        if (cancelled) return;
        setEditorPageCount(pdf.numPages);
        const page = await pdf.getPage(editorPage);
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(1.3, 720 / base.width);
        const viewport = page.getViewport({ scale });
        const canvas = editorCanvasRef.current;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        if (!cancelled) {
          setEditorViewport({ width: canvas.width, height: canvas.height, pageWidth: base.width, pageHeight: base.height, scale });
        }
      } catch (e) {
        if (!cancelled) setErrorMsg(t.error + (e?.message || 'Could not open PDF.'));
      } finally {
        if (!cancelled) setEditorLoading(false);
      }
    }
    renderEditorPage();
    return () => {
      cancelled = true;
    };
  }, [active, files, editorPage]);

  useEffect(() => {
    if (!ADSENSE_CLIENT || document.querySelector('script[data-pdfmaster-adsense]')) return;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.pdfmasterAdsense = 'true';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (_) {}
    };
    document.head.appendChild(script);
  }, []);

  const handleFilesAdded = (fileList, append = false) => {
    const incoming = [...fileList];
    const valid =
      active === 'jpgpdf'
        ? incoming.filter((f) => /^image\/(jpeg|png)$/.test(f.type))
        : incoming.filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));

    if (!valid.length) {
      setErrorMsg(active === 'jpgpdf' ? 'Please select JPG or PNG images.' : 'Please select valid PDF files.');
      return;
    }
    setErrorMsg('');
    setOutputFile(null);
    if (append && isMulti) {
      setFiles((prev) => [...prev, ...valid]);
    } else {
      setFiles(isMulti ? valid : [valid[0]]);
    }
  };

  const moveThumb = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= pageThumbs.length) return;
    setPageThumbs((prev) => {
      const copyArr = [...prev];
      [copyArr[idx], copyArr[target]] = [copyArr[target], copyArr[idx]];
      return copyArr;
    });
    if (['merge', 'jpgpdf'].includes(active)) {
      setFiles((prev) => {
        const copyArr = [...prev];
        [copyArr[idx], copyArr[target]] = [copyArr[target], copyArr[idx]];
        return copyArr;
      });
    }
  };

  const toggleThumbSelect = (idx) => {
    setPageThumbs((prev) => {
      const updated = prev.map((item, i) => (i === idx ? { ...item, selected: !item.selected } : item));
      const selectedNums = updated.filter((p) => p.selected).map((p) => p.pageNum);
      setRange(selectedNums.join(', '));
      return updated;
    });
  };

  const rotateThumb = (idx) => {
    setPageThumbs((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item))
    );
  };

  const addEditorMarkAt = (event) => {
    if (!editorViewport || event.target.closest('.editor-mark')) return;
    if (editorMode === 'text' && !editorText.trim()) {
      setErrorMsg('Type some text first, then click on the PDF page.');
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    const id = Date.now() + Math.random();
    setEditorMarks((items) => [
      ...items,
      {
        id,
        type: editorMode,
        page: editorPage,
        x,
        y,
        text: editorText.trim(),
        fontSize: Math.max(8, Math.min(96, Number(editorFontSize) || 22)),
        color: editorColor,
        width: editorViewport.width,
        height: editorViewport.height,
        imgWidth: 140,
      },
    ]);
    setEditorSelectedId(id);
    setErrorMsg('');
  };

  const handleAddEditorImage = (e) => {
    const file = e.target.files?.[0];
    if (!file || !editorViewport) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      setErrorMsg('Please choose a PNG or JPG image.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const id = Date.now() + Math.random();
      setEditorMarks((items) => [
        ...items,
        {
          id,
          type: 'image',
          page: editorPage,
          x: 0.35,
          y: 0.4,
          dataUrl: reader.result,
          imgWidth: 150,
          width: editorViewport.width,
          height: editorViewport.height,
        },
      ]);
      setEditorSelectedId(id);
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEditorMarkPointerDown = (event, mark) => {
    event.preventDefault();
    event.stopPropagation();
    setEditorSelectedId(mark.id);
    const wrapper = event.currentTarget.closest('.editor-canvas-wrap');
    if (wrapper?.setPointerCapture) wrapper.setPointerCapture(event.pointerId);
    const rect = wrapper.getBoundingClientRect();
    editorDragRef.current = {
      id: mark.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: mark.x,
      originY: mark.y,
      width: rect.width,
      height: rect.height,
    };
  };

  const handleEditorPointerMove = (event) => {
    const dragState = editorDragRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) return;
    const dx = (event.clientX - dragState.startX) / dragState.width;
    const dy = (event.clientY - dragState.startY) / dragState.height;
    setEditorMarks((items) => items.map((mark) =>
      mark.id === dragState.id
        ? {
            ...mark,
            x: Math.max(0, Math.min(0.98, dragState.originX + dx)),
            y: Math.max(0, Math.min(0.98, dragState.originY + dy)),
          }
        : mark
    ));
  };

  const handleEditorPointerUp = (event) => {
    if (editorDragRef.current?.pointerId === event.pointerId) {
      editorDragRef.current = null;
    }
  };

  const deleteSelectedEditorMark = () => {
    if (!editorSelectedId) return;
    setEditorMarks((items) => items.filter((mark) => mark.id !== editorSelectedId));
    setEditorSelectedId(null);
  };
  async function saveEditedPdf() {
    if (!files[0]) return setErrorMsg(t.need);
    if (!editorMarks.length) return setErrorMsg('Click on the PDF page to place text or add an image/signature first.');
    setBusy(true);
    setProgress(25);
    setErrorMsg('');
    try {
      await document.fonts.ready;
      const pdf = await PDFDocument.load(await files[0].arrayBuffer());
      const grouped = new Map();
      editorMarks.forEach((m) => {
        if (!grouped.has(m.page)) grouped.set(m.page, []);
        grouped.get(m.page).push(m);
      });

      let done = 0;
      for (const [pageNo, marks] of grouped) {
        const first = marks[0];
        const scaleFactor = 2;
        const overlay = document.createElement('canvas');
        overlay.width = first.width * scaleFactor;
        overlay.height = first.height * scaleFactor;
        const ctx = overlay.getContext('2d');
        ctx.scale(scaleFactor, scaleFactor);
        ctx.textBaseline = 'top';

        for (const m of marks) {
          const px = m.x * first.width;
          const py = m.y * first.height;
          if (m.type === 'whiteout' || m.type === 'highlight' || m.type === 'shape') {
            const w = m.type === 'shape' ? 150 : 170;
            const h = m.type === 'shape' ? 70 : 34;
            ctx.save();
            ctx.globalAlpha = m.type === 'highlight' ? 0.32 : 1;
            ctx.fillStyle = m.type === 'whiteout' ? '#ffffff' : (m.type === 'highlight' ? '#ffeb3b' : 'rgba(37,99,235,0.12)');
            ctx.fillRect(px, py, w, h);
            if (m.type === 'shape') { ctx.strokeStyle = m.color || '#2563eb'; ctx.lineWidth = 2; ctx.strokeRect(px, py, w, h); }
            ctx.restore();
          } else if (m.type === 'image') {
            await new Promise((res) => {
              const img = new Image();
              img.onload = () => {
                const ratio = img.height / img.width;
                ctx.drawImage(img, px, py, m.imgWidth || 150, (m.imgWidth || 150) * ratio);
                res();
              };
              img.onerror = () => res();
              img.src = m.dataUrl;
            });
          } else {
            ctx.fillStyle = m.color;
            ctx.font = `600 ${m.fontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
            ctx.fillText(m.text, px, py);
          }
        }
        const png = await pdf.embedPng(overlay.toDataURL('image/png'));
        const page = pdf.getPage(pageNo - 1);
        const size = page.getSize();
        page.drawImage(png, { x: 0, y: 0, width: size.width, height: size.height });
        done++;
        setProgress(25 + Math.round((done / grouped.size) * 65));
      }

      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const outName = `edited_${files[0].name}`;
      triggerDownload(blob, outName);
      setOutputFile({ blob, name: outName, info: `Final size: ${formatBytes(blob.size)}` });
      setProgress(100);
    } catch (e) {
      setErrorMsg(t.error + (e?.message || 'Failed to save edited PDF.'));
    } finally {
      setBusy(false);
    }
  }

  async function processTask() {
    if (!files.length) return setErrorMsg(t.need);
    setBusy(true);
    setProgress(12);
    setErrorMsg('');
    setOutputFile(null);

    try {
      let blob;
      let outName = `pdfmaster-${active}.pdf`;
      let info = '';

      if (active === 'merge') {
        if (files.length < 2) throw new Error('Please add at least 2 PDF files to merge.');
        const out = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const src = await PDFDocument.load(await files[i].arrayBuffer());
          const pages = await out.copyPages(src, src.getPageIndices());
          const extraRot = pageThumbs[i]?.rotation || 0;
          pages.forEach((p) => {
            if (extraRot) p.setRotation(degrees((p.getRotation().angle + extraRot) % 360));
            out.addPage(p);
          });
          setProgress(15 + Math.round(((i + 1) / files.length) * 75));
        }
        const bytes = await out.save({ useObjectStreams: true });
        blob = new Blob([bytes], { type: 'application/pdf' });
        outName = 'merged_pdfmaster.pdf';
        info = `${files.length} files merged • ${formatBytes(blob.size)}`;
      } else if (active === 'split') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const zip = new JSZip();
        const total = src.getPageCount();
        for (let i = 0; i < total; i++) {
          const single = await PDFDocument.create();
          const [page] = await single.copyPages(src, [i]);
          single.addPage(page);
          zip.file(`page-${String(i + 1).padStart(3, '0')}.pdf`, await single.save());
          setProgress(15 + Math.round(((i + 1) / total) * 75));
        }
        blob = await zip.generateAsync({ type: 'blob' });
        outName = `${files[0].name.replace(/\.pdf$/i, '')}_split.zip`;
        info = `${total} individual PDFs inside ZIP • ${formatBytes(blob.size)}`;
      } else if (active === 'jpgpdf') {
        const out = await PDFDocument.create();
        const margin = Number(imgMargin) || 0;
        for (let i = 0; i < files.length; i++) {
          const bytes = await files[i].arrayBuffer();
          const img = files[i].type === 'image/png' ? await out.embedPng(bytes) : await out.embedJpg(bytes);
          let pw = img.width + margin * 2;
          let ph = img.height + margin * 2;
          if (imgOrientation === 'portrait') {
            pw = 595.28;
            ph = 841.89;
          } else if (imgOrientation === 'landscape') {
            pw = 841.89;
            ph = 595.28;
          }
          const page = out.addPage([pw, ph]);
          const availW = pw - margin * 2;
          const availH = ph - margin * 2;
          const scale = Math.min(availW / img.width, availH / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          page.drawImage(img, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH,
          });
          setProgress(15 + Math.round(((i + 1) / files.length) * 75));
        }
        const bytes = await out.save();
        blob = new Blob([bytes], { type: 'application/pdf' });
        outName = 'images_to_pdf.pdf';
        info = `${files.length} image(s) converted • ${formatBytes(blob.size)}`;
      } else if (active === 'pdfjpg' || active === 'pdfpng') {
        const isPng = active === 'pdfpng';
        const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const zip = new JSZip();
        const scale = isPng ? 1.6 : Number(jpgScale);
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          const vp = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(vp.width);
          canvas.height = Math.ceil(vp.height);
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
          const imgBlob = await new Promise((r) => canvas.toBlob(r, isPng ? 'image/png' : 'image/jpeg', Number(quality)));
          zip.file(`page-${String(n).padStart(3, '0')}.${isPng ? 'png' : 'jpg'}`, imgBlob);
          canvas.width = canvas.height = 1;
          setProgress(15 + Math.round((n / pdf.numPages) * 75));
        }
        blob = await zip.generateAsync({ type: 'blob' });
        outName = `${files[0].name.replace(/\.pdf$/i, '')}_${isPng ? 'png' : 'jpg'}.zip`;
        info = `${pdf.numPages} images exported • ${formatBytes(blob.size)}`;
      } else if (active === 'compress') {
        const presets = {
          extreme: { scale: 0.85, q: 0.42 },
          recommended: { scale: 1.15, q: 0.65 },
          less: { scale: 1.5, q: 0.82 },
        };
        const cfg = presets[compressLevel] || presets.recommended;
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const pdfjs = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
        const candidate = await PDFDocument.create();
        for (let n = 1; n <= pdfjs.numPages; n++) {
          const page = await pdfjs.getPage(n);
          const vp = page.getViewport({ scale: cfg.scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(vp.width);
          canvas.height = Math.ceil(vp.height);
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
          const dataUrl = canvas.toDataURL('image/jpeg', cfg.q);
          const jpgBytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
          const embedded = await candidate.embedJpg(jpgBytes);
          const origSize = src.getPage(n - 1).getSize();
          const newPage = candidate.addPage([origSize.width, origSize.height]);
          newPage.drawImage(embedded, { x: 0, y: 0, width: origSize.width, height: origSize.height });
          canvas.width = canvas.height = 1;
          setProgress(15 + Math.round((n / pdfjs.numPages) * 75));
        }
        const bytes = await candidate.save({ useObjectStreams: true });
        blob = new Blob([bytes], { type: 'application/pdf' });
        outName = `compressed_${files[0].name}`;
        const savedPct = Math.max(0, Math.round((1 - blob.size / files[0].size) * 100));
        info = `${formatBytes(files[0].size)} → ${formatBytes(blob.size)} (${savedPct}% smaller)`;
      } else if (['pdftxt', 'pdfhtml', 'compare'].includes(active)) {
        const extractText = async (file) => {
          const doc = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
          const pages = [];
          for (let n = 1; n <= doc.numPages; n++) {
            const page = await doc.getPage(n);
            const content = await page.getTextContent();
            pages.push(content.items.map((item) => item.str).join(' '));
          }
          return pages;
        };
        if (active === 'compare') {
          if (files.length !== 2) throw new Error('Select exactly 2 PDF files to compare.');
          const [left, right] = await Promise.all([extractText(files[0]), extractText(files[1])]);
          const total = Math.max(left.length, right.length);
          const lines = [`PDFMaster Diff Report`, `File A: ${files[0].name}`, `File B: ${files[1].name}`, ''];
          let diffs = 0;
          for (let i = 0; i < total; i++) {
            const a = (left[i] ?? '[Missing page]').trim();
            const b = (right[i] ?? '[Missing page]').trim();
            if (a !== b) {
              diffs++;
              lines.push(`--- Page ${i + 1} ---`, `A: ${a}`, `B: ${b}`, '');
            }
          }
          lines.push(`Summary: ${diffs} of ${total} pages have text differences.`);
          blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
          outName = 'comparison_report.txt';
          info = `${diffs} page(s) differed out of ${total}`;
        } else {
          const pages = await extractText(files[0]);
          if (active === 'pdftxt') {
            blob = new Blob([pages.map((p, i) => `=== Page ${i + 1} ===\n${p}`).join('\n\n')], { type: 'text/plain;charset=utf-8' });
            outName = `${files[0].name.replace(/\.pdf$/i, '')}.txt`;
          } else {
            const html = `<!doctype html><html><head><meta charset="utf-8"><title>${files[0].name}</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:860px;margin:40px auto;padding:0 20px}section{border-bottom:1px solid #e5e7eb;padding:20px 0}</style></head><body>${pages
              .map((p, i) => `<section><h3>Page ${i + 1}</h3><p>${p.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))}</p></section>`)
              .join('')}</body></html>`;
            blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            outName = `${files[0].name.replace(/\.pdf$/i, '')}.html`;
          }
          info = `${pages.length} pages extracted • ${formatBytes(blob.size)}`;
        }
      } else {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const count = src.getPageCount();
        let out = src;

        if (active === 'extract') {
          const ids = parseRanges(range, count);
          if (!ids.length) throw new Error('Select at least one page to extract.');
          out = await PDFDocument.create();
          const copied = await out.copyPages(src, ids);
          copied.forEach((p) => out.addPage(p));
        } else if (active === 'delete') {
          const remove = new Set(parseRanges(range, count));
          if (remove.size >= count) throw new Error('Cannot delete all pages from the PDF.');
          out = await PDFDocument.create();
          const keep = src.getPageIndices().filter((i) => !remove.has(i));
          const copied = await out.copyPages(src, keep);
          copied.forEach((p) => out.addPage(p));
        } else if (active === 'reorder') {
          out = await PDFDocument.create();
          const indices = pageThumbs.map((p) => p.index);
          const copied = await out.copyPages(src, indices);
          copied.forEach((p, idx) => {
            const rot = pageThumbs[idx]?.rotation || 0;
            if (rot) p.setRotation(degrees((p.getRotation().angle + rot) % 360));
            out.addPage(p);
          });
        } else if (active === 'reverse') {
          out = await PDFDocument.create();
          const copied = await out.copyPages(src, src.getPageIndices().reverse());
          copied.forEach((p) => out.addPage(p));
        } else if (active === 'blank') {
          src.addPage();
        } else if (active === 'crop') {
          const margin = Math.max(0, Math.min(200, Number(cropMargin) || 0));
          src.getPages().forEach((p) => {
            const { width, height } = p.getSize();
            const m = Math.min(margin, (Math.min(width, height) - 1) / 2);
            p.setCropBox(m, m, width - 2 * m, height - 2 * m);
          });
        } else if (active === 'metadata') {
          src.setTitle('');
          src.setAuthor('');
          src.setSubject('');
          src.setKeywords([]);
          src.setProducer('');
          src.setCreator('');
        } else if (active === 'rotate') {
          const turn = Number(angle);
          src.getPages().forEach((p, idx) => {
            const individual = pageThumbs[idx]?.rotation || 0;
            p.setRotation(degrees((p.getRotation().angle + turn + individual) % 360));
          });
        } else if (active === 'watermark') {
          const font = await src.embedFont(StandardFonts.HelveticaBold);
          const sz = Number(fontSize) || 42;
          for (const p of src.getPages()) {
            const { width, height } = p.getSize();
            const opts =
              watermarkPos === 'footer'
                ? { x: width * 0.1, y: 24, size: Math.min(sz, 22), rotate: degrees(0) }
                : watermarkPos === 'center'
                ? { x: width * 0.15, y: height * 0.5, size: sz, rotate: degrees(0) }
                : { x: width * 0.14, y: height * 0.45, size: sz, rotate: degrees(-35) };
            p.drawText(watermark || 'PDFMaster', { ...opts, font, color: rgb(0.85, 0.15, 0.15), opacity: 0.25 });
          }
        } else if (active === 'numbers') {
          const font = await src.embedFont(StandardFonts.Helvetica);
          src.getPages().forEach((p, i) => {
            const { width, height } = p.getSize();
            const x = numPos.includes('right') ? width - 65 : numPos.includes('left') ? 32 : width / 2 - 18;
            const y = numPos.startsWith('top') ? height - 26 : 20;
            p.drawText(`${i + 1} / ${count}`, { x, y, size: 10, font, color: rgb(0.3, 0.3, 0.35) });
          });
        } else if (active === 'info') {
          const p0 = src.getPage(0).getSize();
          const details = [
            `File: ${files[0].name}`,
            `Size: ${formatBytes(files[0].size)}`,
            `Total Pages: ${count}`,
            `Page 1 Dimensions: ${Math.round(p0.width)} x ${Math.round(p0.height)} pt`,
            `Title: ${src.getTitle() || '(none)'}`,
            `Author: ${src.getAuthor() || '(none)'}`,
          ].join('\n');
          blob = new Blob([details], { type: 'text/plain;charset=utf-8' });
          outName = `${files[0].name.replace(/\.pdf$/i, '')}_info.txt`;
          info = `${count} pages • ${Math.round(p0.width)}×${Math.round(p0.height)} pt`;
        }

        if (!blob) {
          const bytes = await out.save({ useObjectStreams: true });
          blob = new Blob([bytes], { type: 'application/pdf' });
          outName = `${active}_${files[0].name}`;
          info = `Ready • ${formatBytes(blob.size)}`;
        }
      }

      setProgress(100);
      triggerDownload(blob, outName);
      setOutputFile({ blob, name: outName, info });
    } catch (e) {
      setErrorMsg(t.error + (e?.message || 'Unknown error'));
    } finally {
      setBusy(false);
    }
  }

  async function startPremiumCheckout(plan) {
    setPaymentBusy(true);
    setPaymentMessage('');
    try {
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('Razorpay checkout could not load.'));
          document.body.appendChild(script);
        });
      }
      const orderRes = await fetch(`${API_BASE}/api/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order.error || 'Could not create order.');
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'PDFMaster',
        description: plan === 'pro' ? 'PDFMaster Pro' : 'PDFMaster Plus',
        order_id: order.orderId,
        handler: async (response) => {
          const verifyRes = await fetch(`${API_BASE}/api/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...response, plan }),
          });
          const verified = await verifyRes.json();
          if (!verifyRes.ok || !verified.verified) throw new Error(verified.error || 'Verification failed.');
          setPremiumActive(true);
          setPaymentMessage('Payment verified for this browser session.');
        },
        theme: { color: '#e5322d' },
      });
      checkout.open();
    } catch (e) {
      setPaymentMessage(e.message || 'Payment setup error.');
    } finally {
      setPaymentBusy(false);
    }
  }

  return (
    <div className="app">
      <header className="top">
        <a
          className="brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setView('home');
          }}
        >
          <span className="brand-icon">P</span> PDF<span>Master</span>
        </a>
        <nav>
          <a
            href="#tools"
            onClick={(e) => {
              e.preventDefault();
              setView('home');
            }}
          >
            {t.all}
          </a>
          <a href="#premium">Premium</a>
          <button className="lang" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            {t.language}
          </button>
        </nav>
      </header>

      {view === 'home' ? (
        <main id="top">
          <section className="hero">
            <div className="eyebrow">✦ {t.tag}</div>
            <h1>{t.headline}</h1>
            <p>{t.sub}</p>
            <div className="hero-badges">
              <span>🔒 100% Local & Private</span>
              <span>⚡ Visual Page Thumbnails</span>
              <span>🆓 No Upload Limits</span>
            </div>
          </section>

          <section id="tools" className="tools-section">
            <div className="filter-bar">
              <div className="cat-tabs">
                {CATEGORIES.map(([id, enLabel, hiLabel]) => (
                  <button
                    key={id}
                    className={`cat-tab ${category === id ? 'active' : ''}`}
                    onClick={() => setCategory(id)}
                  >
                    {lang === 'hi' ? hiLabel : enLabel}
                  </button>
                ))}
              </div>
              <label className="tool-search">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={lang === 'hi' ? 'PDF टूल खोजें...' : 'Search PDF tools...'}
                />
              </label>
            </div>

            <div className="tool-grid">
              {visibleTools.map((tool) => (
                <button key={tool[0]} className="tool-card" onClick={() => openTool(tool[0])}>
                  {tool[8] && <span className="tool-badge">{tool[8]}</span>}
                  <span className="tool-icon" style={{ background: tool[6], color: tool[7] }}>
                    {tool[3]}
                  </span>
                  <strong>{lang === 'hi' ? tool[4] : tool[1]}</strong>
                  <small>{tool[2]}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="monetize-section" id="premium">
            <div className="section-head">
              <div>
                <div className="eyebrow">PLANS & PRICING</div>
                <h2>Upgrade your PDF productivity</h2>
              </div>
            </div>
            <div className="plan-grid">
              <article className="plan-card">
                <span className="plan-label">FREE</span>
                <h3>Free</h3>
                <p className="plan-price">
                  ₹0 <small>/ forever</small>
                </p>
                <ul>
                  <li>All 21 browser-based PDF tools</li>
                  <li>Visual page organizer & thumbnails</li>
                  <li>100% client-side privacy</li>
                </ul>
              </article>
              <article className="plan-card featured">
                <span className="plan-label">POPULAR</span>
                <h3>PDFMaster Plus</h3>
                <p className="plan-price">
                  ₹49 <small>/ month</small>
                </p>
                <ul>
                  <li>Ad-free workspace experience</li>
                  <li>Priority batch processing</li>
                  <li>Razorpay checkout integration</li>
                </ul>
                <button
                  className="premium-btn"
                  disabled={paymentBusy || premiumActive}
                  onClick={() => startPremiumCheckout('plus')}
                >
                  {paymentBusy ? 'Please wait…' : premiumActive ? 'Active' : 'Upgrade to Plus'}
                </button>
              </article>
              <article className="plan-card">
                <span className="plan-label">PRO</span>
                <h3>PDFMaster Pro</h3>
                <p className="plan-price">
                  ₹99 <small>/ month</small>
                </p>
                <ul>
                  <li>Full commercial workflow suite</li>
                  <li>Custom watermark & branding presets</li>
                  <li>Dedicated support</li>
                </ul>
                <button
                  className="premium-btn secondary"
                  disabled={paymentBusy || premiumActive}
                  onClick={() => startPremiumCheckout('pro')}
                >
                  {paymentBusy ? 'Please wait…' : premiumActive ? 'Active' : 'Upgrade to Pro'}
                </button>
              </article>
            </div>
            {paymentMessage && <div className="notice">{paymentMessage}</div>}
            <div className="ad-area">
              {ADSENSE_CLIENT && ADSENSE_SLOT ? (
                <ins
                  className="adsbygoogle"
                  style={{ display: 'block' }}
                  data-ad-client={ADSENSE_CLIENT}
                  data-ad-slot={ADSENSE_SLOT}
                  data-ad-format="auto"
                  data-full-width-responsive="true"
                />
              ) : (
                <small>Advertisement Slot (Configure VITE_ADSENSE_CLIENT & VITE_ADSENSE_SLOT in .env)</small>
              )}
            </div>
          </section>
        </main>
      ) : (
        <main className="workspace-wrap">
          <div className="back-bar">
            <button className="back-btn" onClick={() => setView('home')}>
              ← {t.back}
            </button>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              🔒 {lang === 'hi' ? 'फाइलें केवल आपके ब्राउज़र में प्रोसेस होती हैं' : 'Processed locally in your browser'}
            </span>
          </div>

          <div className="workspace-header">
            <h1>{lang === 'hi' ? selectedTool[4] : selectedTool[1]}</h1>
            <p>{selectedTool[2]}</p>
          </div>

          {!files.length ? (
            <div
              className={`dropzone ${drag ? 'drag' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                handleFilesAdded(e.dataTransfer.files);
              }}
            >
              <label className="upload-btn">
                <span>+</span> {t.select}
                <input
                  type="file"
                  accept={fileAccept}
                  multiple={isMulti}
                  onChange={(e) => handleFilesAdded(e.target.files)}
                />
              </label>
              <p>{t.drop}</p>
              <small>
                {active === 'jpgpdf' ? 'JPG, PNG images' : 'PDF documents'} •{' '}
                {isMulti ? 'Select multiple files' : 'Single PDF file'}
              </small>
            </div>
          ) : (
            <div className="stage-layout">
              <div className="stage-main">
                <div className="stage-topbar">
                  <span>
                    {files.length === 1
                      ? `${files[0].name} (${formatBytes(files[0].size)})`
                      : `${files.length} files selected`}
                  </span>
                  <div className="mini-actions">
                    {isMulti && (
                      <label className="add-more-btn">
                        + Add more
                        <input
                          type="file"
                          accept={fileAccept}
                          multiple
                          onChange={(e) => handleFilesAdded(e.target.files, true)}
                        />
                      </label>
                    )}
                    <button
                      className="mini-btn"
                      onClick={() => {
                        setFiles([]);
                        setPageThumbs([]);
                        setOutputFile(null);
                        setErrorMsg('');
                      }}
                    >
                      Change file
                    </button>
                  </div>
                </div>

                {active === 'editor' ? (
                  <div>
                    <div className="editor-toolstrip" aria-label="PDF editing tools">
                      {[['text','Text'],['highlight','Highlight'],['whiteout','Whiteout'],['shape','Rectangle']].map(([mode,label]) => (
                        <button key={mode} type="button" className={`mini-btn ${editorMode === mode ? 'active-editor-tool' : ''}`} onClick={() => setEditorMode(mode)}>{label}</button>
                      ))}
                      <label className="mini-btn editor-upload-tool">Image / Signature<input type="file" accept="image/png,image/jpeg" onChange={handleAddEditorImage} /></label>
                      <button type="button" className="mini-btn" disabled={!editorMarks.length} onClick={() => { setEditorMarks(items => items.slice(0,-1)); setEditorSelectedId(null); }}>Undo</button>
                      <button type="button" className="mini-btn" disabled={!editorSelectedId} onClick={deleteSelectedEditorMark}>Delete selected</button>
                      <button type="button" className="mini-btn" disabled={!editorMarks.length} onClick={() => { setEditorMarks([]); setEditorSelectedId(null); }}>Clear all</button>
                    </div>
                    <p className="editor-hint">Select a tool and click the page to add it. Drag any placed item to reposition it; select it and use Delete selected to remove it.</p>
                    <div className="editor-toolbar">
                      <label className="field" style={{ marginTop: 0 }}>
                        {lang === 'hi' ? 'टेक्स्ट लिखें (पेज पर क्लिक करके लगाएँ)' : 'Text to place (click page below)'}
                        <input
                          value={editorText}
                          onChange={(e) => setEditorText(e.target.value)}
                          placeholder="Type text here..."
                        />
                      </label>
                      <div className="editor-controls">
                        <label>
                          Size
                          <input
                            type="number"
                            min="8"
                            max="72"
                            value={editorFontSize}
                            onChange={(e) => setEditorFontSize(Number(e.target.value))}
                          />
                        </label>
                        <label>
                          Color
                          <input
                            type="color"
                            value={editorColor}
                            onChange={(e) => setEditorColor(e.target.value)}
                          />
                        </label>
                        <label className="mini-btn" style={{ cursor: 'pointer' }}>
                          + Image / Sign
                          <input type="file" accept="image/png,image/jpeg" style={{ display: 'none' }} onChange={handleAddEditorImage} />
                        </label>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <button
                        className="mini-btn"
                        disabled={editorPage <= 1}
                        onClick={() => setEditorPage((p) => Math.max(1, p - 1))}
                      >
                        ← Prev
                      </button>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>
                        Page {editorPage} of {editorPageCount || 1}
                      </span>
                      <button
                        className="mini-btn"
                        disabled={editorPage >= editorPageCount}
                        onClick={() => setEditorPage((p) => Math.min(editorPageCount, p + 1))}
                      >
                        Next →
                      </button>
                    </div>

                    <div
                      className="editor-canvas-wrap"
                      style={{ width: editorViewport ? editorViewport.width : '100%', maxWidth: '100%' }}
                      onClick={addEditorMarkAt}
                      onPointerMove={handleEditorPointerMove}
                      onPointerUp={handleEditorPointerUp}
                      onPointerCancel={handleEditorPointerUp}
                    >
                      <canvas ref={editorCanvasRef} className="editor-canvas" />
                      {editorViewport &&
                        editorMarks
                          .filter((m) => m.page === editorPage)
                          .map((m) => (
                            <span
                              key={m.id}
                              className={`editor-mark ${editorSelectedId === m.id ? 'selected' : ''}`}
                              style={{
                                left: `${m.x * 100}%`,
                                top: `${m.y * 100}%`,
                                fontSize: `${m.fontSize}px`,
                                color: m.color,
                                width: ['whiteout','highlight','shape'].includes(m.type) ? (m.type === 'shape' ? 150 : 170) : undefined,
                                height: ['whiteout','highlight','shape'].includes(m.type) ? (m.type === 'shape' ? 70 : 34) : undefined,
                                background: m.type === 'whiteout' ? '#fff' : m.type === 'highlight' ? 'rgba(255,235,59,.45)' : m.type === 'shape' ? 'rgba(37,99,235,.08)' : undefined,
                                border: m.type === 'shape' ? '2px solid #2563eb' : undefined,
                              }}
                              onPointerDown={(e) => handleEditorMarkPointerDown(e, m)}
                              title="Drag to move; select and use Delete selected to remove"
                            >
                              {m.type === 'image' ? (
                                <img src={m.dataUrl} width={m.imgWidth} alt="Added image or signature" draggable="false" />
                              ) : m.type === 'text' ? m.text : ''}
                            </span>
                          ))}
                      {editorLoading && <div style={{ padding: 20, textAlign: 'center' }}>Rendering page…</div>}
                    </div>
                  </div>
                ) : thumbsLoading ? (
                  <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', fontWeight: 700 }}>
                    Generating visual page previews…
                  </div>
                ) : (
                  <div className="thumb-grid">
                    {pageThumbs.map((item, idx) => {
                      const isSelectable = ['extract', 'delete'].includes(active);
                      const cardClass = [
                        'thumb-card',
                        isSelectable ? 'clickable' : '',
                        active === 'extract' && item.selected ? 'selected' : '',
                        active === 'delete' && item.selected ? 'deleted' : '',
                      ].join(' ');

                      return (
                        <div
                          key={item.id}
                          className={cardClass}
                          onClick={() => isSelectable && toggleThumbSelect(idx)}
                        >
                          {isSelectable && <span className="thumb-check">{item.selected ? '✓' : ''}</span>}
                          <div className="thumb-img-box">
                            {item.dataUrl ? (
                              <img
                                src={item.dataUrl}
                                alt=""
                                style={{
                                  transform: `rotate(${(item.rotation || 0) + (active === 'rotate' ? Number(angle) : 0)}deg)`,
                                }}
                              />
                            ) : (
                              <span style={{ fontSize: 12, color: '#94a3b8' }}>Page {item.pageNum}</span>
                            )}
                          </div>
                          <div className="thumb-label">
                            {item.name
                              ? `${item.name}${item.pageCount ? ` (${item.pageCount}p)` : ''}`
                              : `Page ${item.pageNum}`}
                          </div>
                          {['merge', 'reorder', 'jpgpdf', 'rotate'].includes(active) && (
                            <div className="thumb-controls" onClick={(e) => e.stopPropagation()}>
                              {['merge', 'reorder', 'jpgpdf'].includes(active) && (
                                <>
                                  <button disabled={idx === 0} onClick={() => moveThumb(idx, -1)} title="Move left">
                                    ←
                                  </button>
                                  <button
                                    disabled={idx === pageThumbs.length - 1}
                                    onClick={() => moveThumb(idx, 1)}
                                    title="Move right"
                                  >
                                    →
                                  </button>
                                </>
                              )}
                              {['merge', 'reorder', 'rotate'].includes(active) && (
                                <button onClick={() => rotateThumb(idx)} title="Rotate 90°">
                                  ↻
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <aside className="stage-sidebar">
                <h3>{lang === 'hi' ? selectedTool[4] : selectedTool[1]}</h3>

                {['extract', 'delete'].includes(active) && (
                  <>
                    <div className="info-box">
                      {active === 'extract'
                        ? 'Click page thumbnails on the left to select pages to keep, or type page numbers below.'
                        : 'Click page thumbnails on the left to mark pages for deletion, or type page numbers below.'}
                    </div>
                    <label className="field">
                      Pages (e.g. 1-3, 5)
                      <input value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3, 5" />
                    </label>
                  </>
                )}

                {active === 'compress' && (
                  <>
                    <label className="field">
                      Compression Level
                      <select value={compressLevel} onChange={(e) => setCompressLevel(e.target.value)}>
                        <option value="extreme">Extreme Compression (Smallest size)</option>
                        <option value="recommended">Recommended Compression (Good quality)</option>
                        <option value="less">Less Compression (High quality)</option>
                      </select>
                    </label>
                    <div className="info-box">
                      Recommended balances sharpness and file size reduction for email and web uploads.
                    </div>
                  </>
                )}

                {active === 'rotate' && (
                  <label className="field">
                    Rotate All Pages By
                    <select value={angle} onChange={(e) => setAngle(e.target.value)}>
                      <option value="90">90° Clockwise</option>
                      <option value="180">180°</option>
                      <option value="270">270° (90° Counter-clockwise)</option>
                    </select>
                  </label>
                )}

                {active === 'pdfjpg' && (
                  <>
                    <label className="field">
                      Image Quality
                      <select value={quality} onChange={(e) => setQuality(e.target.value)}>
                        <option value="0.65">Standard (65%)</option>
                        <option value="0.85">High (85%)</option>
                        <option value="0.95">Maximum (95%)</option>
                      </select>
                    </label>
                    <label className="field">
                      Resolution (DPI Scale)
                      <select value={jpgScale} onChange={(e) => setJpgScale(e.target.value)}>
                        <option value="1">Normal (72 DPI)</option>
                        <option value="1.5">High (150 DPI)</option>
                        <option value="2">Ultra (300 DPI)</option>
                      </select>
                    </label>
                  </>
                )}

                {active === 'jpgpdf' && (
                  <>
                    <label className="field">
                      Page Orientation
                      <select value={imgOrientation} onChange={(e) => setImgOrientation(e.target.value)}>
                        <option value="fit">Fit to Image Size</option>
                        <option value="portrait">A4 Portrait</option>
                        <option value="landscape">A4 Landscape</option>
                      </select>
                    </label>
                    <label className="field">
                      Margin (px)
                      <select value={imgMargin} onChange={(e) => setImgMargin(e.target.value)}>
                        <option value="0">No margin</option>
                        <option value="20">Small margin</option>
                        <option value="45">Large margin</option>
                      </select>
                    </label>
                  </>
                )}

                {active === 'watermark' && (
                  <>
                    <label className="field">
                      Watermark Text
                      <input value={watermark} onChange={(e) => setWatermark(e.target.value)} />
                    </label>
                    <label className="field">
                      Position
                      <select value={watermarkPos} onChange={(e) => setWatermarkPos(e.target.value)}>
                        <option value="diagonal">Diagonal Across Page</option>
                        <option value="center">Center Horizontal</option>
                        <option value="footer">Bottom Footer</option>
                      </select>
                    </label>
                    <label className="field">
                      Font Size
                      <input type="number" min="12" max="96" value={fontSize} onChange={(e) => setFontSize(e.target.value)} />
                    </label>
                  </>
                )}

                {active === 'numbers' && (
                  <label className="field">
                    Number Position
                    <select value={numPos} onChange={(e) => setNumPos(e.target.value)}>
                      <option value="bottom-center">Bottom Center</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-right">Top Right</option>
                    </select>
                  </label>
                )}

                {active === 'crop' && (
                  <label className="field">
                    Trim Margin (points)
                    <input type="number" min="0" max="200" value={cropMargin} onChange={(e) => setCropMargin(e.target.value)} />
                  </label>
                )}

                {active === 'editor' && (
                  <div className="info-box">
                    {editorMarks.length} item(s) on this PDF. {editorSelectedId ? 'One item is selected — drag it on the page or delete it.' : 'Select an item on the page to move or delete it.'}
                  </div>
                )}

                {['merge', 'split', 'reorder', 'reverse', 'blank', 'metadata', 'compare', 'pdftxt', 'pdfhtml', 'info', 'pdfpng'].includes(active) && (
                  <div className="info-box">
                    {active === 'merge' && 'Use ← → arrows on cards to arrange the exact file merge order.'}
                    {active === 'reorder' && 'Use ← → arrows on page thumbnails to set the new page order.'}
                    {active === 'split' && 'All pages will be extracted into separate PDFs inside a single ZIP file.'}
                    {active === 'compare' && 'Upload exactly 2 PDFs to generate a page-by-page text diff report.'}
                    {active === 'metadata' && 'Removes Title, Author, Subject, Keywords, Creator, and Producer fields.'}
                    {active === 'reverse' && 'Reverses the page sequence from last page to first page.'}
                    {active === 'blank' && 'Appends one blank page at the end of your PDF.'}
                    {active === 'info' && 'Generates a detailed TXT inspection report of your PDF.'}
                    {active === 'pdfpng' && 'Exports every page as a lossless PNG inside a ZIP archive.'}
                    {['pdftxt', 'pdfhtml'].includes(active) && 'Extracts selectable text from all pages.'}
                  </div>
                )}

                <button
                  className="process-btn"
                  disabled={busy}
                  onClick={active === 'editor' ? saveEditedPdf : processTask}
                >
                  {busy ? t.working : t.run} <span>→</span>
                </button>

                {busy && (
                  <div className="progress-wrap">
                    <div className="progress-bar" style={{ width: `${progress}%` }} />
                  </div>
                )}

                {errorMsg && <div className="notice">{errorMsg}</div>}

                {outputFile && (
                  <div className="result-card">
                    <h4>✓ {lang === 'hi' ? 'फाइल तैयार है!' : 'Your file is ready!'}</h4>
                    <p>{outputFile.info}</p>
                    <button
                      className="download-again-btn"
                      onClick={() => triggerDownload(outputFile.blob, outputFile.name)}
                    >
                      ↓ {t.downloadAgain}
                    </button>
                  </div>
                )}
              </aside>
            </div>
          )}
        </main>
      )}

      <footer>
        <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); setView('home'); }}>
          <span className="brand-icon">P</span> PDF<span>Master</span>
        </a>
        <p>{t.footer}</p>
        <small>© {new Date().getFullYear()} PDFMaster</small>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
