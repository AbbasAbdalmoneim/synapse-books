/**
 * Keeps book details (title, chapters, ...) for this visit, so going
 * Library -> Book -> Reading and back shows them at once while a fresh
 * copy loads quietly in the background.
 */
import { apiFetch } from './api';

const STORE = 'synapse_book_cache_v1';
const memory = new Map(); // bookId -> { book, progress, at }
const inflight = new Map(); // bookId -> Promise

function loadStore() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || '{}');
  } catch {
    return {};
  }
}

function saveStore(bookId, entry) {
  try {
    const all = loadStore();
    all[bookId] = entry;
    // keep the 30 most recent books
    const ids = Object.keys(all).sort((a, b) => all[b].at - all[a].at).slice(0, 30);
    sessionStorage.setItem(STORE, JSON.stringify(Object.fromEntries(ids.map((id) => [id, all[id]]))));
  } catch {
    // storage full: memory cache still works
  }
}

/** The last known details for a book, or null. */
export function getCachedBook(bookId) {
  if (!bookId) return null;
  if (memory.has(bookId)) return memory.get(bookId);
  const stored = loadStore()[bookId];
  if (stored) memory.set(bookId, stored);
  return stored || null;
}

/** Fetches fresh details (one request per book at a time) and updates the cache. */
export function fetchBook(bookId) {
  if (inflight.has(bookId)) return inflight.get(bookId);
  const p = apiFetch(`/api/books/${bookId}`)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      if (data?.book) {
        const entry = { book: data.book, progress: data.progress || null, at: Date.now() };
        memory.set(bookId, entry);
        saveStore(bookId, entry);
      }
      return data;
    })
    .finally(() => inflight.delete(bookId));
  inflight.set(bookId, p);
  return p;
}

/** Start loading a book's details early, e.g. when its card is hovered or tapped. */
export function prefetchBook(bookId) {
  if (!bookId || getCachedBook(bookId) || inflight.has(bookId)) return;
  fetchBook(bookId).catch(() => {});
}
