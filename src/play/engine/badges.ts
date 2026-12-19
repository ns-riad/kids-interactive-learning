/**
 * Game badges: what each participant earned in one live game, worked out from the report by the host and
 * published on the board with the scores. Pure functions, no Firebase.
 *
 * Some badges can only grow during a game (a streak, quickest right answers), so they are shown as soon as they
 * are earned. The rest depend on the whole game (places, a perfect game, climbing) and are given at the end.
 * Tiers follow the site's medals: 0 bronze, 1 silver, 2 gold.
 */
import { goalProgress } from './goal'
import type { Report } from './score'
import { SCORED } from './types'

export type BadgeId = 'podium' | 'perfect' | 'streak' | 'quickest' | 'climber' | 'finish' | 'steady' | 'team' | 'goal'

/** One earned badge: its kind, its tier and the number behind it (the place, the streak length, ...). */
export type Badge = { id: BadgeId; tier: number; n: number }

/** Every badge kind, in the order they are shown. */
export const BADGE_IDS: BadgeId[] = ['podium', 'perfect', 'streak', 'quickest', 'climber', 'finish', 'steady', 'team', 'goal']

/** Badges that can only grow, so they are given during the game. */
export const LIVE_BADGES: BadgeId[] = ['streak', 'quickest']

/** Thresholds for bronze, silver and gold. */
export const STREAK_TIERS = [3, 5, 10]
export const QUICKEST_TIERS = [1, 3, 5]
export const CLIMB_TIERS = [2, 4, 8]

/** Fewest marked questions for whole-game badges (a perfect game of one question is no feat). */
export const MIN_QUESTIONS = 3

const tierOf = (n: number, tiers: number[]) => tiers.reduce((t, need, i) => (n >= need ? i : t), -1)

/** Ranks for a list of scores: higher first, equal scores share a rank. */
export function ranksOf(scores: Map<string, number>): Map<string, number> {
  const sorted = [...scores].sort((a, b) => b[1] - a[1])
  const out = new Map<string, number>()
  sorted.forEach(([uid, s], i) => out.set(uid, i > 0 && s === sorted[i - 1][1] ? out.get(sorted[i - 1][0])! : i + 1))
  return out
}

export type BadgeOptions = {
  /** The game is over: give whole-game badges too. */
  final: boolean
  /** Class goal in percent (0 = none). */
  goal?: number
}

/** Each participant's badges (removed players get none). */
export function gameBadges(report: Report, opts: BadgeOptions): Record<string, Badge[]> {
  const players = report.players.filter((p) => !p.removed)
  // Marked questions that were played, in order.
  const marked = report.questions.filter((r) => !r.skipped && SCORED[r.question.type]).map((r) => r.q)
  const rowOf = new Map(report.answers.map((a) => [`${a.uid}_${a.q}`, a]))
  const out: Record<string, Badge[]> = {}

  // Quickest right answer per question, when at least two people took part.
  const quickest = new Map<string, number>()
  if (players.length >= 2)
    for (const q of marked) {
      const right = players.map((p) => rowOf.get(`${p.uid}_${q}`)).filter((a) => a && a.correct && a.ms !== null)
      if (!right.length) continue
      const best = Math.min(...right.map((a) => a!.ms!))
      for (const a of right) if (a!.ms === best) quickest.set(a!.uid, (quickest.get(a!.uid) ?? 0) + 1)
    }

  // Ranks halfway through, for climbers.
  const half = Math.floor(marked.length / 2)
  let halfRanks: Map<string, number> | null = null
  if (opts.final && marked.length >= 4 && players.length >= 4) {
    const pos = new Map(report.questions.map((r, i) => [r.q, i]))
    const cut = pos.get(marked[half - 1])!
    const sums = new Map(players.map((p) => [p.uid, 0]))
    for (const a of report.answers) if (sums.has(a.uid) && (pos.get(a.q) ?? Infinity) <= cut) sums.set(a.uid, sums.get(a.uid)! + a.points)
    halfRanks = ranksOf(sums)
  }

  const winners = opts.final && report.teams.length >= 2 ? new Set(report.teams.filter((t) => t.rank === 1 && t.members > 0).map((t) => t.team)) : new Set<number>()
  const goalReached =
    opts.final &&
    (opts.goal ?? 0) > 0 &&
    players.length > 0 &&
    goalProgress(
      players.map((p) => p.score),
      report.summary.maxScore,
      opts.goal!,
      true,
    ).state === 'reached'

  for (const p of players) {
    const b: Badge[] = []
    const add = (id: BadgeId, tier: number, n: number) => tier >= 0 && b.push({ id, tier, n })
    if (opts.final && players.length >= 2 && p.score > 0 && p.rank <= 3) add('podium', 3 - p.rank, p.rank)
    if (opts.final && marked.length >= MIN_QUESTIONS && p.correct === marked.length) add('perfect', 2, marked.length)
    add('streak', tierOf(p.streak, STREAK_TIERS), p.streak)
    const quick = quickest.get(p.uid) ?? 0
    add('quickest', tierOf(quick, QUICKEST_TIERS), quick)
    if (halfRanks) {
      const rise = (halfRanks.get(p.uid) ?? p.rank) - p.rank
      add('climber', tierOf(rise, CLIMB_TIERS), rise)
    }
    if (opts.final && marked.length >= 5 && marked.slice(-3).every((q) => rowOf.get(`${p.uid}_${q}`)?.correct)) add('finish', 1, 3)
    if (opts.final && marked.length >= MIN_QUESTIONS && marked.every((q) => rowOf.get(`${p.uid}_${q}`)?.answered)) add('steady', 0, marked.length)
    if (p.team !== undefined && winners.has(p.team)) add('team', 2, 1)
    if (goalReached) add('goal', 1, opts.goal!)
    out[p.uid] = b
  }
  return out
}

/** Badges in `now` that are new or better than in `before` (for a "new badge" note during the game). */
export function newBadges(before: Badge[] | undefined, now: Badge[] | undefined): Badge[] {
  return (now ?? []).filter((b) => {
    const old = before?.find((x) => x.id === b.id)
    return !old || b.tier > old.tier
  })
}

/** A badge as short English text, for reports and exports. */
export function badgeText(b: Badge): string {
  switch (b.id) {
    case 'podium':
      return ['First place', 'Second place', 'Third place'][b.n - 1] ?? 'Top three'
    case 'perfect':
      return 'Perfect game'
    case 'streak':
      return `Streak of ${b.n}`
    case 'quickest':
      return `Quickest right answer x${b.n}`
    case 'climber':
      return `Climbed ${b.n} places`
    case 'finish':
      return 'Strong finish'
    case 'steady':
      return 'Answered every question'
    case 'team':
      return 'Winning team'
    case 'goal':
      return 'Class goal reached'
  }
}
