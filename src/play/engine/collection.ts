/**
 * My collection: the badges and totals a participant has gathered across live games, kept on their own device
 * (no account and no personal data needed), and missions: long-term goals with bronze to diamond tiers, like the
 * site's medals. Pure functions; `loadCollection` and `saveCollection` wrap the device storage.
 */
import { BADGE_IDS, type Badge, type BadgeId } from './badges'

export type GameRecord = { gameId: string; at: number; title: string; score: number; rank: number; players: number; right: number; answered: number; badges: Badge[] }

export type Collection = {
  v: 1
  /** Every game already counted (newest last), so a game is never counted twice. */
  seen: string[]
  /** The latest games, newest first. */
  recent: GameRecord[]
  totals: { games: number; right: number; answered: number; podiums: number; wins: number; perfect: number }
  /** How many times each badge was earned, and its best tier. */
  badges: Partial<Record<BadgeId, { count: number; best: number }>>
}

export const SEEN_MAX = 1000
export const RECENT_MAX = 30

export const emptyCollection = (): Collection => ({ v: 1, seen: [], recent: [], totals: { games: 0, right: 0, answered: 0, podiums: 0, wins: 0, perfect: 0 }, badges: {} })

/** Adds one finished game. A game already counted leaves the collection as it is. */
export function addGame(c: Collection, g: GameRecord): Collection {
  if (c.seen.includes(g.gameId)) return c
  const badges = { ...c.badges }
  for (const b of g.badges) {
    const old = badges[b.id]
    badges[b.id] = { count: (old?.count ?? 0) + 1, best: Math.max(old?.best ?? -1, b.tier) }
  }
  const podium = g.badges.some((b) => b.id === 'podium')
  return {
    v: 1,
    seen: [...c.seen, g.gameId].slice(-SEEN_MAX),
    recent: [g, ...c.recent].slice(0, RECENT_MAX),
    totals: {
      games: c.totals.games + 1,
      right: c.totals.right + g.right,
      answered: c.totals.answered + g.answered,
      podiums: c.totals.podiums + (podium ? 1 : 0),
      wins: c.totals.wins + (g.badges.some((b) => b.id === 'podium' && b.n === 1) ? 1 : 0),
      perfect: c.totals.perfect + (g.badges.some((b) => b.id === 'perfect') ? 1 : 0),
    },
    badges,
  }
}

export const badgeCount = (c: Collection) => Object.values(c.badges).reduce((s, b) => s + (b?.count ?? 0), 0)
export const kindsCount = (c: Collection) => BADGE_IDS.filter((id) => (c.badges[id]?.count ?? 0) > 0).length

export type MissionId = 'games' | 'right' | 'badges' | 'podiums' | 'perfect' | 'kinds'

/** Bronze, silver, gold, platinum and diamond targets per mission. */
export const MISSIONS: { id: MissionId; tiers: number[]; value: (c: Collection) => number }[] = [
  { id: 'games', tiers: [1, 5, 20, 50, 100], value: (c) => c.totals.games },
  { id: 'right', tiers: [10, 50, 200, 500, 1000], value: (c) => c.totals.right },
  { id: 'badges', tiers: [1, 10, 25, 50, 100], value: badgeCount },
  { id: 'podiums', tiers: [1, 3, 10, 25, 50], value: (c) => c.totals.podiums },
  { id: 'perfect', tiers: [1, 3, 5, 10, 25], value: (c) => c.totals.perfect },
  { id: 'kinds', tiers: [2, 4, 6, 8, BADGE_IDS.length], value: kindsCount },
]

export type MissionState = { id: MissionId; value: number; tier: number; next: number | null; tiers: number[] }

/** Where each mission stands: the tier reached (-1 = none yet) and the next target (null when all are done). */
export function missions(c: Collection): MissionState[] {
  return MISSIONS.map((m) => {
    const value = m.value(c)
    const tier = m.tiers.reduce((t, need, i) => (value >= need ? i : t), -1)
    return { id: m.id, value, tier, next: m.tiers[tier + 1] ?? null, tiers: m.tiers }
  })
}

/** Avatar frames 1 to 5 (bronze to diamond) open with the badge-collecting mission's tiers; frame 0 is always open. */
export function framesOpen(c: Collection): number {
  return 1 + (missions(c).find((m) => m.id === 'badges')!.tier + 1)
}

/** Tiers newly reached between two collections, for a "mission complete" note. */
export function newMissionTiers(before: Collection, after: Collection): MissionState[] {
  const old = missions(before)
  return missions(after).filter((m, i) => m.tier > old[i].tier)
}

const KEY = 'khelaghor.play.collection'

/** Reads a stored collection, or an empty one when nothing (or nothing readable) is stored. */
export function readCollection(raw: string | null): Collection {
  try {
    const c = raw ? (JSON.parse(raw) as Collection) : null
    if (!c || c.v !== 1 || !Array.isArray(c.seen) || !Array.isArray(c.recent) || typeof c.totals !== 'object') return emptyCollection()
    return { ...emptyCollection(), ...c, totals: { ...emptyCollection().totals, ...c.totals }, badges: c.badges ?? {} }
  } catch {
    return emptyCollection()
  }
}

export function loadCollection(): Collection {
  try {
    return readCollection(localStorage.getItem(KEY))
  } catch {
    return emptyCollection()
  }
}

export function saveCollection(c: Collection) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    // Storage full or blocked: the collection simply is not kept on this device.
  }
}
