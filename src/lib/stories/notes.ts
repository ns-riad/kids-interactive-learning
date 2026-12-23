/**
 * A learner's marks in a story book: highlights, pen and marker lines, shapes, text boxes, comments with
 * replies, stickers and bookmarks, with where they stopped reading. One record per learner and book, kept in the
 * browser (IndexedDB) and synced to the grown-up's account like the drawings (src/lib/drawings.ts).
 *
 * Every position is a fraction of the page (0 to 1 across, 0 to 1 down), so marks fit one or two pages, any
 * zoom and any screen.
 */

/** A line drawn with the pen or the highlighter marker: x, y, x, y ... as fractions of the page. */
export type InkMark = { t: 'ink'; tool: 'pen' | 'marker'; color: string; /** fraction of page width */ w: number; pts: number[] }
/** Words highlighted on a text page: the first and last word, counted from 0 on that page. */
export type HighlightMark = { t: 'hl'; color: string; from: number; to: number; text: string }
export type ShapeKind = 'rect' | 'ellipse' | 'line' | 'arrow' | 'star' | 'tick' | 'cross'
export type ShapeMark = { t: 'shape'; kind: ShapeKind; x1: number; y1: number; x2: number; y2: number; stroke: string; fill?: string; w: number }
/** A text box: top-left corner, width as a fraction of the page width, text size as a fraction of page height. */
export type TextMark = { t: 'text'; x: number; y: number; w: number; text: string; color: string; size: number }
export type Reply = { text: string; at: number; by: 'kid' | 'grown' }
/** A comment pin with its note and replies. */
export type NoteMark = { t: 'note'; x: number; y: number; text: string; color: string; replies?: Reply[] }
export type StickerMark = { t: 'sticker'; x: number; y: number; /** fraction of page width */ s: number; emoji: string }

export type Mark = (InkMark | HighlightMark | ShapeMark | TextMark | NoteMark | StickerMark) & { id: string; at: number }
export type MarkType = Mark['t']

export type StoryNotes = {
  /** Marks per page, by page number (1 = the first page after the cover). */
  pages: Record<number, Mark[]>
  bookmarks: number[]
  /** Where the learner stopped. */
  lastPage: number
  /** Pages the learner has opened (for "pages read" and the progress bar). */
  seen: number[]
  /** When the book was last opened or marked. */
  at: number
  finishedAt?: number
}

export const emptyNotes = (): StoryNotes => ({ pages: {}, bookmarks: [], lastPage: 1, seen: [], at: 0 })

export const newMarkId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/** How many marks of each kind a record holds (the book card in My reading). */
export function countMarks(n: StoryNotes): Record<MarkType, number> {
  const c: Record<MarkType, number> = { ink: 0, hl: 0, shape: 0, text: 0, note: 0, sticker: 0 }
  for (const list of Object.values(n.pages)) for (const m of list) c[m.t]++
  return c
}

export const hasMarks = (n: StoryNotes) => Object.values(n.pages).some((l) => l.length > 0) || n.bookmarks.length > 0

// ---------------------------------------------------------------- storage (IndexedDB)

const DB = 'khelaghor-story-notes'
const STORE = 'notes'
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

export const notesKey = (kidId: string, bookId: string) => `${kidId}:${bookId}`

export async function loadNotes(key: string): Promise<StoryNotes> {
  const n = await run<StoryNotes | undefined>('readonly', (s) => s.get(key)).catch(() => undefined)
  return n ? { ...emptyNotes(), ...n } : emptyNotes()
}
const put = (key: string, n: StoryNotes) => run<void>('readwrite', (s) => s.put(n, key)).catch(() => undefined)
const remove = (key: string) => run<void>('readwrite', (s) => s.delete(key)).catch(() => undefined)

// ---- what the cloud sync needs to know (the same scheme as drawings) ----
const META_KEY = 'khelaghor.storynotes.sync.v1'
export type NotesMeta = Record<string, { at: number; synced?: number; gone?: true }>
/** Fired after a learner changes their marks on this device. */
export const STORY_NOTES_CHANGED = 'khelaghor:story-notes-changed'
/** Fired after marks arrived from the account. */
export const STORY_NOTES_ARRIVED = 'khelaghor:story-notes-arrived'

export function notesMeta(): NotesMeta {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? '{}') as NotesMeta
  } catch {
    return {}
  }
}
function setMeta(key: string, entry: NotesMeta[string] | null) {
  const m = notesMeta()
  if (entry) m[key] = entry
  else delete m[key]
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m))
  } catch {
    /* storage blocked: the marks are still kept, they just do not sync */
  }
}

/** Saves a learner's record for a book. `quiet` (only the reading place moved) does not ask for a sync. */
export async function saveNotes(key: string, n: StoryNotes, quiet = false) {
  await put(key, n)
  setMeta(key, { at: n.at, synced: notesMeta()[key]?.synced })
  if (!quiet) window.dispatchEvent(new Event(STORY_NOTES_CHANGED))
}

export async function deleteNotes(key: string) {
  await remove(key)
  setMeta(key, { at: Date.now(), synced: notesMeta()[key]?.synced, gone: true })
  window.dispatchEvent(new Event(STORY_NOTES_CHANGED))
}

/** The account's copy is newer: take it (null means it was deleted). */
export async function takeNotesFromCloud(key: string, n: StoryNotes | null, at: number) {
  if (n) await put(key, n)
  else await remove(key)
  setMeta(key, { at, synced: at, ...(n ? {} : { gone: true as const }) })
}
export function markNotesSynced(key: string, at: number) {
  const e = notesMeta()[key]
  if (e) setMeta(key, { ...e, synced: at })
}

export type SavedNotes = { key: string; bookId: string; notes: StoryNotes }

/** Every book record a learner has on this device. */
export async function listNotes(kidId: string): Promise<SavedNotes[]> {
  const prefix = `${kidId}:`
  const range = IDBKeyRange.bound(prefix, prefix + '￿')
  try {
    const [keys, values] = await Promise.all([run<IDBValidKey[]>('readonly', (s) => s.getAllKeys(range)), run<StoryNotes[]>('readonly', (s) => s.getAll(range))])
    return keys.map((k, i) => ({ key: String(k), bookId: String(k).slice(prefix.length), notes: { ...emptyNotes(), ...values[i] } }))
  } catch {
    return []
  }
}

/** Removes a learner's records from this device only (after signing out), without syncing. */
export async function forgetKidNotes(kidId: string) {
  for (const n of await listNotes(kidId)) {
    await remove(n.key)
    setMeta(n.key, null)
  }
}
