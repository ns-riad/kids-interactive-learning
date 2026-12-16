/**
 * Keeps puzzles fresh: remembers, per child and game, the puzzles already given (by a short
 * signature), and asks the generator again when it makes one the child has seen.
 * Stored on this device only; it is a memory of what was shown, not progress.
 */
import { makeRng, type Rng } from './rng'

const KEY = 'khelaghor-think-seen'
const KEEP = 400

type Seen = Record<string, string[]>

function load(): Seen {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Seen
  } catch {
    return {}
  }
}

function save(s: Seen) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // Storage full or blocked: freshness is a nicety, carry on without it.
  }
}

/** Makes a puzzle this child has not had before in this game (trying up to 60 times). */
export function freshPuzzle<T>(kidId: string, gameId: string, make: (rng: Rng) => T, sig: (p: T) => string): T {
  const all = load()
  const key = `${kidId}:${gameId}`
  const seen = new Set(all[key] ?? [])
  let p = make(makeRng())
  for (let i = 0; i < 60 && seen.has(sig(p)); i++) p = make(makeRng())
  all[key] = [...(all[key] ?? []).filter((s) => s !== sig(p)), sig(p)].slice(-KEEP)
  save(all)
  return p
}

/** Recently used items (for example maths facts), so the next round favours new ones. */
export function recent(kidId: string, gameId: string): Set<string> {
  return new Set(load()[`${kidId}:${gameId}:recent`] ?? [])
}

export function remember(kidId: string, gameId: string, items: string[], keep = 60) {
  const all = load()
  const key = `${kidId}:${gameId}:recent`
  all[key] = [...(all[key] ?? []).filter((s) => !items.includes(s)), ...items].slice(-keep)
  save(all)
}
