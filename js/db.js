/* Archivio dei file audio nel tablet (IndexedDB): funziona anche offline */
const DB = (() => {
  let dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open('dm-companion', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction('files', mode);
      const store = t.objectStore('files');
      const out = fn(store);
      t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }
  const urls = new Map();
  return {
    put: (id, file) => tx('readwrite', (s) => s.put({ blob: file, name: file.name, type: file.type, size: file.size }, id)),
    get: (id) => tx('readonly', (s) => s.get(id)),
    del: (id) => {
      if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
      return tx('readwrite', (s) => s.delete(id));
    },
    async url(id) {
      if (urls.has(id)) return urls.get(id);
      const rec = await this.get(id);
      if (!rec) return null;
      const u = URL.createObjectURL(rec.blob);
      urls.set(id, u);
      return u;
    },
    async estimate() {
      if (!navigator.storage || !navigator.storage.estimate) return null;
      try { return await navigator.storage.estimate(); } catch (e) { return null; }
    },
    async persist() {
      try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) {}
      return false;
    }
  };
})();
