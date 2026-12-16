/**
 * Children's drawings on book pages, kept in the browser (IndexedDB: images are too big for
 * localStorage). One PNG per child, book and page.
 */
const DB = 'khelaghor-drawings'
const STORE = 'drawings'

let dbPromise: Promise<IDBDatabase> | null = null
function db(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const req = fn(d.transaction(STORE, mode).objectStore(STORE))
        req.onsuccess = () => resolve(req.result as T)
        req.onerror = () => reject(req.error)
      }),
  )
}

export const drawingKey = (kidId: string, bookId: string, page: number) => `${kidId}:${bookId}:${page}`

export const loadDrawing = (key: string) => run<Blob | undefined>('readonly', (s) => s.get(key)).catch(() => undefined)
const put = (key: string, png: Blob) => run<void>('readwrite', (s) => s.put(png, key)).catch(() => undefined)
const remove = (key: string) => run<void>('readwrite', (s) => s.delete(key)).catch(() => undefined)

// ---- what the cloud sync needs to know ----
// For each drawing: when it last changed on this device (`at`), the change last saved to or read
// from the account (`synced`), and whether it was deleted (`gone`), so a deletion reaches other devices.
const META_KEY = 'khelaghor.drawings.sync.v1'
export type DrawingMeta = Record<string, { at: number; synced?: number; gone?: true }>
/** Fired after a child changes or deletes a drawing on this device. */
export const DRAWING_CHANGED = 'khelaghor:drawing-changed'
/** Fired after drawings arrived from the account. */
export const DRAWINGS_ARRIVED = 'khelaghor:drawings-arrived'

export function drawingMeta(): DrawingMeta {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? '{}') as DrawingMeta
  } catch {
    return {}
  }
}
function setMeta(key: string, entry: DrawingMeta[string] | null) {
  const m = drawingMeta()
  if (entry) m[key] = entry
  else delete m[key]
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m))
  } catch {
    /* storage blocked: the drawing is still kept, it just does not sync */
  }
}
const changed = (key: string, gone?: true) => {
  setMeta(key, { at: Date.now(), synced: drawingMeta()[key]?.synced, ...(gone ? { gone } : {}) })
  window.dispatchEvent(new Event(DRAWING_CHANGED))
}

export async function saveDrawing(key: string, png: Blob) {
  await put(key, png)
  changed(key)
}
export async function deleteDrawing(key: string) {
  await remove(key)
  changed(key, true)
}

/** The account's copy is newer: take it (null means it was deleted). */
export async function takeFromCloud(key: string, png: Blob | null, at: number) {
  if (png) await put(key, png)
  else await remove(key)
  setMeta(key, { at, synced: at, ...(png ? {} : { gone: true as const }) })
}
export function markSynced(key: string, at: number) {
  const e = drawingMeta()[key]
  if (e) setMeta(key, { ...e, synced: at })
}

/** Removes a learner's drawings from this device only (after signing out), without syncing. */
export async function forgetKidDrawings(kidId: string) {
  for (const d of await listDrawings(kidId)) {
    await remove(d.key)
    setMeta(d.key, null)
  }
}

export type SavedDrawing = { key: string; bookId: string; page: number; png: Blob }

/** Every drawing a child has saved, in no particular order. */
export async function listDrawings(kidId: string): Promise<SavedDrawing[]> {
  const prefix = `${kidId}:`
  const range = IDBKeyRange.bound(prefix, prefix + '￿')
  try {
    const [keys, blobs] = await Promise.all([run<IDBValidKey[]>('readonly', (s) => s.getAllKeys(range)), run<Blob[]>('readonly', (s) => s.getAll(range))])
    return keys.map((k, i) => {
      const [, bookId, page] = String(k).split(':')
      return { key: String(k), bookId, page: Number(page), png: blobs[i] }
    })
  } catch {
    return []
  }
}
