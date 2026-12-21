/**
 * Combines a child's progress from two places (this device and the cloud, or two devices).
 * Nothing learned is lost: the better or newer value of each piece wins.
 */
import type { Card, Streak } from '../srs'
import { mergeRating } from '../rating/learner'
import { emptyKid, LIVE_LIMIT, type KidProgress, type LessonResult, type LiveResult, type QuizLog, type SciRecord } from '../progress/ProgressStore'

export const LOG_LIMIT = 300

function maxRecord(a: Record<string, number>, b: Record<string, number>) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

function mergeStreak(a: Streak, b: Streak): Streak {
  if (!a.lastDay) return b
  if (!b.lastDay) return a
  if (a.lastDay !== b.lastDay) return a.lastDay > b.lastDay ? a : b
  return a.count >= b.count ? a : b
}

function mergeLesson(a: LessonResult, b: LessonResult): LessonResult {
  return {
    stars: Math.max(a.stars, b.stars),
    best: Math.max(a.best, b.best),
    last: a.attempts >= b.attempts ? a.last : b.last,
    attempts: Math.max(a.attempts, b.attempts),
    doneAt: Math.min(a.doneAt, b.doneAt),
  }
}

/** The card that was practised more is the more recent one. */
function mergeCard(a: Card, b: Card): Card {
  if (a.seen !== b.seen) return a.seen > b.seen ? a : b
  return a.due >= b.due ? a : b
}

function mergeMap<T>(a: Record<string, T>, b: Record<string, T>, fn: (x: T, y: T) => T) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? fn(out[k], v) : v
  return out
}

function mergeLog(a: QuizLog[], b: QuizLog[]): QuizLog[] {
  const seen = new Map<string, QuizLog>()
  for (const l of [...a, ...b]) seen.set(`${l.at}|${l.lessonId ?? ''}`, l)
  return [...seen.values()].sort((x, y) => x.at - y.at).slice(-LOG_LIMIT)
}

/** Live quiz games from both sides, each once (by game id), newest last. */
function mergeLive(a: LiveResult[], b: LiveResult[]): LiveResult[] {
  const seen = new Map<string, LiveResult>()
  for (const g of [...b, ...a]) seen.set(g.id, g)
  return [...seen.values()].sort((x, y) => x.at - y.at).slice(-LIVE_LIMIT)
}

/** A Science Lab record from two places: the best score, the first start and the latest recorded result win. */
export function mergeSci(a: SciRecord, b: SciRecord): SciRecord {
  const done = (a.doneAt ?? 0) >= (b.doneAt ?? 0) ? a : b
  const out: SciRecord = {}
  const best = Math.max(a.best ?? -1, b.best ?? -1)
  if (best >= 0) out.best = best
  const of = a.of ?? b.of
  if (of !== undefined) out.of = of
  const starts = [a.homeAt, b.homeAt].filter((x): x is number => !!x)
  if (starts.length) out.homeAt = Math.min(...starts)
  if (done.doneAt) {
    out.doneAt = done.doneAt
    if (done.pick !== undefined) out.pick = done.pick
  }
  return out
}

/**
 * Progress from a side that has not seen the latest reset: only what happened after the
 * reset is kept (quizzes and lessons finished later, e.g. on a device that was offline).
 */
function afterReset(k: KidProgress, resetAt: number): KidProgress {
  if ((k.resetAt ?? 0) >= resetAt) return k
  const log = k.log.filter((l) => l.at > resetAt)
  return {
    ...emptyKid(),
    xp: log.reduce((s, l) => s + l.xp, 0),
    lessons: Object.fromEntries(Object.entries(k.lessons).filter(([, r]) => r.doneAt > resetAt)),
    log,
    ...(k.live?.some((g) => g.at > resetAt) ? { live: k.live.filter((g) => g.at > resetAt) } : {}),
    resetAt,
  }
}

/** `a` is this device; on a tie its "last lesson" is kept. */
export function mergeKid(a: KidProgress, b: KidProgress): KidProgress {
  const resetAt = Math.max(a.resetAt ?? 0, b.resetAt ?? 0)
  if (resetAt > 0) {
    a = afterReset(a, resetAt)
    b = afterReset(b, resetAt)
  }
  const play = mergeMap(a.play ?? {}, b.play ?? {}, (x, y) => (x.rounds >= y.rounds ? x : y))
  const live = mergeLive(a.live ?? [], b.live ?? [])
  const science = mergeMap(a.science ?? {}, b.science ?? {}, mergeSci)
  // A side that has not seen the latest reset brings no rating (afterReset starts it empty).
  const rating = mergeRating(a.rating, b.rating)
  return {
    ...(resetAt > 0 ? { resetAt } : {}),
    ...(Object.keys(play).length ? { play } : {}),
    stars: maxRecord(a.stars, b.stars),
    completed: { ...b.completed, ...a.completed },
    xp: Math.max(a.xp, b.xp),
    streak: mergeStreak(a.streak, b.streak),
    lessons: mergeMap(a.lessons, b.lessons, mergeLesson),
    cards: mergeMap(a.cards, b.cards, mergeCard),
    log: mergeLog(a.log, b.log),
    ...(live.length ? { live } : {}),
    ...(Object.keys(science).length ? { science } : {}),
    ...(rating ? { rating } : {}),
    ...((a.lastLessonId ?? b.lastLessonId) ? { lastLessonId: a.lastLessonId ?? b.lastLessonId } : {}),
  }
}

/** JSON with object keys sorted, so the same data always gives the same text. */
function stable(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(stable).join(',')}]`
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable(o[k])}`)
      .join(',')}}`
  }
  return JSON.stringify(x)
}

/** A short text that changes whenever anything that is synced changes (key order ignored). */
export function fingerprint(x: unknown): string {
  const s = stable(x)
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return `${s.length}-${h.toString(16)}`
}
