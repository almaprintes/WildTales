// storage.js — Guardado local del progreso. No se envía ningún dato a
// ningún servidor. Usa IndexedDB si está disponible y localStorage como
// respaldo automático.

const DB_NAME = "wildtales-db";
const DB_VERSION = 1;
const STORE = "kv";
const LS_PREFIX = "wildtales:";

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  if (!("indexedDB" in window)) {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch (err) {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbGet(key) {
  const db = await openDB();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    } catch (err) {
      resolve(undefined);
    }
  });
}

async function idbSet(key, value) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (err) {
      resolve(false);
    }
  });
}

function lsGet(key) {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? JSON.parse(raw) : undefined;
  } catch (err) {
    return undefined;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

export async function loadData(key, fallback) {
  const idbValue = await idbGet(key);
  if (idbValue !== undefined) return idbValue;
  const lsValue = lsGet(key);
  if (lsValue !== undefined) return lsValue;
  return fallback;
}

export async function saveData(key, value) {
  const okIdb = await idbSet(key, value);
  const okLs = lsSet(key, value);
  return okIdb || okLs;
}

export async function clearAllData() {
  const db = await openDB();
  if (db) {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).clear();
    } catch (err) { /* noop */ }
  }
  try {
    Object.keys(localStorage)
      .filter(k => k.startsWith(LS_PREFIX))
      .forEach(k => localStorage.removeItem(k));
  } catch (err) { /* noop */ }
}
