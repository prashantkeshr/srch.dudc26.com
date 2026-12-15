interface SensesImage {
  id: string;
  url: string;
  thumbUrl: string;
  creator: string;
  creatorUrl: string;
  tags: string;
  width: number;
  height: number;
  type?: 'photo' | 'video';
}

interface BackgroundCacheEntry {
  images: SensesImage[];
  topic: string;
  timestamp: number;
}

const DB_NAME = 'dhurta-search';
const DB_VERSION = 4;
const STORE_NAME = 'senses-backgrounds';
const TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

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
      if (!db.objectStoreNames.contains('bookmarks')) {
        const bStore = db.createObjectStore('bookmarks', { keyPath: 'id' });
        bStore.createIndex('savedAt', 'savedAt');
      }
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export type { SensesImage };

export async function getCachedBackgrounds(topic: string): Promise<SensesImage[] | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(topic);
      request.onsuccess = () => {
        const entry = request.result as BackgroundCacheEntry | undefined;
        if (!entry || Date.now() - entry.timestamp > TTL_MS) {
          resolve(null);
          return;
        }
        resolve(entry.images);
      };
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setCachedBackgrounds(topic: string, images: SensesImage[]): Promise<void> {
  try {
    const db = await openDB();
    const entry: BackgroundCacheEntry = { images, topic, timestamp: Date.now() };
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry, topic);
  } catch {}
}

export async function clearBackgroundCache(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
  } catch {}
}

export function saveCurrentBackground(image: SensesImage | null) {
  try {
    if (image) {
      localStorage.setItem('dhurta-current-bg', JSON.stringify(image));
      localStorage.setItem('dhurta-current-bg-ts', String(Date.now()));
    }
  } catch {}
}

export function loadCurrentBackground(): SensesImage | null {
  try {
    const raw = localStorage.getItem('dhurta-current-bg');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getCurrentBgTimestamp(): number {
  try {
    return Number(localStorage.getItem('dhurta-current-bg-ts') || '0');
  } catch {
    return 0;
  }
}
