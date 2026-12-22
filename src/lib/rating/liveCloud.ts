/**
 * Firebase side of the live leaderboard (docs/plans/learning-rating.md), with the live quiz's anonymous sign-in
 * (no account needed). Loaded only when a board entry is sent or the leaderboard page opens.
 *
 *   live_ratings/{childId}   one entry per learner, written by a device that holds the learner (rules check
 *                            the registry), read by anyone signed in
 *   rating_public/items      question and level difficulties from the nightly job
 */
import { collection, doc, getCountFromServer, getDoc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, where, type QueryConstraint } from 'firebase/firestore'
import { guestUid, playApp } from '../../play/firebase/playApp'
import type { Difficulty } from './engine.mjs'
import type { LiveEntry } from './learner'

export async function publishLive(childId: string, e: LiveEntry) {
  await guestUid()
  await setDoc(doc(playApp().db, 'live_ratings', childId), { ...e, v: 1, updatedAt: serverTimestamp() })
}

export async function loadDifficulty(): Promise<Difficulty | null> {
  await guestUid()
  const s = await getDoc(doc(playApp().db, 'rating_public', 'items'))
  return s.exists() ? ((s.data().items as Difficulty) ?? null) : null
}

/** What to show: a class (or all), a place (everyone, a country or a district) and what to sort by. */
export type BoardFilter = { cl: number | null; co: string | null; di: string | null; sort: SortKey }
export const SORTS = ['rating', 'tb', 'cz', 'sp', 'stars', 'xp', 'streak', 'medals', 'quizzes'] as const
export type SortKey = (typeof SORTS)[number]
export type Row = LiveEntry & { id: string }

/** Equality filters first, then the sort: each pair has an index in firestore.indexes.json. */
const filters = (f: BoardFilter): QueryConstraint[] => [...(f.cl != null ? [where('cl', '==', f.cl)] : []), ...(f.di ? [where('di', '==', f.di)] : f.co ? [where('co', '==', f.co)] : [])]

/** Listens to the top of a board; every change anyone makes shows up at once. Returns the stop function. */
export function watchBoard(f: BoardFilter, size: number, onRows: (rows: Row[]) => void, onError: (e: unknown) => void): () => void {
  let stop = () => {}
  let stopped = false
  guestUid()
    .then(() => {
      if (stopped) return
      const q = query(collection(playApp().db, 'live_ratings'), ...filters(f), orderBy(f.sort, 'desc'), limit(size))
      stop = onSnapshot(q, (s) => onRows(s.docs.map((d) => ({ id: d.id, ...(d.data() as LiveEntry) }))), onError)
    })
    .catch(onError)
  return () => {
    stopped = true
    stop()
  }
}

/** Place on a board: 1 + learners with a higher value; and how many are on it. Two count reads. */
export async function placeOn(f: BoardFilter, value: number): Promise<{ place: number; total: number }> {
  await guestUid()
  const col = collection(playApp().db, 'live_ratings')
  // The science board holds only entries with Science lab points (Class 3 to 5), so count only those.
  const all = f.sort === 'sp' ? [...filters(f), where('sp', '>=', 0)] : filters(f)
  const [above, total] = await Promise.all([getCountFromServer(query(col, ...filters(f), where(f.sort, '>', value))), getCountFromServer(query(col, ...all))])
  return { place: above.data().count + 1, total: total.data().count }
}

/** Place on the whole board (everyone, by rating) for a rating: one count read. */
export async function rankOf(rating: number): Promise<number> {
  await guestUid()
  const above = await getCountFromServer(query(collection(playApp().db, 'live_ratings'), where('rating', '>', rating)))
  return above.data().count + 1
}
