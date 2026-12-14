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
