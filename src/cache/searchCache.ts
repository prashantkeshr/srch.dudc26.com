import type { SearchResult, KnowledgeResult, SearchCategory, SearchFilters } from '../types/search';

interface CacheEntry {
  results: SearchResult[];
  knowledgePanel?: KnowledgeResult;
  totalResults: number;
  searchTime: number;
  suggestions: string[];
  hasMore: boolean;
  timestamp: number;
}

const DB_NAME = 'dhurta-search';
const DB_VERSION = 4;
const STORE_NAME = 'search-cache';
const TTL_MS = 30 * 60 * 1000; // 30 minutes

function filterSignature(filters?: SearchFilters): string {
  if (!filters) return '';
  const entries = Object.entries(filters)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  return entries.length ? JSON.stringify(entries) : '';
}

export function buildKey(query: string, category: SearchCategory, page: number, filters?: SearchFilters): string {
  return `${query.toLowerCase().trim()}::${category}::${page}::${filterSignature(filters)}`;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains('search-history')) {
        const store = db.createObjectStore('search-history', { keyPath: 'query' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains('bookmarks')) {
        const bStore = db.createObjectStore('bookmarks', { keyPath: 'id' });
        bStore.createIndex('savedAt', 'savedAt');
      }
      if (!db.objectStoreNames.contains('senses-backgrounds')) {
        db.createObjectStore('senses-backgrounds');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getCached(query: string, category: SearchCategory, page: number, filters?: SearchFilters): Promise<CacheEntry | null> {
  try {
    const db = await openDB();
    const key = buildKey(query, category, page, filters);
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onsuccess = () => {
        const entry = request.result as CacheEntry | undefined;
        if (!entry || Date.now() - entry.timestamp > TTL_MS) {
          resolve(null);
          return;
        }
        resolve(entry);
      };
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setCache(
  query: string,
  category: SearchCategory,
  page: number,
  data: Omit<CacheEntry, 'timestamp'>,
  filters?: SearchFilters
): Promise<void> {
  try {
    const db = await openDB();
    const key = buildKey(query, category, page, filters);
    const entry: CacheEntry = { ...data, timestamp: Date.now() };
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry, key);
  } catch {
    // Cache write failure is non-critical
  }
}

export async function clearCache(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
  } catch {
    // Ignore
  }
}

export async function pruneExpired(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return;
      const entry = cursor.value as CacheEntry;
      if (Date.now() - entry.timestamp > TTL_MS) {
        cursor.delete();
      }
      cursor.continue();
    };
  } catch {
    // Ignore
  }
}
