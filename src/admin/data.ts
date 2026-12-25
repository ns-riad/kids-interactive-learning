/**
 * Reading the site statistics for the admin dashboard. The summary documents come from the daily job
 * (scripts/analytics/rollup.mjs); learners and sessions are read directly, a page at a time. Everything
 * read is kept for the rest of the browser session, so moving between tabs costs no new reads.
 *
 * Reads per view (see docs/archive/analytics-and-leaderboards.md, section 17): the overview of 30 days
 * reads about 60 daily documents (the period and the one before, for comparison) plus 3 summary
 * documents; the learner list reads every registered learner once per session; the activity log 50
 * sessions a page.
 */
import { arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, startAfter, updateDoc, where, writeBatch, type QueryDocumentSnapshot } from 'firebase/firestore'
import type { Award, BoardDoc, Rating } from '../lib/analytics/boardMath'
import { fbDb as db } from '../lib/cloud/firebase'
import type { LiveEntry } from '../lib/rating/learner'
import type { Feature, Features, Locks } from '../lib/site/features'

// ---------- types (what the daily job writes) ----------

export type Daily = {
  date: string
  sessions: number
  sessionsWithoutLearner: number
  installs: number
  children: number
  newChildren: number
  returningChildren: number
  learnersRegistered?: number
  minutes: number
  answers: number
  right: number
  quizzes: number
  quizAsked: number
  quizFirstTry: number
  xp: number
  lessonsOpened: number
  lessonsDone: number
  levelsStarted: number
  levelsCleared: number
  preschoolRounds: number
  liveResults: number
  by: Record<'classNo' | 'device' | 'os' | 'lang' | 'appVersion' | 'country' | 'hour', Record<string, number>>
  childrenBy: Record<'classNo' | 'country' | 'district' | 'age', Record<string, number>>
  pages: Record<string, number>
  books: Record<string, number>
  lessons: Record<string, [number, number]>
  games: Record<string, { started: Record<string, number>; cleared: Record<string, number>; stars: number; ms: number }>
  preschool: Record<string, [number, number]>
  items: Record<string, [number, number]>
  wrong: Record<string, Record<string, number>>
  live: { live: number; homework: number; players: number }
  /** Live quiz games made that day, from the game records (days summed before Phase 9 have none). */
  liveGames?: LiveGames
}

export type LiveGames = {
  hosted: number
  live: number
  homework: number
  ended: number
  players: number
  questions: number
  types: Record<string, number>
  hosts: Record<string, number>
  hostNames: Record<string, string>
}
export const emptyLiveGames = (): LiveGames => ({ hosted: 0, live: 0, homework: 0, ended: 0, players: 0, questions: 0, types: {}, hosts: {}, hostNames: {} })

export type HistoryEvent = { type: string; at: number; by?: string; device?: string; from?: string | number; to?: string | number; fields?: string[] }

export type Student = {
  id: string
  code: string
  nickname: string
  avatar: string
  color: string
  classNo: number
  age: number | null
  country: string
  district: string | null
  /** The grown-up's photo of the learner, if one was added. */
  photo?: string | null
  createdAt: number
  createdBy?: { installId?: string | null; accountUid?: string | null; device?: string; os?: string; lang?: string; appVersion?: string; source?: string }
  accountUid?: string | null
  devices: string[]
  history: HistoryEvent[]
  deleted: boolean
  /** hidden: a grown-up asked (Parental control) to hide the name. adminHidden: the owner's decision (true hidden, false kept, missing not decided). Only adminHidden hides. */
  hidden?: boolean
  adminHidden?: boolean
  lastSeenAt?: number
  /** Ratings per category (quiz, bangla, english, math, game-<id>) and weekly challenge medals (phase F). */
  ratings?: Record<string, Rating>
  awards?: Award[]
  totals?: Partial<Record<'days' | 'sessions' | 'minutes' | 'answers' | 'right' | 'xp' | 'quizzes' | 'lessonsDone' | 'levelsCleared' | 'liveResults', number>>
}

export type FeedItem = { at: number; type: string; ref: string; v?: number }

export type SessionDoc = {
  id: string
  installId: string
  childId: string | null
  classNo: number | null
  country: string | null
  startedAt: number
  lastAt: number
  pages: Record<string, number>
  lessons: Record<string, { opened: number; done: number }>
  quizzes: { lessonId: string | null; asked: number; firstTry: number; xp: number; ms: number }[]
  items: Record<string, [number, number]>
  wrong: Record<string, Record<string, number>>
  games: Record<string, { started: Record<string, number>; cleared: Record<string, number>; ms: number }>
  preschool: Record<string, { rounds: number; firstTry: number }>
  live: { gameId: string; mode: string; score: number; rank: number; players: number }[]
  feed: FeedItem[]
  answers: number
  right: number
  device: string
  os: string
  lang: string
  appVersion: string
}

export type Backfill = {
  id: string
  childId: string
  installId: string
  progress: {
    xp: number
    lessons: Record<string, { stars: number; best: number }>
    items: Record<string, [number, number]>
    stars: Record<string, number>
    log: { at: number; lessonId: string | null; asked: number; firstTry: number }[]
  }
}

export type Rolling = Partial<Daily> & { from: string; to: string | null; days: number; active?: { learners7: number; learners30: number; learners90: number; learnersAll: number } }
export type Missed = { top: { id: string; asked: number; wrong: number; rate: number; picks: Record<string, number> }[] }
export type RunReport = {
  at: number
  days: { date: string; sessions: number; children: number }[]
  reads: number
  writes: number
  deletes: number
  errors: string[]
  durationMs: number
  counts: Record<string, number>
  estimatedStorageMB: number
  estimatedDeviceWritesYesterday: number | null
  limits: { readsPerDay: number; writesPerDay: number; deletesPerDay: number; storageMB: number }
}

// ---------- reading (cached for the browser session) ----------

const cache = new Map<string, Promise<unknown>>()
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key))
    cache.set(
      key,
      load().catch((e) => {
        cache.delete(key)
        throw e
      }),
    )
  return cache.get(key) as Promise<T>
}
export const clearCache = () => cache.clear()

export const isAdmin = (uid: string) => getDoc(doc(db, 'admins', uid)).then((s) => s.exists())

const one = <T>(path: string) => once(path, () => getDoc(doc(db, path)).then((s) => (s.exists() ? (s.data() as T) : null)))
export const loadRolling = () => one<Rolling>('analytics_rolling/last90')
export const loadOverall = () => one<Partial<Daily> & { days?: number; lastDay?: string }>('analytics_totals/overall')
export const loadMissed = () => one<Missed>('analytics_totals/missed')
export const loadLastRun = () => one<RunReport>('analytics_system/lastRun')
/** Difficulty rating of each question and Creative zone level (lv:<game>:<level>): [rating, times played]. */
export const loadItemRatings = () => one<{ items: Record<string, [number, number]> }>('analytics_ratings/items')

/** Daily documents from a date on (or all of them). */
export function loadDaily(from: string | null): Promise<Daily[]> {
  return once(`daily:${from ?? 'all'}`, async () => {
    const q = from ? query(collection(db, 'analytics_daily'), where('date', '>=', from)) : collection(db, 'analytics_daily')
    const s = await getDocs(q)
    return s.docs.map((d) => d.data() as Daily).sort((a, b) => a.date.localeCompare(b.date))
  })
}

export function loadRuns(): Promise<RunReport[]> {
  return once('runs', async () => {
    const s = await getDocs(collection(db, 'analytics_system'))
    return s.docs
      .filter((d) => d.id.startsWith('run_'))
      .map((d) => d.data() as RunReport)
      .sort((a, b) => a.at - b.at)
  })
}

/** Every registered learner (one read each, once per browser session). */
export function loadStudents(): Promise<Student[]> {
  return once('students', async () => {
    const s = await getDocs(collection(db, 'students'))
    return s.docs.map((d) => ({ id: d.id, history: [], devices: [], ...d.data() }) as unknown as Student).sort((a, b) => b.createdAt - a.createdAt)
  })
}

/** Newest sessions first, 50 at a time. */
export async function loadSessionsPage(after: QueryDocumentSnapshot | null) {
  const q = after
    ? query(collection(db, 'analytics_sessions'), orderBy('lastAt', 'desc'), startAfter(after), limit(50))
    : query(collection(db, 'analytics_sessions'), orderBy('lastAt', 'desc'), limit(50))
  const s = await getDocs(q)
  return { rows: s.docs.map((d) => ({ id: d.id, ...d.data() }) as SessionDoc), last: s.docs[s.docs.length - 1] ?? null, more: s.size === 50 }
}

/** One learner's sessions of the last 90 days and the progress their devices had before. */
export function loadLearner(childId: string) {
  return once(`learner:${childId}`, async () => {
    const [ss, bf] = await Promise.all([
      getDocs(query(collection(db, 'analytics_sessions'), where('childId', '==', childId))),
      getDocs(query(collection(db, 'analytics_backfill'), where('childId', '==', childId))),
    ])
    return {
      sessions: ss.docs.map((d) => ({ id: d.id, ...d.data() }) as SessionDoc).sort((a, b) => b.lastAt - a.lastAt),
      backfill: bf.docs.map((d) => ({ id: d.id, ...d.data() }) as Backfill),
    }
  })
}

/**
 * Marks a learner deleted, as the delete button on a device does: the registry entry stays with its nickname and
 * history, the photo goes and a "deleted" event (by the admin) is added, so the activity log and the learner list
 * show it. Visits stay until they expire. The live leaderboard entry is left alone: the site owner removes it by
 * hand in the Leaderboards tab, where it shows as deleted.
 */
export async function markLearnerDeleted(childId: string) {
  const event: HistoryEvent = { type: 'deleted', at: Date.now(), by: 'admin', device: 'admin' }
  await updateDoc(doc(db, 'students', childId), { deleted: true, photo: null, history: arrayUnion(event), updatedAt: serverTimestamp() })
  const list = (await cache.get('students')) as Student[] | undefined
  const s = list?.find((x) => x.id === childId)
  if (s) Object.assign(s, { deleted: true, photo: null, history: [...(s.history ?? []), event] })
}

/**
 * Erases everything kept about a learner for the statistics (a grown-up's request to remove the nickname and the
 * record of changes too, as the privacy page offers): visits, backfill and the registry entry, so no record of
 * it is left in the activity log. The live leaderboard entry is not removed here: it shows as "Not registered"
 * in the Leaderboards tab until the site owner removes it.
 */
export async function deleteLearnerData(childId: string) {
  const { sessions, backfill } = await loadLearner(childId)
  const refs = [...sessions.map((s) => doc(db, 'analytics_sessions', s.id)), ...backfill.map((b) => doc(db, 'analytics_backfill', b.id))]
  for (let i = 0; i < refs.length; i += 400) {
    const b = writeBatch(db)
    refs.slice(i, i + 400).forEach((r) => b.delete(r))
    await b.commit()
  }
  await deleteDoc(doc(db, 'students', childId))
  clearCache()
}

/** One leaderboard document (period and place), as the children see it. */
export const loadBoard = (period: string, scope: string) => one<BoardDoc>(`leaderboards/${period}_${scope}`)

/** All entries currently on the live rating leaderboard, ordered by rating descending. */
export async function loadLiveRatings(): Promise<(LiveEntry & { id: string })[]> {
  const snap = await getDocs(query(collection(db, 'live_ratings'), orderBy('rating', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as LiveEntry) }))
}

/** Removes a learner's entry directly from the live rating leaderboard (admin-only per firestore.rules). */
export async function deleteLiveRating(childId: string) {
  await deleteDoc(doc(db, 'live_ratings', childId))
}

/**
 * Hides a nickname from the leaderboards (or shows it again). The live leaderboard loses the entry at once (the
 * device can no longer write it); the nightly boards change at the next run.
 */
export async function setAdminHidden(id: string, hidden: boolean) {
  await updateDoc(doc(db, 'students', id), { adminHidden: hidden })
  if (hidden) await deleteDoc(doc(db, 'live_ratings', id))
  const list = (await cache.get('students')) as Student[] | undefined
  const s = list?.find((x) => x.id === id)
  if (s) s.adminHidden = hidden
}

// ---------- fair play of the live leaderboard (scripts/analytics/fairPlay.mjs) ----------

/** One gap: how much the entry grew, how much was seen in the activity sessions, and by how much it is over. */
export type Gap = { grew: number; seen: number; over: number }
export type FairLearner = { b?: { at: number }; f?: { at: number; gaps: Partial<Record<'t' | 'c' | 'xp' | 'q', Gap>>; rating: number }; reset?: boolean }
export type FairState = { learners: Record<string, FairLearner>; flagged: number; updatedAt?: { toMillis(): number } }

/** Last night's fair-play check (one read; not cached, so a decision shows at once). */
export async function loadFairPlay(): Promise<FairState | null> {
  const s = await getDoc(doc(db, 'rating_checks', 'state'))
  return s.exists() ? (s.data() as FairState) : null
}

/** The owner looked and the entry is fine: the next nightly run starts counting from a new baseline. */
export async function markFine(id: string) {
  await updateDoc(doc(db, 'rating_checks', 'state'), { [`learners.${id}.reset`]: true })
}

// ---------- site sections the owner opens and closes (src/lib/site/features.ts) ----------

/** The switches as saved (one read, not cached). A missing document means every section is closed. */
export async function loadFeatures(): Promise<Partial<Features> & { locks?: Locks; hidden?: Locks; updatedAt?: { toMillis(): number } }> {
  const s = await getDoc(doc(db, 'site_settings', 'features'))
  return s.exists() ? (s.data() as Partial<Features> & { locks?: Locks; hidden?: Locks }) : {}
}

/** Opens or closes a section for everyone; devices see it the next time they open the home page. */
export async function saveFeature(key: Feature, on: boolean) {
  await setDoc(doc(db, 'site_settings', 'features'), { [key]: on, updatedAt: serverTimestamp() }, { merge: true })
}

/** Saves the hierarchical lock map (only `true` = locked keys are stored). */
export async function saveLocks(locks: Locks) {
  const clean: Locks = {}
  for (const [k, v] of Object.entries(locks)) if (v) clean[k] = true
  await setDoc(doc(db, 'site_settings', 'features'), { locks: clean, updatedAt: serverTimestamp() }, { merge: true })
}

/** Saves the hierarchical hidden map (only `true` = hidden keys are stored). */
export async function saveHidden(hidden: Locks) {
  const clean: Locks = {}
  for (const [k, v] of Object.entries(hidden)) if (v) clean[k] = true
  await setDoc(doc(db, 'site_settings', 'features'), { hidden: clean, updatedAt: serverTimestamp() }, { merge: true })
}

export type StoryPinRecord = {
  id: string
  pin: string
  label: string
  hash: string
  active: boolean
  createdAt: number
}

/** Loads the admin-only plaintext Story Books PIN list from site_settings/story_pins. */
export async function loadStoryPins(): Promise<StoryPinRecord[]> {
  const s = await getDoc(doc(db, 'site_settings', 'story_pins'))
  if (!s.exists()) return []
  const raw = (s.data() as { pins?: unknown }).pins
  return Array.isArray(raw) ? (raw as StoryPinRecord[]) : []
}

/** Saves the admin PIN list to site_settings/story_pins and publishes active hashes to site_settings/features. */
export async function saveStoryPins(pins: StoryPinRecord[]): Promise<string[]> {
  const hashes = Array.from(new Set(pins.filter((p) => p.active && p.hash).map((p) => p.hash)))
  await Promise.all([
    setDoc(doc(db, 'site_settings', 'story_pins'), { pins, updatedAt: serverTimestamp() }),
    setDoc(doc(db, 'site_settings', 'features'), { storyPinHashes: hashes, updatedAt: serverTimestamp() }, { merge: true }),
  ])
  return hashes
}

// ---------- dates and sums ----------

const DAY = 86_400_000
/** Bangladesh day of a time. */
export const dayOf = (ms: number) => new Date(ms + 6 * 3600_000).toISOString().slice(0, 10)
export const addDays = (date: string, n: number) => new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10)
export function daysBetween(from: string, to: string) {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

/** Adds numbers in b into a (numbers, arrays of numbers by position, maps); a text is kept the first time it is seen (host names). */
export function mergeSum<T extends object>(a: T, b: object): T {
  const A = a as Record<string, unknown>
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === 'number') A[k] = (typeof A[k] === 'number' ? (A[k] as number) : 0) + v
    else if (Array.isArray(v)) {
      const t = Array.isArray(A[k]) ? (A[k] as number[]) : []
      A[k] = v.map((x, i) => (typeof x === 'number' ? (t[i] ?? 0) + x : x))
    } else if (v && typeof v === 'object') A[k] = mergeSum((A[k] && typeof A[k] === 'object' && !Array.isArray(A[k]) ? A[k] : {}) as object, v)
    else if (typeof v === 'string' && !(k in A)) A[k] = v
  }
  return a
}

export const emptyDaily = (date: string): Daily => ({
  date,
  sessions: 0,
  sessionsWithoutLearner: 0,
  installs: 0,
  children: 0,
  newChildren: 0,
  returningChildren: 0,
  minutes: 0,
  answers: 0,
  right: 0,
  quizzes: 0,
  quizAsked: 0,
  quizFirstTry: 0,
  xp: 0,
  lessonsOpened: 0,
  lessonsDone: 0,
  levelsStarted: 0,
  levelsCleared: 0,
  preschoolRounds: 0,
  liveResults: 0,
  by: { classNo: {}, device: {}, os: {}, lang: {}, appVersion: {}, country: {}, hour: {} },
  childrenBy: { classNo: {}, country: {}, district: {}, age: {} },
  pages: {},
  books: {},
  lessons: {},
  games: {},
  preschool: {},
  items: {},
  wrong: {},
  live: { live: 0, homework: 0, players: 0 },
  liveGames: emptyLiveGames(),
})

/** Every day of a range, with empty days filled in, and their sum. */
export function rangeOf(all: Daily[], from: string, to: string) {
  const byDate = new Map(all.map((d) => [d.date, d]))
  const days = daysBetween(from, to).map((d) => byDate.get(d) ?? emptyDaily(d))
  const sum = days.reduce((acc, d) => mergeSum(acc, { ...d, date: undefined }), emptyDaily(`${from}..${to}`))
  return { days, sum }
}

/** Relative change, or null when there is nothing to compare with. */
export const change = (now: number, before: number) => (before > 0 ? (now - before) / before : null)
