/** Leaderboard shapes and sums with no Firebase in them (the page uses them before the board arrives). */

export type Entry = { rank: number; k: string; n: string; a: string; c: string; cl: number; s: number }
/** `ladder`: scores high to low (`s`) and how many learners have each (`n`). */
export type Board = { total: number; exact: boolean; ladder: { s: number[]; n: number[] }; top: Entry[] }
export type BoardDoc = { period: string; key: string; scope: string; date: string; learners: number; boards: Record<string, Board> }
type PeriodScores = { key: string; xp: number; subj?: Record<string, number>; stars?: Record<string, number>; live?: number }
export type Mine = { periods?: Record<string, PeriodScores>; hidden?: boolean; adminHidden?: boolean; deleted?: boolean }

/** The learner's own score in a category, for the period of a board (as scoresOf in boards.mjs). */
export function myScore(mine: Mine | null, period: string, key: string, cat: string, classNo: number): number {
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
