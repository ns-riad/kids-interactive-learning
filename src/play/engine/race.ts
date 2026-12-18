/**
 * Race view: each player (or team) is a vehicle on a lane, and the finish line is the best possible
 * score for the whole game. A token starts where it was before the last question and moves on by the
 * points just won, so the board shows who gained the most at a glance.
 */

export type RaceInput = { key: string; score: number; last?: number }
export type RaceLane = { key: string; from: number; to: number; vehicle: number }

/** Lucide vehicles the lanes cycle through (see components/Race.tsx). */
export const VEHICLES = 6

const clamp = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0)

/** A stable first-choice vehicle for a player, so it seldom changes from one question to the next. */
export function vehicleFor(key: string): number {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h % VEHICLES
}

/**
 * Lane positions from 0 (start) to 1 (finish). With no maximum (no scored questions) the leader is
 * the finish, so the view still shows the order.
 */
export function raceLanes(rows: RaceInput[], max: number): RaceLane[] {
  const top = max > 0 ? max : Math.max(1, ...rows.map((r) => r.score))
  // Each lane gets its own vehicle while there are enough to go round: a taken one moves to the next free.
  const used = new Set<number>()
  return rows.map((r) => {
    let v = vehicleFor(r.key)
    for (let k = 0; k < VEHICLES && used.has(v); k++) v = (v + 1) % VEHICLES
    used.add(v)
    return { key: r.key, from: clamp((r.score - Math.max(0, r.last ?? 0)) / top), to: clamp(r.score / top), vehicle: v }
  })
}

/** The first `n` entries, and the player's own entry after them when it is further down. */
export function raceTop<T extends { uid: string }>(top: T[], mine: T | undefined, n: number): T[] {
  const head = top.slice(0, n)
  return mine && !head.some((e) => e.uid === mine.uid) ? [...head, mine] : head
}
