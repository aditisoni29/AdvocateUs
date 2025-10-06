import fs from 'fs';
import path from 'path';

// Basic image verification without external dependencies.
// - Validates extension
// - Validates size (default 10MB)
// - Validates magic bytes (JPEG/PNG/GIF)

const VALID_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif']);
const MAX_BYTES_DEFAULT = 10 * 1024 * 1024; // 10MB

function hasValidExtension(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return VALID_EXTENSIONS.has(ext);
}

function readHeaderBytes(filePath, length = 12) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    fs.readSync(fd, buffer, 0, length, 0);
    return buffer;
  } finally {
    fs.closeSync(fd);
  }
}

function isJpeg(header) {
  return header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
}

function isPng(header) {
  return (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 && // P
    header[2] === 0x4e && // N
    header[3] === 0x47 && // G
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  );
}

function isGif(header) {
  if (header.length < 6) return false;
  const sig = header.slice(0, 6).toString('ascii');
  return sig === 'GIF87a' || sig === 'GIF89a';
}

export function verifyImageFile(filePath, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_BYTES_DEFAULT;

  if (!fs.existsSync(filePath)) {
    return { ok: false, reason: 'File does not exist' };
  }

  if (!hasValidExtension(filePath)) {
    return { ok: false, reason: 'Invalid file extension' };
  }

  const stats = fs.statSync(filePath);
  if (!stats.isFile()) {
    return { ok: false, reason: 'Not a file' };
  }

  if (stats.size === 0) {
    return { ok: false, reason: 'Empty file' };
  }

  if (stats.size > maxBytes) {
    return { ok: false, reason: 'File too large' };
  }

  const header = readHeaderBytes(filePath);
  const validMagic = isJpeg(header) || isPng(header) || isGif(header);
  if (!validMagic) {
    return { ok: false, reason: 'Invalid image signature' };
  }

  return { ok: true };
}

export default verifyImageFile;


