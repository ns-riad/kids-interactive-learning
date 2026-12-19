/**
 * Keeps every learner's Khelaghor Learning Rating up to date as they learn, and puts it on the live leaderboard
 * (docs/plans/learning-rating.md). Wraps the progress store's answer and Pre-School calls (like activity.ts);
 * Creative zone levels report through `rating.level`. The rating itself is worked out on the device, so it moves
 * at once, even offline. The board entry (live_ratings/{childId}) is sent a few seconds after a quiz or level and
 * at most every 20 seconds otherwise; liveCloud.ts (loaded only then) does the Firebase part.
 */
import { now } from '../clock'
import { drawingMeta } from '../drawings'
import { importOrReload } from '../newVersion'
import type { ProgressStore } from '../progress/ProgressStore'
import { studentCode } from '../analytics/studentCode'
import { dayKey } from '../srs'
import type { Difficulty } from './engine.mjs'
import { bootstrap, rateAnswer, rateLevel, rateRound, snapshot, type LiveEntry, type RatingState } from './learner'

const SENT_KEY = 'khelaghor.liveRating.v1'
const DIFF_KEY = 'khelaghor.difficulty.v1'
/** Delays before sending: after a quiz or level, and after any other change. Rules refuse sends under 10 s apart. */
const SOON = 3_000
const LATER = 20_000
const MIN_GAP = 12_000

const cloud = () => importOrReload(() => import('./liveCloud'))

let diff: Difficulty | null = null
try {
  const c = JSON.parse(localStorage.getItem(DIFF_KEY) ?? 'null') as { day: string; items: Difficulty } | null
  diff = c?.items ?? null
} catch {
  /* no cache */
}

/** Drawings of a learner (for the "Little artist" medal), from the device's drawing list. */
export const drawingsOf = (kidId: string) => Object.entries(drawingMeta()).filter(([k, v]) => k.startsWith(`${kidId}:`) && !v.gone).length

/** The learner's board entry as it stands now (also used by the leaderboard page for the learner's own card). */
export function entryFor(store: ProgressStore, kidId: string, at = now()): LiveEntry | null {
  const d = store.get()
  const p = d.profiles.find((x) => x.id === kidId)
  const k = d.kids[kidId]
  if (!p || !k) return null
  return snapshot(p, k, k.rating ?? bootstrap(k, at, diff), studentCode(kidId), drawingsOf(kidId), at)
}

/** For pages to report what happened (does nothing until startRating runs). */
export const rating = {
  level: (_game: string, _level: number, _stars: number) => {},
}

/**
 * Starts rating on this device. Local development keeps the rating on the device and sends nothing; the
 * published site and emulator runs send the board entry.
 */
export function startRating(store: ProgressStore) {
  if (typeof window === 'undefined' || import.meta.env.MODE === 'test') return
  const send = !import.meta.env.DEV || !!import.meta.env.VITE_FIREBASE_EMULATOR
  // Replaced below when this device sends board entries.
  let schedule: (kidId: string | null, wait: number) => void = () => {}

  /** Applies a change to a learner's rating, first giving them one from their history if they have none. */
  const update = (kidId: string | null, fn: ((s: RatingState, at: number) => RatingState) | null) => {
    if (!kidId) return
    const d = store.get()
    const k = d.kids[kidId]
    const p = d.profiles.find((x) => x.id === kidId)
    if (!k || !p) return
    const at = now()
    let s = k.rating ?? bootstrap(k, at, diff)
    const today = dayKey(at)
    if (s.d0?.day !== today) s = { ...s, d0: { day: today, rating: snapshot(p, k, s, studentCode(kidId), drawingsOf(kidId), at).rating } }
    if (fn) s = fn(s, at)
    if (s !== k.rating) store.setRating(kidId, s)
  }

  // ---------- the store calls that move the rating ----------
  const answer = store.answer.bind(store)
  store.answer = (itemId, correct, firstTry) => {
    answer(itemId, correct, firstTry)
    if (firstTry) safe(() => update(store.get().activeId, (s, at) => rateAnswer(s, itemId, correct, at, diff)))
  }
  const round = store.playRound.bind(store)
  store.playRound = (activityId, firstTry) => {
    round(activityId, firstTry)
    safe(() => update(store.get().activeId, (s, at) => rateRound(s, activityId, firstTry, at)))
  }
  const finish = store.finishQuiz.bind(store)
  store.finishQuiz = (lessonId, r) => {
    finish(lessonId, r)
    schedule(store.get().activeId, SOON)
  }
  rating.level = (game, level, stars) =>
    safe(() => {
      update(store.get().activeId, (s, at) => rateLevel(s, game, level, stars, at, diff))
      schedule(store.get().activeId, SOON)
    })

  // A learner with history but no rating gets one as soon as they are picked.
  let active: string | null = null
  const onChange = () => {
    const d = store.get()
    if (d.activeId !== active) {
      active = d.activeId
      if (active && !d.kids[active]?.rating) safe(() => update(active, null))
    }
    schedule(d.activeId, LATER)
  }
  store.subscribe(onChange)
  onChange()

  // ---------- sending the board entry ----------
  if (!send) return
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const lastSent = new Map<string, number>()
  const sentPrint = (): Record<string, string> => {
    try {
      return JSON.parse(localStorage.getItem(SENT_KEY) ?? '{}') as Record<string, string>
    } catch {
      return {}
    }
  }
  schedule = (kidId, wait) => {
    if (!kidId) return
    const due = Math.max(wait, MIN_GAP - (Date.now() - (lastSent.get(kidId) ?? 0)))
    const t = timers.get(kidId)
    if (t) {
      if (wait >= LATER) return // a send is already waiting
      clearTimeout(t)
    }
    timers.set(
      kidId,
      setTimeout(() => {
        timers.delete(kidId)
        void publish(kidId)
      }, due),
    )
  }
  const publish = async (kidId: string) => {
    if (!navigator.onLine) return
    const e = entryFor(store, kidId)
    if (!e || (!e.rating && !e.quizzes && !e.levels)) return
    // Nothing new since the last send (the time of the last game alone does not count).
    const print = JSON.stringify({ ...e, m: { ...e.m, t: { ...e.m.t, at: 0 }, c: { ...e.m.c, at: 0 } } })
    const sent = sentPrint()
    if (sent[kidId] === print) return
    try {
      const c = await cloud()
      lastSent.set(kidId, Date.now())
      await c.publishLive(kidId, e)
      sent[kidId] = print
      localStorage.setItem(SENT_KEY, JSON.stringify(sent))
    } catch (err) {
      // Usually: the learner is not registered yet, or is hidden. Try again later.
      console.warn('live rating: not sent yet', err)
      schedule(kidId, 60_000)
    }
  }
  // The first send of a visit also refreshes the entry after days away (skill and consistency fade).
  schedule(store.get().activeId, 10_000)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') for (const id of [...timers.keys()]) schedule(id, 0)
  })
  window.addEventListener('online', () => schedule(store.get().activeId, 2000))

  // Question and level difficulties measured by the nightly job: read once a day.
  setTimeout(() => {
    const today = dayKey(now())
    try {
      const c = JSON.parse(localStorage.getItem(DIFF_KEY) ?? 'null') as { day: string } | null
      if (c?.day === today) return
    } catch {
      /* read again */
    }
    void cloud()
      .then((c) => c.loadDifficulty())
      .then((items) => {
        if (!items) return
        diff = items
        localStorage.setItem(DIFF_KEY, JSON.stringify({ day: today, items }))
      })
      .catch(() => {})
  }, 15_000)
}

function safe(fn: () => void) {
  try {
    fn()
  } catch (e) {
    console.warn('rating', e)
  }
}
