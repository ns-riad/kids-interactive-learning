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
