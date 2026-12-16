/**
 * The weekly goal: a few lessons, quizzes or games each week. Worked out from progress that is
 * already kept (nothing extra is stored). The week starts on Saturday, as in Bangladesh.
 *
 * What counts, each once:
 *  - a finished quiz or review (the quiz log);
 *  - a lesson read to the end without a quiz (its first finish time);
 *  - a game played that week (each game counts once a week; only its last play time is kept,
 *    so for earlier weeks a game counts in the week it was last played).
 */
import type { KidProgress } from './progress/ProgressStore'

export const WEEKLY_GOAL = 3
const DAY = 86_400_000

/** Saturday 00:00 (local time) of the week that holds `t`. */
export function weekStart(t: number): number {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  // getDay(): Sunday 0 ... Saturday 6, so days since Saturday is (day + 1) % 7.
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7))
  return d.getTime()
}

/** The times of everything that counts toward a weekly goal. */
export function activityTimes(kid: KidProgress): number[] {
  const times = kid.log.map((l) => l.at)
  // A quiz finishes its lesson at the same moment it is logged; only reading-only finishes are extra.
  const quizAt = new Set(kid.log.map((l) => `${l.lessonId}@${l.at}`))
  for (const [id, r] of Object.entries(kid.lessons)) if (r.doneAt && !quizAt.has(`${id}@${r.doneAt}`)) times.push(r.doneAt)
  for (const p of Object.values(kid.play ?? {})) if (p.rounds > 0 && p.lastAt) times.push(p.lastAt)
  return times
}

export type WeekGoal = {
  done: number
  goal: number
  reached: boolean
  /** Start of this week (Saturday 00:00). */
  start: number
  /** Whole days left in this week, counting today (1 on Friday). */
  daysLeft: number
}

export function weeklyGoal(kid: KidProgress, t: number, goal = WEEKLY_GOAL): WeekGoal {
  const start = weekStart(t)
  const end = weekStart(start + 8 * DAY)
  const done = activityTimes(kid).filter((x) => x >= start && x < end).length
  const today = new Date(t)
  today.setHours(0, 0, 0, 0)
  return { done, goal, reached: done >= goal, start, daysLeft: Math.max(1, Math.round((end - today.getTime()) / DAY)) }
}

/** How many weeks (this one included) reached the goal. */
export function weeksReached(kid: KidProgress, goal = WEEKLY_GOAL): number {
  const perWeek = new Map<number, number>()
  for (const x of activityTimes(kid)) {
    const w = weekStart(x)
    perWeek.set(w, (perWeek.get(w) ?? 0) + 1)
  }
  return [...perWeek.values()].filter((n) => n >= goal).length
}
