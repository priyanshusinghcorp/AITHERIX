// Zero-dependency file generators (PDF 1.4, ZIP STORE+CRC32, and text/code formats)
// designed for Cloudflare Workers.

import { safeName } from './utils.js';

const encoder = new TextEncoder();

const EXT_MIME_MAP = {
  pdf: 'application/pdf',
  zip: 'application/zip',
  txt: 'text/plain; charset=utf-8',
  log: 'text/plain; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  markdown: 'text/markdown; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  tsv: 'text/tab-separated-values; charset=utf-8',
  json: 'application/json; charset=utf-8',
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  cjs: 'application/javascript; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  svg: 'image/svg+xml; charset=utf-8',
  sql: 'application/sql; charset=utf-8',
  ts: 'text/plain; charset=utf-8',
  tsx: 'text/plain; charset=utf-8',
  jsx: 'text/plain; charset=utf-8',
  py: 'text/plain; charset=utf-8',
  java: 'text/plain; charset=utf-8',
  c: 'text/plain; charset=utf-8',
  cpp: 'text/plain; charset=utf-8',
  h: 'text/plain; charset=utf-8',
  hpp: 'text/plain; charset=utf-8',
  cs: 'text/plain; charset=utf-8',
  go: 'text/plain; charset=utf-8',
  rs: 'text/plain; charset=utf-8',
  rb: 'text/plain; charset=utf-8',
  php: 'text/plain; charset=utf-8',
  sh: 'text/plain; charset=utf-8',
  yaml: 'text/plain; charset=utf-8',
  yml: 'text/plain; charset=utf-8',
  toml: 'text/plain; charset=utf-8',
  ini: 'text/plain; charset=utf-8',
  env: 'text/plain; charset=utf-8',
  bat: 'text/plain; charset=utf-8',
  ps1: 'text/plain; charset=utf-8',
  scss: 'text/css; charset=utf-8',
  less: 'text/css; charset=utf-8',
  vue: 'text/plain; charset=utf-8',
  svelte: 'text/plain; charset=utf-8',
  astro: 'text/plain; charset=utf-8',
  conf: 'text/plain; charset=utf-8',
  cfg: 'text/plain; charset=utf-8',
  gitignore: 'text/plain; charset=utf-8',
};

const ALLOWED_CONTENT_TYPE_RE = /^(application\/(pdf|zip|json|xml|javascript|sql)|text\/(plain|markdown|html|css|javascript|csv|tab-separated-values|xml)|image\/svg\+xml)(\s*;\s*charset=utf-8)?$/i;

export function getExtension(filename) {
  const clean = String(filename || '').trim().toLowerCase();
  const idx = clean.lastIndexOf('.');
  if (idx === -1 || idx === clean.length - 1) return '';
  return clean.slice(idx + 1).replace(/[^a-z0-9]/g, '');
}

export function getMimeTypeForFile(name, explicitType = '') {
  const cleanedExplicit = String(explicitType || '').replace(/[\r\n]/g, '').trim();
  if (cleanedExplicit && ALLOWED_CONTENT_TYPE_RE.test(cleanedExplicit)) {
    return cleanedExplicit;
  }
  const ext = getExtension(name);
  return EXT_MIME_MAP[ext] || 'text/plain; charset=utf-8';
}

export function sanitizeArchivePath(rawPath, fallback = 'file.txt') {
  const normalized = String(rawPath || '')
    .replace(/\\/g, '/')
    .replace(/[\r\n\0-\x1f]/g, '')
    .trim();
  const parts = normalized
    .split('/')
    .map(p => p.trim())
    .filter(p => p && p !== '.' && p !== '..')
    .map(p => p.replace(/[:*?"<>|]/g, '_').slice(0, 80));
  return parts.length ? parts.join('/').slice(0, 200) : safeName(fallback);
}

// CRC32 & ZIP (STORE method, UTF-8 filenames) 

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let crc = 0xffffffff;
  for (let i = 0; i < arr.length; i++) {
    crc = CRC_TABLE[(crc ^ arr[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosTimestamp(date = new Date()) {
  const year = Math.max(1980, date.getUTCFullYear());
  const dosDate = ((year - 1980) << 9) | ((date.getUTCMonth() + 1) << 5) | date.getUTCDate();
  const dosTime = (date.getUTCHours() << 11) | (date.getUTCMinutes() << 5) | Math.floor(date.getUTCSeconds() / 2);
  return { dosTime, dosDate };
}

function concatUint8Arrays(chunks) {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

export function generateZipBytes(entries) {
  const list = Array.isArray(entries) ? entries : [];
  if (!list.length) {
    throw new Error('At least one file is required to build a ZIP archive.');
  }

  const localChunks = [];
  const centralChunks = [];
  const seenNames = new Set();
  const { dosTime, dosDate } = dosTimestamp();
  let offset = 0;
  let fileCount = 0;

  for (let i = 0; i < list.length; i++) {
    const raw = list[i] || {};
    let entryPath = sanitizeArchivePath(raw.name || `file-${i + 1}.txt`, `file-${i + 1}.txt`);
    if (seenNames.has(entryPath.toLowerCase())) {
      const dot = entryPath.lastIndexOf('.');
      const base = dot > 0 ? entryPath.slice(0, dot) : entryPath;
      const ext = dot > 0 ? entryPath.slice(dot) : '';
      let n = 2;
      while (seenNames.has(`${base}-${n}${ext}`.toLowerCase())) n++;
      entryPath = `${base}-${n}${ext}`;
    }
    seenNames.add(entryPath.toLowerCase());

    const nameBytes = encoder.encode(entryPath);
    const dataBytes = raw.content instanceof Uint8Array
      ? raw.content
      : encoder.encode(String(raw.content ?? ''));
    const checksum = crc32(dataBytes);
    const size = dataBytes.byteLength;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature PK\x03\x04
    lv.setUint16(4, 20, true);         // version needed (2.0)
    lv.setUint16(6, 0x0800, true);     // flags: UTF-8 filename
    lv.setUint16(8, 0, true);          // method: STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);      // compressed size
    lv.setUint32(22, size, true);      // uncompressed size
    lv.setUint16(26, nameBytes.byteLength, true);
    lv.setUint16(28, 0, true);         // extra length

    localChunks.push(localHeader, nameBytes, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // signature PK\x01\x02
    cv.setUint16(4, 20, true);         // version made by
    cv.setUint16(6, 20, true);         // version needed
    cv.setUint16(8, 0x0800, true);     // flags: UTF-8 filename
    cv.setUint16(10, 0, true);         // method: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.byteLength, true);
    cv.setUint16(30, 0, true);         // extra length
    cv.setUint16(32, 0, true);         // comment length
    cv.setUint16(34, 0, true);         // disk number
    cv.setUint16(36, 0, true);         // internal attrs
    cv.setUint32(38, 0, true);         // external attrs
    cv.setUint32(42, offset, true);    // relative offset of local header

    centralChunks.push(centralHeader, nameBytes);

    offset += localHeader.byteLength + nameBytes.byteLength + dataBytes.byteLength;
    fileCount++;
  }

  const centralDir = concatUint8Arrays(centralChunks);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);        // signature PK\x05\x06
  ev.setUint16(4, 0, true);                 // disk number
  ev.setUint16(6, 0, true);                 // central dir start disk
  ev.setUint16(8, fileCount, true);         // entries on this disk
  ev.setUint16(10, fileCount, true);        // total entries
  ev.setUint32(12, centralDir.byteLength, true);
  ev.setUint32(16, offset, true);           // central dir offset
  ev.setUint16(20, 0, true);                // comment length

  return concatUint8Arrays([...localChunks, centralDir, eocd]);
}

// ZIP reader (STORE + DEFLATE via Web Streams DecompressionStream)
const ZIP_BINARY_EXT_RE = /\.(png|jpe?g|gif|webp|ico|bmp|tiff?|mp[34]|wav|ogg|webm|mov|avi|pdf|zip|gz|tar|rar|7z|woff2?|ttf|otf|eot|exe|dll|so|dylib|bin|class|pyc|db|sqlite3?)$/i;

async function inflateRawBytes(compressedBytes, maxBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DEFLATE decompression is not available in this runtime.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const writePromise = writer.write(compressedBytes).then(() => writer.close());
  const reader = ds.readable.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error('Entry exceeds decompression limit.');
      }
      chunks.push(value);
    }
    await writePromise;
  } catch (err) {
    await writer.abort(err).catch(() => {});
    throw err;
  }
  return concatUint8Arrays(chunks);
}

function looksBinaryBytes(bytes) {
  const sampleLen = Math.min(bytes.byteLength, 2048);
  let suspicious = 0;
  for (let i = 0; i < sampleLen; i++) {
    const b = bytes[i];
    if (b === 0) return true;
    if (b < 0x09 || (b > 0x0d && b < 0x20)) suspicious++;
  }
  return sampleLen > 0 && suspicious / sampleLen > 0.12;
}

export async function extractZipEntries(inputBytes, {
  maxEntries = 60,
  maxEntryBytes = 400 * 1024,
  maxTotalBytes = 2 * 1024 * 1024,
} = {}) {
  const bytes = inputBytes instanceof Uint8Array ? inputBytes : new Uint8Array(inputBytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: false });

  // Locate End of Central Directory (PK\x05\x06) scanning backward from EOF.
  let eocdOffset = -1;
  const minEocd = Math.max(0, bytes.byteLength - 65557);
  for (let i = bytes.byteLength - 22; i >= minEocd; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Not a valid ZIP archive (missing end-of-central-directory record).');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const entries = [];
  let cursor = cdOffset;
  let totalReadBytes = 0;
  let skippedBinary = 0;
  let truncated = false;

  for (let i = 0; i < totalEntries; i++) {
    if (cursor + 46 > bytes.byteLength) break;
    if (view.getUint32(cursor, true) !== 0x02014b50) break;

    const method = view.getUint16(cursor + 10, true);
    const compSize = view.getUint32(cursor + 20, true);
    const uncompSize = view.getUint32(cursor + 24, true);
    const nameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);

    const rawName = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
    cursor += 46 + nameLen + extraLen + commentLen;

    // Skip directories and macOS metadata junk.
    if (!rawName || rawName.endsWith('/') || rawName.startsWith('__MACOSX/') || rawName.endsWith('/.DS_Store') || rawName === '.DS_Store') {
      continue;
    }
    const cleanPath = sanitizeArchivePath(rawName, `entry-${i + 1}.txt`);
    if (entries.length >= maxEntries) {
      truncated = true;
      continue;
    }
    if (ZIP_BINARY_EXT_RE.test(cleanPath) || uncompSize > maxEntryBytes) {
      skippedBinary++;
      entries.push({ name: cleanPath, content: '', size: uncompSize, binary: true, skipped: uncompSize > maxEntryBytes ? 'too_large' : 'binary' });
      continue;
    }
    if (totalReadBytes + uncompSize > maxTotalBytes) {
      truncated = true;
      entries.push({ name: cleanPath, content: '', size: uncompSize, binary: false, skipped: 'budget' });
      continue;
    }
    if (localHeaderOffset + 30 > bytes.byteLength || view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
      continue;
    }
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > bytes.byteLength) continue;

    const compSlice = bytes.subarray(dataStart, dataEnd);
    let dataBytes = null;
    try {
      if (method === 0) {
        if (compSlice.byteLength > maxEntryBytes) {
          skippedBinary++;
          entries.push({ name: cleanPath, content: '', size: compSlice.byteLength, binary: true, skipped: 'too_large' });
          continue;
        }
        dataBytes = compSlice;
      } else if (method === 8) {
        dataBytes = await inflateRawBytes(compSlice, maxEntryBytes);
      } else {
        skippedBinary++;
        entries.push({ name: cleanPath, content: '', size: uncompSize, binary: true, skipped: `method_${method}` });
        continue;
      }
    } catch {
      skippedBinary++;
      entries.push({ name: cleanPath, content: '', size: uncompSize, binary: true, skipped: 'decompress_error' });
      continue;
    }

    if (totalReadBytes + dataBytes.byteLength > maxTotalBytes) {
      truncated = true;
      entries.push({ name: cleanPath, content: '', size: dataBytes.byteLength, binary: false, skipped: 'budget' });
      continue;
    }

    if (looksBinaryBytes(dataBytes)) {
      skippedBinary++;
      entries.push({ name: cleanPath, content: '', size: dataBytes.byteLength, binary: true, skipped: 'binary' });
      continue;
    }

    totalReadBytes += dataBytes.byteLength;
    entries.push({
      name: cleanPath,
      content: decoder.decode(dataBytes),
      size: dataBytes.byteLength,
      binary: false,
      skipped: '',
    });
  }

  return { entries, totalEntries, totalReadBytes, skippedBinary, truncated };
}

// PDF 1.4 Generator (Type1 Helvetica/Bold/Courier, multi-page)

const PDF_UNICODE_MAP = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201c': '"',
  '\u201d': '"',
  '\u2013': '-',
  '\u2014': '--',
  '\u2026': '...',
  '\u2022': '-',
  '\u00a0': ' ',
  '\u2192': '->',
  '\u2190': '<-',
  '\u2264': '<=',
  '\u2265': '>=',
  '\u2260': '!=',
  '\u00d7': 'x',
  '\u00f7': '/',
};

function sanitizePdfText(text) {
  let out = '';
  for (const ch of String(text || '')) {
    if (PDF_UNICODE_MAP[ch]) {
      out += PDF_UNICODE_MAP[ch];
      continue;
    }
    const code = ch.codePointAt(0);
    if (code === 0x09) {
      out += '  ';
    } else if (code >= 0x20 && code <= 0x7e) {
      out += ch;
    } else if (code >= 0xa1 && code <= 0xff) {
      // Latin-1 printable characters map directly to WinAnsiEncoding.
      out += ch;
    } else {
      out += '?';
    }
  }
  return out;
}

// Type1 WinAnsiEncoding expects single Latin-1 bytes, not multi-byte UTF-8.
function toLatin1Bytes(str) {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    bytes[i] = code <= 0xff ? code : 0x3f;
  }
  return bytes;
}

function escapePdfString(text) {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars) {
  const clean = sanitizePdfText(text);
  if (!clean.trim()) return [''];
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      if (word.length <= maxChars) {
        current = word;
      } else {
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
      }
      continue;
    }
    if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      if (word.length <= maxChars) {
        current = word;
      } else {
        let rest = word;
        while (rest.length > maxChars) {
          lines.push(rest.slice(0, maxChars));
          rest = rest.slice(maxChars);
        }
        current = rest;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function parsePdfLines(content, title = '') {
  const blocks = [];
  if (title && String(title).trim()) {
    blocks.push({ kind: 'title', text: String(title).trim() });
  }

  const rawLines = String(content || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let inCode = false;

  for (const line of rawLines) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode;
      if (!inCode) blocks.push({ kind: 'spacer', height: 6 });
      continue;
    }
    if (inCode) {
      const codeText = sanitizePdfText(line);
      if (codeText.length <= 86) {
        blocks.push({ kind: 'code', text: codeText });
      } else {
        for (let i = 0; i < codeText.length; i += 86) {
          blocks.push({ kind: 'code', text: codeText.slice(i, i + 86) });
        }
      }
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      blocks.push({ kind: 'spacer', height: 8 });
      continue;
    }
    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push({ kind: 'rule' });
      continue;
    }
    const stripInlineMd = s => s
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1$2')
      .replace(/`([^`]+)`/g, '$1');
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push({ kind: level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3', text: stripInlineMd(headingMatch[2]) });
      continue;
    }
    const bulletMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({ kind: 'bullet', text: stripInlineMd(bulletMatch[1]) });
      continue;
    }
    blocks.push({ kind: 'body', text: stripInlineMd(trimmed) });
  }

  return blocks;
}

export function generatePdfBytes({ title = '', content = '' } = {}) {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 54;
  const topY = pageHeight - 54;
  const bottomY = 54;

  const blocks = parsePdfLines(content, title);
  const pages = [];
  let currentOps = [];
  let y = topY;

  const ensureSpace = needed => {
    if (y - needed < bottomY) {
      pages.push(currentOps);
      currentOps = [];
      y = topY;
    }
  };

  const drawTextLine = (font, size, x, posY, text) => {
    currentOps.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${posY.toFixed(2)} Tm (${escapePdfString(text)}) Tj ET`);
  };

  for (const block of blocks) {
    if (block.kind === 'spacer') {
      y -= block.height;
      continue;
    }
    if (block.kind === 'rule') {
      ensureSpace(14);
      currentOps.push(`0.75 w 0.75 0.78 0.82 RG ${marginX} ${(y - 4).toFixed(2)} m ${pageWidth - marginX} ${(y - 4).toFixed(2)} l S 0 0 0 RG`);
      y -= 14;
      continue;
    }
    if (block.kind === 'title') {
      const lines = wrapText(block.text, 52);
      for (const ln of lines) {
        ensureSpace(26);
        drawTextLine('F2', 18, marginX, y - 14, ln);
        y -= 24;
      }
      currentOps.push(`1 w 0.15 0.18 0.24 RG ${marginX} ${(y - 2).toFixed(2)} m ${pageWidth - marginX} ${(y - 2).toFixed(2)} l S 0 0 0 RG`);
      y -= 16;
      continue;
    }
    if (block.kind === 'h1' || block.kind === 'h2' || block.kind === 'h3') {
      const size = block.kind === 'h1' ? 15 : block.kind === 'h2' ? 13 : 11.5;
      const maxChars = block.kind === 'h1' ? 60 : block.kind === 'h2' ? 70 : 78;
      const leading = size + 6;
      y -= 6;
      const lines = wrapText(block.text, maxChars);
      for (const ln of lines) {
        ensureSpace(leading + 4);
        drawTextLine('F2', size, marginX, y - size, ln);
        y -= leading;
      }
      y -= 4;
      continue;
    }
    if (block.kind === 'code') {
      ensureSpace(14);
      drawTextLine('F3', 9, marginX + 10, y - 9, block.text);
      y -= 12.5;
      continue;
    }
    if (block.kind === 'bullet') {
      const lines = wrapText(block.text, 84);
      lines.forEach((ln, idx) => {
        ensureSpace(15);
        if (idx === 0) drawTextLine('F2', 10.5, marginX + 4, y - 10, '-');
        drawTextLine('F1', 10.5, marginX + 16, y - 10, ln);
        y -= 14.5;
      });
      continue;
    }
    // Regular body paragraph
    const lines = wrapText(block.text, 88);
    for (const ln of lines) {
      ensureSpace(15);
      drawTextLine('F1', 10.5, marginX, y - 10, ln);
      y -= 14.5;
    }
  }

  if (currentOps.length || !pages.length) pages.push(currentOps);

  const totalPages = pages.length;
  // Assemble PDF objects:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Courier
  // Then pairs of (Page, ContentStream) starting at object 6.
  const objects = [];
  objects.push(''); // placeholder 1: Catalog
  objects.push(''); // placeholder 2: Pages
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');

  const pageIds = [];
  for (let i = 0; i < totalPages; i++) {
    const ops = [...pages[i]];
    const footerText = `Page ${i + 1} of ${totalPages}`;
    ops.push(`0.45 0.48 0.54 rg BT /F1 8.5 Tf 1 0 0 1 ${pageWidth - marginX - 58} 28 Tm (${escapePdfString(footerText)}) Tj ET 0 g`);
    const streamStr = ops.join('\n');
    const streamBytes = toLatin1Bytes(streamStr);

    const pageObjId = objects.length + 1;
    const contentObjId = pageObjId + 1;
    pageIds.push(`${pageObjId} 0 R`);

    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjId} 0 R >>`
    );
    objects.push(
      `<< /Length ${streamBytes.byteLength} >>\nstream\n${streamStr}\nendstream`
    );
  }

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pageIds.join(' ')}] /Count ${totalPages} >>`;

  const chunks = [];
  chunks.push(toLatin1Bytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
  const offsets = [0];
  let byteOffset = chunks[0].byteLength;

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteOffset);
    const body = toLatin1Bytes(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
    chunks.push(body);
    byteOffset += body.byteLength;
  }

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(encoder.encode(xref));

  return concatUint8Arrays(chunks);
}

// Unified File Builder

function stripSingleOuterCodeFence(text) {
  const s = String(text || '').trim();
  const m = s.match(/^```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)\r?\n?```$/);
  return m ? m[1] : String(text || '');
}

function parseZipEntriesFromText(text, fallbackName = 'content.txt') {
  const raw = String(text || '').replace(/\r\n/g, '\n');

  // Support explicit file separator markers like ---FILE: path--- or === FILE: path ===.
  // Require uppercase FILE: when there are no delimiter dashes so ordinary prose/code doesn't split.
  const markerRe = /^[ \t]*(?:(?:\/\/|#|\/\*|<!--)\s*)?(?:[-=]{3,}\s*[Ff][Ii][Ll][Ee]\s*:\s*(.+?)\s*(?:[-=]{3,}|-->|\*\/)?|FILE\s*:\s*([A-Za-z0-9_./-]+\.[A-Za-z0-9_-]+))[ \t]*$/gm;
  const matches = [...raw.matchAll(markerRe)];
  if (matches.length) {
    const entries = [];
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      const rawName = String(m[1] || m[2] || '').trim().replace(/^['"`]|['"`]$/g, '').replace(/\s*(?:[-=]{2,}|-->|\*\/)\s*$/, '').trim();
      if (!rawName) continue;
      const name = sanitizeArchivePath(rawName, `file-${i + 1}.txt`);
      const start = m.index + m[0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
      let content = raw.slice(start, end).replace(/^\n+/, '').replace(/\n+$/, '');
      content = stripSingleOuterCodeFence(content);
      entries.push({ name, content });
    }
    if (entries.length) return entries;
  }

  // 2) Support JSON-encoded [{name, content}] or {files: [...]} inside ZIP content.
  const trimmed = raw.trim();
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.files) ? parsed.files : null);
      if (arr && arr.length) {
        return arr.map((item, i) => ({
          name: sanitizeArchivePath(item?.name || item?.path || `file-${i + 1}.txt`),
          content: String(item?.content ?? ''),
        }));
      }
    } catch { /* fall through to markdown fence check */ }
  }

  // 3) Support markdown filename headings followed by fenced code blocks:
  //    ### src/index.js   or   **src/index.js**   or   `src/index.js`:
  //    ```js
  //    ...
  //    ```
  const mdFileFenceRe = /(?:^|\n)[ \t]*(?:#{1,4}\s+|\*\*|`)([A-Za-z0-9_./-]+\.[A-Za-z0-9_-]{1,12})(?:\*\*|`|:)?[ \t]*\n+```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g;
  const fenceMatches = [...raw.matchAll(mdFileFenceRe)];
  if (fenceMatches.length >= 2) {
    return fenceMatches.map((m, i) => ({
      name: sanitizeArchivePath(m[1], `file-${i + 1}.txt`),
      content: String(m[2] ?? '').replace(/\n$/, ''),
    }));
  }

  return [{ name: sanitizeArchivePath(fallbackName), content: raw }];
}

export function buildGeneratedFile({ name, content = '', format = '', contentType = '', title = '', files = null } = {}) {
  let fileName = safeName(name || 'output.txt');
  const ext = getExtension(fileName);
  const fmt = String(format || ext || 'txt').toLowerCase().replace(/^\./, '');

  if (fmt === 'pdf') {
    if (!fileName.toLowerCase().endsWith('.pdf')) fileName = safeName(`${fileName}.pdf`);
    const pdfTitle = title || fileName.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ');
    const bytes = generatePdfBytes({ title: pdfTitle, content: String(content || '') });
    return {
      name: fileName,
      contentType: 'application/pdf',
      bytes,
      size: bytes.byteLength,
      format: 'pdf',
    };
  }

  if (fmt === 'zip') {
    if (!fileName.toLowerCase().endsWith('.zip')) fileName = safeName(`${fileName}.zip`);
    const entries = Array.isArray(files) && files.length
      ? files.map((f, i) => ({
          name: sanitizeArchivePath(f?.name || `file-${i + 1}.txt`),
          content: f?.content instanceof Uint8Array ? f.content : String(f?.content ?? ''),
        }))
      : parseZipEntriesFromText(content, fileName.replace(/\.zip$/i, '') + '.txt');
    const bytes = generateZipBytes(entries);
    return {
      name: fileName,
      contentType: 'application/zip',
      bytes,
      size: bytes.byteLength,
      format: 'zip',
      entryCount: entries.length,
    };
  }

  const mime = getMimeTypeForFile(fileName, contentType);
  const bytes = encoder.encode(String(content ?? ''));
  return {
    name: fileName,
    contentType: mime,
    bytes,
    size: bytes.byteLength,
    format: ext || fmt || 'txt',
  };
}

// Parser for AI-emitted file artifact blocks

function parseAttributes(attrString) {
  const attrs = {};
  const re = /([a-zA-Z_][a-zA-Z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(String(attrString || ''))) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? '';
  }
  return attrs;
}

export function parseGeneratedFileBlocks(replyText) {
  const raw = String(replyText || '');
  const specs = [];

  // Primary format: <<<AITHERIX_FILE name="..." format="..." title="...">>> ... <<<END_AITHERIX_FILE>>>
  const tagRe = /<<<\s*AITHERIX_FILE\s+([^>]+)>>>\s*\r?\n?([\s\S]*?)<<<\s*END_AITHERIX_FILE\s*>>>/gi;
  let cleaned = raw.replace(tagRe, (match, attrStr, body) => {
    const attrs = parseAttributes(attrStr);
    const name = attrs.name || '';
    if (!name) return match;
    specs.push({
      name,
      format: attrs.format || getExtension(name) || 'txt',
      title: attrs.title || '',
      contentType: attrs.type || '',
      content: String(body || '').replace(/\r?\n$/, ''),
    });
    return '';
  });

  // Fallback format: ```aitherix-file\n{...}\n```
  const jsonFenceRe = /```aitherix-file\s*\r?\n([\s\S]*?)```/gi;
  cleaned = cleaned.replace(jsonFenceRe, (match, jsonBody) => {
    try {
      const parsed = JSON.parse(String(jsonBody || '').trim());
      if (!parsed?.name) return match;
      specs.push({
        name: String(parsed.name),
        format: String(parsed.format || getExtension(parsed.name) || 'txt'),
        title: String(parsed.title || ''),
        contentType: String(parsed.contentType || ''),
        content: String(parsed.content ?? ''),
        files: Array.isArray(parsed.files) ? parsed.files : null,
      });
      return '';
    } catch {
      return match;
    }
  });

  // Recover a trailing unclosed <<<AITHERIX_FILE ...>>> block if the model hit max tokens.
  if (/<<<\s*AITHERIX_FILE\s+/i.test(cleaned)) {
    const openRe = /<<<\s*AITHERIX_FILE\s+([^>]+)>>>\s*\r?\n?([\s\S]*)$/i;
    cleaned = cleaned.replace(openRe, (match, attrStr, body) => {
      const attrs = parseAttributes(attrStr);
      const name = attrs.name || '';
      if (!name || !String(body || '').trim()) return match;
      specs.push({
        name,
        format: attrs.format || getExtension(name) || 'txt',
        title: attrs.title || '',
        contentType: attrs.type || '',
        content: String(body || '').replace(/\r?\n$/, ''),
      });
      return '';
    });
  }

  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
  if (!cleaned && specs.length) {
    const names = specs.map(s => `**${safeName(s.name)}**`).join(', ');
    cleaned = specs.length === 1
      ? `Created ${names} — ready to download below.`
      : `Created ${specs.length} files (${names}) — ready to download below.`;
  }

  return { cleanedText: cleaned, specs };
}
