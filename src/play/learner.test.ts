import { beforeEach, describe, expect, it, vi } from 'vitest'
import { missions } from './engine/collection'
import type { Board, BoardEntry, GameDoc } from './firebase/api'
import { learnerCollection, linkedKid, linkGame, liveResultOf, markedCount } from './learner'

const game = {
  id: 'G1',
  title: 'Logic gates warm-up',
  mode: 'live',
  questions: [
    { type: 'quiz', points: 'standard' },
    { type: 'poll', points: 'standard' },
    { type: 'truefalse', points: 'none' },
    { type: 'type', points: 'double' },
  ],
} as unknown as GameDoc
const mine: BoardEntry = { uid: 'u', nickname: 'Brave Owl 3', score: 1800, rank: 1, last: 900, correct: true, right: 2, done: 2, badges: [{ id: 'podium', tier: 2, n: 1 }] }
const board = { q: 3, players: 6, top: [], all: {}, final: true } as Board

describe('saving a live game to a learner', () => {
  beforeEach(() => {
    const mem = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) })
  })

  it('counts only questions with marks', () => {
    expect(markedCount(game)).toBe(2)
  })

  it('keeps the nickname out of the saved result', () => {
    const r = liveResultOf(game, mine, board, 123)
    expect(r).toEqual({ id: 'G1', at: 123, title: 'Logic gates warm-up', mode: 'live', score: 1800, rank: 1, players: 6, marked: 2, right: 2, answered: 2, badges: [{ id: 'podium', tier: 2, n: 1 }] })
    expect(JSON.stringify(r)).not.toContain('Brave Owl')
    expect(liveResultOf({ ...game, mode: 'homework' } as GameDoc, mine, board).mode).toBe('homework')
  })

  it('remembers which learner a game counts for, on this device only', () => {
    linkGame('G1', 'kid1')
    linkGame('G2', null)
    expect(linkedKid('G1')).toBe('kid1')
    expect(linkedKid('G2')).toBeNull()
    linkGame('G1', null)
    expect(linkedKid('G1')).toBeNull()
    for (let i = 0; i < 40; i++) linkGame(`X${i}`, 'k')
    expect(linkedKid('X39')).toBe('k')
    expect(linkedKid('X0')).toBeNull()
  })

  it('rebuilds the learner collection and missions from saved games', () => {
    const r = liveResultOf(game, mine, board, 1)
    const c = learnerCollection([r, { ...r, id: 'G2', at: 2 }, { ...r, id: 'G2', at: 3 }])
    expect(c.totals).toMatchObject({ games: 2, right: 4, podiums: 2, wins: 2 })
    expect(missions(c).find((m) => m.id === 'podiums')!.tier).toBe(0)
    expect(learnerCollection(undefined).totals.games).toBe(0)
  })
})
