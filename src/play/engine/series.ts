/**
 * A series (tournament): several games with a running total, for example the weekly quizzes of one course.
 * Players have a new guest identity in each game, so they are matched by student ID when the game asked for
 * one, otherwise by nickname (case and spacing ignored). A missed game counts 0 out of that game's maximum.
 * Pure functions, no Firebase.
 */
import type { Report } from './score'

export type SeriesGame = { id: string; title: string; date: number; report: Report }

export type SeriesRow = {
  key: string
  /** The name used in the most recent game played. */
  name: string
  studentId: string
  /** Score in each game, in the order of `games`; null when not played. */
  perGame: (number | null)[]
  /** Percent of the maximum in each game; null when not played. */
  perGamePct: (number | null)[]
  total: number
  /** Sum of every game's maximum (missed games included). */
  max: number
  percent: number
  played: number
  /** Games won (rank 1). */
  wins: number
  bestRank: number | null
  rank: number
}

export type SeriesStandings = { games: { id: string; title: string; date: number; max: number; players: number }[]; rows: SeriesRow[] }

/** How a player is recognised across games. */
export function playerKey(p: { studentId: string; nickname: string }): string {
  const id = p.studentId.trim().toLowerCase().replace(/\s+/g, '')
  if (id) return `id:${id}`
  return `name:${p.nickname.trim().toLowerCase().replace(/\s+/g, ' ')}`
}

export function seriesStandings(gamesIn: SeriesGame[]): SeriesStandings {
  const games = [...gamesIn].sort((a, b) => a.date - b.date)
  const maxOf = games.map((g) => g.report.summary.maxScore)
  const totalMax = maxOf.reduce((a, b) => a + b, 0)
  const rows = new Map<string, SeriesRow & { lastDate: number }>()
  games.forEach((g, gi) => {
    for (const p of g.report.players) {
      if (p.removed) continue
      const key = playerKey(p)
      let r = rows.get(key)
      if (!r) {
        r = {
          key,
          name: p.nickname,
          studentId: p.studentId,
          perGame: games.map(() => null),
          perGamePct: games.map(() => null),
          total: 0,
          max: totalMax,
          percent: 0,
          played: 0,
          wins: 0,
          bestRank: null,
          rank: 0,
          lastDate: -Infinity,
        }
        rows.set(key, r)
      }
      // The same person twice in one game (joined from two devices): keep the better score.
      const before = r.perGame[gi]
      if (before !== null && before >= p.score) continue
      if (before === null) r.played++
      else r.total -= before
      r.perGame[gi] = p.score
      r.perGamePct[gi] = maxOf[gi] ? Math.max(0, (p.score / maxOf[gi]) * 100) : 0
      r.total += p.score
      if (p.rank === 1) r.wins++
      r.bestRank = r.bestRank === null ? p.rank : Math.min(r.bestRank, p.rank)
      if (g.date >= r.lastDate) {
        r.name = p.nickname
        if (p.studentId) r.studentId = p.studentId
        r.lastDate = g.date
      }
    }
  })
  const list = [...rows.values()].map(({ lastDate: _lastDate, ...r }) => ({ ...r, percent: totalMax ? Math.max(0, (r.total / totalMax) * 100) : 0 }))
  list.sort((a, b) => b.total - a.total || b.played - a.played || a.name.localeCompare(b.name))
  list.forEach((r, i) => (r.rank = i > 0 && r.total === list[i - 1].total ? list[i - 1].rank : i + 1))
  return {
    games: games.map((g, i) => ({ id: g.id, title: g.title, date: g.date, max: maxOf[i], players: g.report.players.filter((p) => !p.removed).length })),
    rows: list,
  }
}

/** Bonus marks out of `outOf`, in proportion to the share of the series maximum, to two decimals. */
export const bonusMarks = (percent: number, outOf: number) => Math.round(((Math.min(100, Math.max(0, percent)) / 100) * outOf + Number.EPSILON) * 100) / 100
