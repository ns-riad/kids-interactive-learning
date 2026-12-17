/**
 * Team mode: players are grouped into 2 to 6 teams. A team's score is the average of its members' scores, so a
 * small team can beat a large one. Pure functions, no Firebase.
 */
import type { Player } from './types'

export const MAX_TEAMS = 6

/** Team names and colours, in order. The colour is the team's mark everywhere (lobby, boards, report). */
export const TEAMS = [
  { en: 'Red', bn: 'লাল', color: '#e0526b' },
  { en: 'Blue', bn: 'নীল', color: '#3a8ee6' },
  { en: 'Green', bn: 'সবুজ', color: '#2f9e63' },
  { en: 'Yellow', bn: 'হলুদ', color: '#e0a800' },
  { en: 'Purple', bn: 'বেগুনি', color: '#8e6cf0' },
  { en: 'Orange', bn: 'কমলা', color: '#f07a2a' },
] as const

export const teamName = (t: number, lang: 'bn' | 'en') => {
  const x = TEAMS[t]
  if (!x) return ''
  return lang === 'bn' ? `${x.bn} দল` : `Team ${x.en}`
}

export const validTeam = (t: unknown, count: number): t is number => typeof t === 'number' && Number.isInteger(t) && t >= 0 && t < count

/** The team with the fewest players (the first such), for a suggestion when someone joins. */
export function smallestTeam(players: Pick<Player, 'team' | 'removed'>[], count: number): number {
  const n = Array.from({ length: count }, () => 0)
  for (const p of players) if (!p.removed && validTeam(p.team, count)) n[p.team]++
  return n.indexOf(Math.min(...n))
}

/**
 * Evens out the teams: everyone keeps their team where possible, players without a team and players over a
 * team's fair share move to the smallest teams. Returns only the players whose team changes.
 */
export function balanceTeams(players: Pick<Player, 'uid' | 'team' | 'removed' | 'joinedAt'>[], count: number): Record<string, number> {
  const active = players.filter((p) => !p.removed).sort((a, b) => a.joinedAt - b.joinedAt)
  const cap = Math.ceil(active.length / count)
  const size = Array.from({ length: count }, () => 0)
  const moving: typeof active = []
  for (const p of active) {
    if (validTeam(p.team, count) && size[p.team] < cap) size[p.team]++
    else moving.push(p)
  }
  const out: Record<string, number> = {}
  for (const p of moving) {
    const t = size.indexOf(Math.min(...size))
    size[t]++
    if (p.team !== t) out[p.uid] = t
  }
  // A team may still be two or more short (everyone picked the same team): move the latest joiners over.
  for (;;) {
    const big = size.indexOf(Math.max(...size))
    const small = size.indexOf(Math.min(...size))
    if (size[big] - size[small] < 2) break
    const p = [...active].reverse().find((x) => (out[x.uid] ?? x.team) === big)
    if (!p) break
    out[p.uid] = small
    size[big]--
    size[small]++
  }
  return out
}

export type TeamRow = {
  team: number
  members: number
  /** Average of the members' scores, rounded. */
  score: number
  /** Sum of the members' scores. */
  total: number
  /** Average accuracy of the members, 0 to 100. */
  accuracy: number
  rank: number
}

/** Team standings from the ranked players. Every team is listed, also an empty one (score 0). */
export function teamRows(players: { team?: number; score: number; accuracy: number; removed: boolean }[], count: number): TeamRow[] {
  if (count < 2) return []
  const rows: TeamRow[] = Array.from({ length: count }, (_, team) => {
    const m = players.filter((p) => !p.removed && p.team === team)
    const total = m.reduce((a, p) => a + p.score, 0)
    return {
      team,
      members: m.length,
      score: m.length ? Math.round(total / m.length) : 0,
      total,
      accuracy: m.length ? m.reduce((a, p) => a + p.accuracy, 0) / m.length : 0,
      rank: 0,
    }
  })
  const sorted = [...rows].sort((a, b) => b.score - a.score || b.members - a.members || a.team - b.team)
  sorted.forEach((r, i) => (r.rank = i > 0 && r.score === sorted[i - 1].score ? sorted[i - 1].rank : i + 1))
  return sorted
}
