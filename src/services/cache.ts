import { ScryfallPrinting } from '../types/mtg';

const DB_NAME = 'proxyforge_edh_cache';
const DB_VERSION = 1;
const CARDS_STORE = 'cards_store';
const IMAGES_STORE = 'images_store';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CARDS_STORE)) {
          db.createObjectStore(CARDS_STORE);
        }
        if (!db.objectStoreNames.contains(IMAGES_STORE)) {
          db.createObjectStore(IMAGES_STORE);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function runTransaction<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T | undefined> {
  return openDatabase().then((db) => {
    if (!db) return undefined;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = operation(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    });
  });
}

export async function getCachedCard(
  name: string
): Promise<ScryfallPrinting | undefined> {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return runTransaction<ScryfallPrinting>(CARDS_STORE, 'readonly', (store) =>
    store.get(key)
  );
}

export async function setCachedCard(
  name: string,
  card: ScryfallPrinting
): Promise<void> {
  const key = name.trim().toLowerCase();
  if (!key) return;
  await runTransaction(CARDS_STORE, 'readwrite', (store) =>
    store.put(card, key)
  );
}

export async function getCachedCards(
  names: string[]
): Promise<Map<string, ScryfallPrinting>> {
  const result = new Map<string, ScryfallPrinting>();
  const db = await openDatabase();
  if (!db || names.length === 0) return result;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(CARDS_STORE, 'readonly');
      const store = tx.objectStore(CARDS_STORE);
      let pending = names.length;

      for (const rawName of names) {
        const key = rawName.trim().toLowerCase();
        const req = store.get(key);
        req.onsuccess = () => {
          if (req.result) {
            result.set(key, req.result as ScryfallPrinting);
          }
          pending -= 1;
          if (pending === 0) resolve();
        };
        req.onerror = () => {
          pending -= 1;
          if (pending === 0) resolve();
        };
      }
    } catch {
      resolve();
    }
  });

  return result;
}

export async function setCachedCards(
  entries: Array<[string, ScryfallPrinting]>
): Promise<void> {
  const db = await openDatabase();
  if (!db || entries.length === 0) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(CARDS_STORE, 'readwrite');
      const store = tx.objectStore(CARDS_STORE);
      for (const [name, card] of entries) {
        const key = name.trim().toLowerCase();
        if (key) {
          store.put(card, key);
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedImage(url: string): Promise<Blob | undefined> {
  if (!url) return undefined;
  return runTransaction<Blob>(IMAGES_STORE, 'readonly', (store) =>
    store.get(url)
  );
}

export async function setCachedImage(url: string, blob: Blob): Promise<void> {
  if (!url) return;
  await runTransaction(IMAGES_STORE, 'readwrite', (store) =>
    store.put(blob, url)
  );
}

export async function fetchAndCacheImage(url: string): Promise<Blob> {
  const cached = await getCachedImage(url);
  if (cached) return cached;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image (${response.status}): ${url}`);
  }
  const blob = await response.blob();
  await setCachedImage(url, blob);
  return blob;
}
