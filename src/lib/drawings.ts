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
export const saveDrawing = (key: string, png: Blob) => run<void>('readwrite', (s) => s.put(png, key)).catch(() => undefined)
export const deleteDrawing = (key: string) => run<void>('readwrite', (s) => s.delete(key)).catch(() => undefined)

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
