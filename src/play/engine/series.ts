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
  /** Which games count towards the total ("best N of M"; all of them otherwise). */
  counted: boolean[]
  /** Sum of the counted games' scores. */
  total: number
  /** Sum of the counted games' maxima (missed games included). */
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

/**
 * `bestOf` (0 = every game): count only each player's best N games, chosen by their percent of each game's
 * maximum (a missed game is 0%), the usual "lowest quiz dropped" rule. Players are then ranked by percent,
 * because the counted maxima can differ from player to player.
 */
export function seriesStandings(gamesIn: SeriesGame[], bestOf = 0): SeriesStandings {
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
          counted: games.map(() => true),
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
  const best = bestOf > 0 && bestOf < games.length ? bestOf : 0
  const list = [...rows.values()].map(({ lastDate: _lastDate, ...r }) => {
    if (best) {
      const order = r.perGamePct.map((p, i) => ({ i, p: p ?? 0 })).sort((a, b) => b.p - a.p || a.i - b.i)
      const keep = new Set(order.slice(0, best).map((x) => x.i))
      r.counted = games.map((_, i) => keep.has(i))
      r.total = r.perGame.reduce<number>((a, x, i) => a + (keep.has(i) ? (x ?? 0) : 0), 0)
      r.max = maxOf.reduce((a, m, i) => a + (keep.has(i) ? m : 0), 0)
    }
    return { ...r, percent: r.max ? Math.max(0, (r.total / r.max) * 100) : 0 }
  })
  // Ties share a rank (equal total, or equal percent under "best N").
  const value = (r: SeriesRow) => (best ? Math.round(r.percent * 1000) : r.total)
  list.sort((a, b) => value(b) - value(a) || b.total - a.total || b.played - a.played || a.name.localeCompare(b.name))
  list.forEach((r, i) => (r.rank = i > 0 && value(r) === value(list[i - 1]) ? list[i - 1].rank : i + 1))
  return {
    games: games.map((g, i) => ({ id: g.id, title: g.title, date: g.date, max: maxOf[i], players: g.report.players.filter((p) => !p.removed).length })),
    rows: list,
  }
}

/** Bonus marks out of `outOf`, in proportion to the share of the series maximum, to two decimals. */
export const bonusMarks = (percent: number, outOf: number) => Math.round(((Math.min(100, Math.max(0, percent)) / 100) * outOf + Number.EPSILON) * 100) / 100
