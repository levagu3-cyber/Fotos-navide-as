import { SavedCreation, WreathFrame } from '../types';

const DB_NAME = 'estudio-navideno-db';
const DB_VERSION = 1;
const STORE_SAVED = 'saved_creations';
const STORE_CUSTOM_FRAMES = 'custom_frames';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SAVED)) {
        db.createObjectStore(STORE_SAVED, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOM_FRAMES)) {
        db.createObjectStore(STORE_CUSTOM_FRAMES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllSavedCreations(): Promise<SavedCreation[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, 'readonly');
      const store = tx.objectStore(STORE_SAVED);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedCreation[]).sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function putSavedCreation(creation: SavedCreation): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVED, 'readwrite');
    tx.objectStore(STORE_SAVED).put(creation);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteSavedCreation(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVED, 'readwrite');
    tx.objectStore(STORE_SAVED).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllCustomFrames(): Promise<WreathFrame[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_FRAMES, 'readonly');
      const req = tx.objectStore(STORE_CUSTOM_FRAMES).getAll();
      req.onsuccess = () => resolve(req.result as WreathFrame[]);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function putCustomFrame(frame: WreathFrame): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CUSTOM_FRAMES, 'readwrite');
    tx.objectStore(STORE_CUSTOM_FRAMES).put(frame);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCustomFrame(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CUSTOM_FRAMES, 'readwrite');
    tx.objectStore(STORE_CUSTOM_FRAMES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
