/**
 * Activity sessions (analytics phase B, docs/archive/analytics-and-leaderboards.md, section 7).
 *
 * One session per visit and learner: the pages opened, lessons opened and finished, quizzes, first-try
 * answers per question (and which wrong choice was picked), Creative zone levels started and cleared,
 * Pre-School rounds and live quiz results, plus a short feed of milestones for the admin activity log.
 * A new session starts after 30 minutes without activity, or when another learner is picked.
 *
 * Kept apart from the learner's progress, so clearing progress does not erase it. This file has no
 * Firebase code: sessions live in localStorage until activityCloud.ts (loaded only then) saves them,
 * about every 3 minutes and when the page is hidden, so a visit costs 3 to 5 writes and nothing is lost
 * offline. Raw sessions are deleted after 90 days (expireAt) by the daily job of phase C.
 */
import { now } from '../clock'
import { importOrReload } from '../newVersion'
import type { ProgressStore } from '../progress/ProgressStore'
import { deviceInfo } from './registry'

const KEY = 'khelaghor.activity.v1'
const IDLE = 30 * 60_000
const FIRST_SEND = 60_000
const SEND_EVERY = 3 * 60_000
const KEEP_DAYS = 90
const MAX_UNSENT = 20

/** Caps, the same as firestore.rules, so a session never grows past what the rules accept. */
export const CAPS = { pages: 100, lessons: 80, quizzes: 50, items: 300, wrong: 150, games: 10, preschool: 30, live: 20, feed: 60 }

export type FeedItem = { at: number; type: 'lessonDone' | 'quizDone' | 'levelCleared' | 'liveResult'; ref: string; v?: number }

export type Session = {
  id: string
  childId: string | null
  classNo: number | null
  country: string | null
  startedAt: number
  lastAt: number
  /** Page opens by normalised address, such as /book/c1-bangla/:n. */
  pages: Record<string, number>
  lessons: Record<string, { opened: number; done: number }>
  quizzes: { lessonId: string | null; asked: number; firstTry: number; xp: number; ms: number }[]
  /** First-try answers per quiz item: [right, wrong]. */
  items: Record<string, [number, number]>
  /** Wrong first choices per quiz item: choice index to count. */
  wrong: Record<string, Record<string, number>>
  /** Creative zone: levels started and best stars of cleared levels, time played. */
  games: Record<string, { started: Record<string, number>; cleared: Record<string, number>; ms: number }>
  preschool: Record<string, { rounds: number; firstTry: number }>
  live: { gameId: string; mode: string; score: number; rank: number; players: number }[]
  feed: FeedItem[]
  answers: number
  right: number
}

type State = { current: Session | null; unsent: Session[]; dirty: boolean }

const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export function emptySession(at: number, child: { id: string; classNo: number; country?: string } | null): Session {
  return {
    id: newId(),
    childId: child?.id ?? null,
    classNo: child?.classNo ?? null,
    country: child ? (child.country ?? 'BD') : null,
    startedAt: at,
    lastAt: at,
    pages: {},
    lessons: {},
    quizzes: [],
    items: {},
    wrong: {},
    games: {},
    preschool: {},
    live: [],
    feed: [],
    answers: 0,
    right: 0,
  }
}

/** Page addresses without ids that would make every visit unique: numbers become :n, live quiz ids go. */
export function pageKey(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean)
  if (parts[0] === 'play') return '/' + parts.slice(0, 2).join('/')
  return '/' + parts.map((p) => (/^\d+$/.test(p) ? ':n' : p)).join('/')
}

const roomFor = (map: Record<string, unknown>, key: string, cap: number) => key in map || Object.keys(map).length < cap

// ---------- the recorder (pure enough to test) ----------

export function createRecorder(getChild: () => { id: string; classNo: number; country?: string } | null, clock: () => number = now) {
  let state: State = { current: null, unsent: [], dirty: false }
  let quizStart = 0
  const levelStart = new Map<string, number>()

  /** The session to record into: a new one after a long pause or when another learner is picked. */
  const cur = (): Session => {
    const at = clock()
    const child = getChild()
    let s = state.current
    const otherChild = s && child && s.childId && s.childId !== child.id
    if (!s || at - s.lastAt > IDLE || otherChild) {
      if (s) state.unsent = [...state.unsent, s].slice(-MAX_UNSENT)
      s = emptySession(at, child)
    } else if (!s.childId && child) {
      // Picking a learner at the start of a visit keeps the same visit.
      s = { ...s, childId: child.id, classNo: child.classNo, country: child.country ?? 'BD' }
    }
    s.lastAt = at
    state.current = s
    state.dirty = true
    return s
  }
  const feed = (s: Session, item: Omit<FeedItem, 'at'>) => {
    if (s.feed.length < CAPS.feed) s.feed.push({ at: clock(), ...item })
  }

  return {
    get state() {
      return state
    },
    set state(s: State) {
      state = s
    },
    page(pathname: string) {
      const s = cur()
      const k = pageKey(pathname)
      if (roomFor(s.pages, k, CAPS.pages)) s.pages[k] = (s.pages[k] ?? 0) + 1
    },
    lessonOpened(lessonId: string) {
      const s = cur()
      if (!roomFor(s.lessons, lessonId, CAPS.lessons)) return
      const l = (s.lessons[lessonId] ??= { opened: 0, done: 0 })
      l.opened++
    },
    lessonDone(lessonId: string) {
      const s = cur()
      if (roomFor(s.lessons, lessonId, CAPS.lessons)) (s.lessons[lessonId] ??= { opened: 0, done: 0 }).done++
      feed(s, { type: 'lessonDone', ref: lessonId })
    },
    answer(itemId: string, correct: boolean, firstTry: boolean) {
      const s = cur()
      if (!quizStart) quizStart = clock()
      if (!firstTry) return
      s.answers++
      if (correct) s.right++
      if (roomFor(s.items, itemId, CAPS.items)) {
        const r = (s.items[itemId] ??= [0, 0])
        r[correct ? 0 : 1]++
      }
    },
    /** A Science Lab question answered on the first try: counted like a quiz answer, without timing a quiz. */
    scienceAnswer(itemId: string, correct: boolean) {
      const s = cur()
      s.answers++
      if (correct) s.right++
      if (roomFor(s.items, itemId, CAPS.items)) {
        const r = (s.items[itemId] ??= [0, 0])
        r[correct ? 0 : 1]++
      }
    },
    wrongChoice(itemId: string, choice: number) {
      const s = cur()
      if (!roomFor(s.wrong, itemId, CAPS.wrong)) return
      const w = (s.wrong[itemId] ??= {})
      w[choice] = (w[choice] ?? 0) + 1
    },
    quizDone(lessonId: string | null, r: { asked: number; firstTry: number; xp: number }) {
      const s = cur()
      const ms = quizStart ? clock() - quizStart : 0
      quizStart = 0
      if (s.quizzes.length < CAPS.quizzes) s.quizzes.push({ lessonId, ...r, ms })
      if (lessonId && roomFor(s.lessons, lessonId, CAPS.lessons)) (s.lessons[lessonId] ??= { opened: 0, done: 0 }).done++
      feed(s, { type: 'quizDone', ref: lessonId ?? 'review', v: r.asked ? Math.round((100 * r.firstTry) / r.asked) : 0 })
    },
    preschoolRound(activityId: string, firstTry: boolean) {
      const s = cur()
      if (!roomFor(s.preschool, activityId, CAPS.preschool)) return
      const p = (s.preschool[activityId] ??= { rounds: 0, firstTry: 0 })
      p.rounds++
      if (firstTry) p.firstTry++
    },
    levelStarted(game: string, level: number) {
      const s = cur()
      levelStart.set(`${game}:${level}`, clock())
      if (!roomFor(s.games, game, CAPS.games)) return
      const g = (s.games[game] ??= { started: {}, cleared: {}, ms: 0 })
      g.started[level] = (g.started[level] ?? 0) + 1
    },
    levelFinished(game: string, level: number, stars: number) {
      const s = cur()
      const began = levelStart.get(`${game}:${level}`)
      levelStart.delete(`${game}:${level}`)
      if (roomFor(s.games, game, CAPS.games)) {
        const g = (s.games[game] ??= { started: {}, cleared: {}, ms: 0 })
        if (began) g.ms += Math.min(clock() - began, IDLE)
        if (stars > 0) g.cleared[level] = Math.max(g.cleared[level] ?? 0, stars)
      }
      if (stars > 0) feed(s, { type: 'levelCleared', ref: `${game}:${level}`, v: stars })
    },
    liveResult(r: Session['live'][number]) {
      const s = cur()
      if (s.live.some((x) => x.gameId === r.gameId) || s.live.length >= CAPS.live) return
      s.live.push(r)
      feed(s, { type: 'liveResult', ref: r.mode, v: r.score })
    },
  }
}

// ---------- the running app ----------

let recorder: ReturnType<typeof createRecorder> | null = null

/** For pages to report what happened (all calls do nothing until startActivity runs). */
export const activity = {
  page: (p: string) => recorder?.page(p),
  wrongChoice: (itemId: string, choice: number) => recorder?.wrongChoice(itemId, choice),
  science: (itemId: string, correct: boolean) => recorder?.scienceAnswer(itemId, correct),
  levelStarted: (game: string, level: number) => recorder?.levelStarted(game, level),
  levelFinished: (game: string, level: number, stars: number) => recorder?.levelFinished(game, level, stars),
  liveResult: (r: Session['live'][number]) => recorder?.liveResult(r),
}

function load(): State | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (s && Array.isArray(s.unsent)) return s
    }
  } catch {
    /* unreadable: start fresh */
  }
  return null
}

/**
 * Starts recording for this device. Wraps the progress store's answer, quiz, lesson and Pre-School
 * calls (the store itself is unchanged), saves the session in localStorage after every change, and
 * sends sessions now and then.
 */
export function startActivity(store: ProgressStore) {
  if (typeof window === 'undefined' || import.meta.env.MODE === 'test') return
  // Local development sends nothing to the real database; with the emulators it does (tests).
  if (import.meta.env.DEV && !import.meta.env.VITE_FIREBASE_EMULATOR) return

  const rec = createRecorder(() => {
    const d = store.get()
    const p = d.profiles.find((x) => x.id === d.activeId)
    return p ? { id: p.id, classNo: p.classNo, country: p.country } : null
  })
  const saved = load()
  if (saved) rec.state = saved
  recorder = rec

  let timer: ReturnType<typeof setTimeout> | null = null
  let lastSent = 0
  let busy = false

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(rec.state))
    } catch {
      /* full or blocked: keep it in memory */
    }
  }
  const schedule = () => {
    if (timer) return
    const wait = lastSent ? Math.max(5000, SEND_EVERY - (Date.now() - lastSent)) : FIRST_SEND
    timer = setTimeout(() => {
      timer = null
      void send()
    }, wait)
  }
  const changed = () => {
    save()
    schedule()
  }

  const send = async () => {
    const st = rec.state
    if (busy || !navigator.onLine || (!st.dirty && !st.unsent.length)) return
    busy = true
    const batch = [...st.unsent, ...(st.current && st.dirty ? [st.current] : [])]
    // Copies, so recording can go on while sending.
    const snapshot = JSON.parse(JSON.stringify(batch)) as Session[]
    const sentIds = new Set(snapshot.map((s) => s.id))
    const lastAtOfCurrent = st.current?.lastAt
    try {
      const cloud = await importOrReload(() => import('./activityCloud'))
      await cloud.sendSessions(snapshot, deviceInfo(), KEEP_DAYS)
      lastSent = Date.now()
      const now = rec.state
      rec.state = {
        current: now.current,
        unsent: now.unsent.filter((s) => !sentIds.has(s.id)),
        // Still dirty if something was recorded while sending.
        dirty: now.current ? now.current.lastAt !== lastAtOfCurrent || !sentIds.has(now.current.id) : false,
      }
      save()
    } catch (e) {
      console.warn('activity: not sent yet', e)
    } finally {
      busy = false
      if (rec.state.dirty || rec.state.unsent.length) schedule()
    }
  }

  // The store calls that matter, wrapped (same object, so every page sees the wrapped versions).
  const wrap = <K extends 'answer' | 'finishQuiz' | 'finishReading' | 'openedLesson' | 'playRound'>(name: K, after: (...a: Parameters<ProgressStore[K]>) => void) => {
    const orig = store[name].bind(store) as (...a: Parameters<ProgressStore[K]>) => void
    ;(store[name] as unknown) = (...a: Parameters<ProgressStore[K]>) => {
      orig(...a)
      try {
        after(...a)
        changed()
      } catch (e) {
        console.warn('activity', e)
      }
    }
  }
  wrap('answer', (id, correct, first) => rec.answer(id, correct, first))
  wrap('finishQuiz', (lessonId, r) => rec.quizDone(lessonId, r))
  wrap('finishReading', (lessonId) => rec.lessonDone(lessonId))
  wrap('openedLesson', (lessonId) => rec.lessonOpened(lessonId))
  wrap('playRound', (id, first) => rec.preschoolRound(id, first))

  // Calls from pages (routes, wrong choices, Creative zone levels, live quiz results).
  for (const k of Object.keys(activity) as (keyof typeof activity)[]) {
    const call = activity[k] as (...a: unknown[]) => void
    ;(activity[k] as unknown) = (...a: unknown[]) => {
      call(...a)
      changed()
    }
  }

  // Leaving the page sends what is new, but not more than twice a minute (children switch apps a lot).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && Date.now() - lastSent > 30_000) void send()
  })
  window.addEventListener('online', () => setTimeout(() => void send(), 2000))
  // Sessions left from a visit that ended before they were sent.
  if (rec.state.unsent.length || rec.state.dirty) setTimeout(() => void send(), 20_000)
}
