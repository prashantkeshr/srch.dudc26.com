import type { SearchResult } from '../types/search';

export interface Bookmark {
  id: string;
  result: SearchResult;
  savedAt: number;
  tags?: string[];
}

const DB_NAME = 'dhurta-search';
const DB_VERSION = 3;
const STORE_NAME = 'bookmarks';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('search-cache')) {
        db.createObjectStore('search-cache');
      }
      if (!db.objectStoreNames.contains('search-history')) {
        const store = db.createObjectStore('search-history', { keyPath: 'query' });
        store.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('savedAt', 'savedAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getBookmarks(): Promise<Bookmark[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.index('savedAt').openCursor(null, 'prev');
      const bookmarks: Bookmark[] = [];
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          bookmarks.push(cursor.value as Bookmark);
          cursor.continue();
        } else {
          resolve(bookmarks);
        }
      };
      request.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function addBookmark(result: SearchResult): Promise<void> {
  const db = await openDB();
  const bookmark: Bookmark = {
    id: result.url || result.id,
    result,
    savedAt: Date.now(),
  };
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).put(bookmark);
}

export async function removeBookmark(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).delete(id);
}

export async function isBookmarked(id: string): Promise<boolean> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(!!request.result);
      request.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function clearBookmarks(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  tx.objectStore(STORE_NAME).clear();
}

export async function getBookmarkCount(): Promise<number> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}
