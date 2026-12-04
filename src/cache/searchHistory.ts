const DB_NAME = 'dhurta-search';
const DB_VERSION = 2;
const STORE_NAME = 'search-history';
const MAX_ENTRIES = 50;

export interface HistoryEntry {
  query: string;
  category: string;
  timestamp: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('search-cache')) {
        db.createObjectStore('search-cache');
      }
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'query' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function addHistoryEntry(query: string, category: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  const entry: HistoryEntry = { query: query.toLowerCase().trim(), category, timestamp: Date.now() };
  store.put(entry);

  const countReq = store.count();
  countReq.onsuccess = () => {
    if (countReq.result > MAX_ENTRIES) {
      const idx = store.index('timestamp');
      const cursor = idx.openCursor();
      let toDelete = countReq.result - MAX_ENTRIES;
      cursor.onsuccess = () => {
        if (cursor.result && toDelete > 0) {
          cursor.result.delete();
          toDelete--;
          cursor.result.continue();
        }
      };
    }
  };

  return new Promise((resolve, reject) => {
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getHistory(limit = 10): Promise<HistoryEntry[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const idx = store.index('timestamp');
    const entries: HistoryEntry[] = [];
    const cursor = idx.openCursor(null, 'prev');
    cursor.onsuccess = () => {
      if (cursor.result && entries.length < limit) {
        entries.push(cursor.result.value);
        cursor.result.continue();
      }
    };
    tx.oncomplete = () => { db.close(); resolve(entries); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function clearHistory(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function removeHistoryEntry(query: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(query.toLowerCase().trim());
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
