/** Live quiz games saved to a learner (Phase 7 of the live quiz): totals and a grade for the gradebook. */
import type { LiveResult } from './progress/ProgressStore'
import { gradeFor, type Grade } from './srs'

export type LiveSummary = {
  games: number
  homework: number
  /** Marked questions over all games, and how many of them were right. */
  marked: number
  right: number
  accuracy: number | null
  grade: Grade | null
  podiums: number
  wins: number
  badges: number
}

export const liveAccuracy = (g: LiveResult): number | null => (g.marked > 0 ? Math.min(1, g.right / g.marked) : null)

export function liveSummary(live: LiveResult[] | undefined): LiveSummary {
  const all = live ?? []
  const marked = all.reduce((s, g) => s + g.marked, 0)
  const right = all.reduce((s, g) => s + Math.min(g.right, g.marked), 0)
  const accuracy = marked > 0 ? right / marked : null
  return {
    games: all.length,
    homework: all.filter((g) => g.mode === 'homework').length,
    marked,
    right,
    accuracy,
    grade: accuracy === null ? null : gradeFor(accuracy),
    podiums: all.filter((g) => g.badges.some((b) => b.id === 'podium')).length,
    wins: all.filter((g) => g.players > 1 && g.rank === 1 && g.score > 0).length,
    badges: all.reduce((s, g) => s + g.badges.length, 0),
  }
}
