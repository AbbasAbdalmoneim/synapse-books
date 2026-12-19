/**
 * Where the reader gets a book's PDF from, fastest first:
 *   1. memory      – the book was opened earlier in this visit
 *   2. device      – the book was fully downloaded on an earlier visit (Cache Storage)
 *   3. Cloudflare  – a signed link straight to R2 (fast, supports partial downloads)
 *   4. our server  – streamed through the API, also with partial downloads
 *
 * With 3 and 4 the viewer asks for byte ranges, so the first page shows
 * after a few hundred KB instead of after the whole 30 MB file.
 */
import { apiFetch, API_BASE } from './api';

const CACHE_NAME = 'synapse-books-v1';
const MAX_BOOKS_ON_DEVICE = 6;         // keep the newest few, drop the oldest
const MAX_BYTES_PER_BOOK = 120 * 1e6;  // skip caching anything bigger
const DIRECT_FLAG = 'synapse_r2_direct'; // remembers whether direct links work here

const memory = new Map(); // bookId -> Uint8Array (last 2 books)

const cacheKey = (bookId) => `${API_BASE}/__book-cache/${bookId}.pdf`;
const proxyUrl = (bookId) => `${API_BASE}/api/books/${bookId}/pdf`;

function rememberInMemory(bookId, bytes) {
  memory.delete(bookId);
  memory.set(bookId, bytes);
  while (memory.size > 2) memory.delete(memory.keys().next().value);
}

async function readFromDevice(bookId) {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const res = await cache.match(cacheKey(bookId));
    if (!res) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Saves a fully downloaded book on the device so the next visit opens instantly. */
export async function saveBookBytes(bookId, bytes) {
  if (!bookId || !bytes?.byteLength) return;
  rememberInMemory(bookId, bytes);
  if (typeof caches === 'undefined' || bytes.byteLength > MAX_BYTES_PER_BOOK) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(
      cacheKey(bookId),
      new Response(bytes, {
        headers: { 'Content-Type': 'application/pdf', 'X-Saved-At': String(Date.now()) },
      })
    );
    // Drop the oldest books beyond the limit
    const keys = await cache.keys();
    if (keys.length > MAX_BOOKS_ON_DEVICE) {
      const dated = await Promise.all(
        keys.map(async (req) => {
          const r = await cache.match(req);
          return { req, at: Number(r?.headers.get('X-Saved-At') || 0) };
        })
      );
      dated.sort((a, b) => a.at - b.at);
      for (const { req } of dated.slice(0, keys.length - MAX_BOOKS_ON_DEVICE)) {
        await cache.delete(req);
      }
    }
  } catch {
    // Storage full or private mode: the book still works, just not offline
  }
}

async function getDirectUrl(bookId) {
  const flag = localStorage.getItem(DIRECT_FLAG);
  if (flag === '0') return null; // we already know R2 blocks this site

  try {
    const res = await apiFetch(`/api/books/${bookId}/pdf-url`);
    if (!res.ok) return null;
    const { url } = await res.json();
    if (!url) return null;
    if (flag === '1') return url;

    // First time on this browser: check that Cloudflare allows our site
    // to read the file and supports ranges, before relying on it.
    const probe = await fetch(url, { headers: { Range: 'bytes=0-1' } });
    const ok = probe.status === 206 && probe.headers.get('Content-Range');
    localStorage.setItem(DIRECT_FLAG, ok ? '1' : '0');
    return ok ? url : null;
  } catch {
    localStorage.setItem(DIRECT_FLAG, '0');
    return null;
  }
}

/**
 * Returns what to hand to react-pdf's <Document file=...>,
 * plus where it came from ('memory' | 'device' | 'direct' | 'server').
 */
export async function resolveBookFile(bookId) {
  const inMemory = memory.get(bookId);
  if (inMemory) return { file: { data: inMemory.slice() }, from: 'memory' };

  const onDevice = await readFromDevice(bookId);
  if (onDevice) {
    rememberInMemory(bookId, onDevice);
    return { file: { data: onDevice.slice() }, from: 'device' };
  }

  const direct = await getDirectUrl(bookId);
  if (direct) return { file: { url: direct }, from: 'direct' };

  return { file: { url: proxyUrl(bookId) }, from: 'server' };
}

/** The server link, used if a direct link fails mid-way. */
export const serverFile = (bookId) => ({ url: proxyUrl(bookId) });

/** pdf.js settings: 1 MB ranges, keep downloading the rest in the background. */
export const PDF_OPTIONS = {
  rangeChunkSize: 1024 * 1024,
  disableAutoFetch: false,
  disableStream: false,
};
