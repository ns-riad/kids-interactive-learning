/** Leaderboard shapes and sums with no Firebase in them (the page uses them before the board arrives). */

export type Entry = { rank: number; k: string; n: string; a: string; c: string; cl: number; s: number }
/** `ladder`: scores high to low (`s`) and how many learners have each (`n`). */
export type Board = { total: number; exact: boolean; ladder: { s: number[]; n: number[] }; top: Entry[] }
export type BoardDoc = { period: string; key: string; scope: string; date: string; learners: number; boards: Record<string, Board> }
type PeriodScores = { key: string; xp: number; subj?: Record<string, number>; stars?: Record<string, number>; live?: number }
/** A weekly challenge medal: place in the class top 10 of a week (scripts/analytics/boards.mjs). */
export type Award = { week: string; cat: string; place: number; score: number; of: number }
export type Rating = { r: number; n: number }
export type Mine = { periods?: Record<string, PeriodScores>; ratings?: Record<string, Rating>; awards?: Award[]; hidden?: boolean; adminHidden?: boolean; deleted?: boolean }

/** As scripts/analytics/ratings.mjs (a test keeps them equal). */
export const START = 1000
export const PROVISIONAL = 20
export const BANDS = [0, 1050, 1200, 1350, 1500]
export const bandOf = (r: number) => BANDS.filter((b) => r >= b).length - 1

/** The learner's own score in a category, for the period of a board (as scoresOf in boards.mjs). */
export function myScore(mine: Mine | null, period: string, key: string, cat: string, classNo: number): number {
  if (cat.startsWith('rating-')) {
    const r = mine?.ratings?.[cat.slice(7)]
    return r && r.n >= PROVISIONAL ? Math.round(r.r) : 0
  }
  const p = mine?.periods?.[period]
  if (!p || p.key !== key) return 0
  if (cat === 'xp' || cat === `class${classNo}`) return p.xp ?? 0
  if (cat.startsWith('class')) return 0
  if (cat === 'live') return p.live ?? 0
  if (cat.startsWith('game-')) return p.stars?.[cat.slice(5)] ?? 0
  return p.subj?.[cat] ?? 0
}

/** Rank of a score on a board's ladder: 1 + learners with a higher score. */
export const rankOn = (ladder: Board['ladder'], score: number) => ladder.s.reduce((above, s, i) => (s > score ? above + ladder.n[i] : above), 0) + 1
