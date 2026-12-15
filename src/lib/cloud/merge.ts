/**
 * Combines a child's progress from two places (this device and the cloud, or two devices).
 * Nothing learned is lost: the better or newer value of each piece wins.
 */
import type { Card, Streak } from '../srs'
import type { KidProgress, LessonResult, QuizLog } from '../progress/ProgressStore'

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

/** `a` is this device; on a tie its "last lesson" is kept. */
export function mergeKid(a: KidProgress, b: KidProgress): KidProgress {
  return {
    stars: maxRecord(a.stars, b.stars),
    completed: { ...b.completed, ...a.completed },
    xp: Math.max(a.xp, b.xp),
    streak: mergeStreak(a.streak, b.streak),
    lessons: mergeMap(a.lessons, b.lessons, mergeLesson),
    cards: mergeMap(a.cards, b.cards, mergeCard),
    log: mergeLog(a.log, b.log),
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
