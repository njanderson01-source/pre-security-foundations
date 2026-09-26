/**
 * Key-value persistence on IndexedDB (database "presec", store "kv"). If IndexedDB is unavailable (some private
 * modes), it falls back to an in-memory map and reports `persistent: false` so the UI can warn the learner.
 */
export interface KV {
  readonly persistent: boolean;
  get<T>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
  clear(): Promise<void>;
}

const DB = "presec", STORE = "kv";

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error ?? new Error("IndexedDB request failed")); });
}

export class IdbKV implements KV {
  readonly persistent = true;
  private constructor(private db: IDBDatabase) {
    db.onversionchange = () => db.close();
  }
  static open(factory: IDBFactory = indexedDB, timeoutMs = 4000): Promise<IdbKV> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const t = setTimeout(() => { if (!settled) { settled = true; reject(new Error("IndexedDB took too long to open")); } }, timeoutMs);
      let r: IDBOpenDBRequest;
      try { r = factory.open(DB, 1); } catch (e) { clearTimeout(t); reject(e); return; }
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
      r.onsuccess = () => { clearTimeout(t); if (settled) { r.result.close(); return; } settled = true; resolve(new IdbKV(r.result)); };
      r.onerror = () => { clearTimeout(t); if (!settled) { settled = true; reject(r.error ?? new Error("IndexedDB failed to open")); } };
      r.onblocked = () => { /* another tab holds an old version; onsuccess follows when it closes */ };
    });
  }
  private tx(mode: IDBTransactionMode) { return this.db.transaction(STORE, mode).objectStore(STORE); }
  async get<T>(key: string) { return (await req(this.tx("readonly").get(key))) as T | undefined; }
  async set(key: string, value: unknown) {
    const store = this.tx("readwrite");
    await req(store.put(value, key));
    await new Promise<void>((res, rej) => { store.transaction.oncomplete = () => res(); store.transaction.onerror = () => rej(store.transaction.error); store.transaction.onabort = () => rej(store.transaction.error ?? new Error("Save was aborted (storage may be full)")); });
  }
  async del(key: string) { await req(this.tx("readwrite").delete(key)); }
  async clear() { await req(this.tx("readwrite").clear()); }
  close() { this.db.close(); }
}

export class MemoryKV implements KV {
  readonly persistent = false;
  private m = new Map<string, unknown>();
  async get<T>(key: string) { const v = this.m.get(key); return v === undefined ? undefined : (structuredClone(v) as T); }
  async set(key: string, value: unknown) { this.m.set(key, structuredClone(value)); }
  async del(key: string) { this.m.delete(key); }
  async clear() { this.m.clear(); }
}

export async function openStorage(): Promise<{ kv: KV; error?: string }> {
  try {
    if (typeof indexedDB === "undefined") throw new Error("IndexedDB is not available in this browser");
    return { kv: await IdbKV.open() };
  } catch (e) {
    return { kv: new MemoryKV(), error: (e as Error).message };
  }
}
