import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mergeKid } from './cloud/merge'
import { liveAccuracy, liveSummary, liveTrend } from './liveGrades'
import { createLocalStore } from './progress/localStore'
import { emptyKid, LIVE_LIMIT, type KidProgress, type LiveResult } from './progress/ProgressStore'

const game = (id: string, at: number, p: Partial<LiveResult> = {}): LiveResult => ({
  id,
  at,
  title: `Quiz ${id}`,
  mode: 'live',
  score: 1000,
  rank: 2,
  players: 5,
  marked: 4,
  right: 3,
  answered: 4,
  badges: [],
  ...p,
})
const kid = (p: Partial<KidProgress>): KidProgress => ({ ...emptyKid(), ...p })

describe('live quiz results in a learner progress', () => {
  beforeEach(() => {
    const mem = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) })
    vi.stubGlobal('window', { addEventListener: () => {} })
  })

  it('saves a game once, for the learner named (not only the active one)', () => {
    const store = createLocalStore()
    const a = store.addProfile({ name: 'Mitu', avatar: 'cat', color: '#ff8a3d', classNo: 1 })
    const b = store.addProfile({ name: 'Rafi', avatar: 'dog', color: '#4aa8ff', classNo: 2 })
    expect(store.get().activeId).toBe(b)
    expect(store.addLiveResult(a, game('g1', 10))).toBe(true)
    expect(store.addLiveResult(a, game('g1', 11))).toBe(false)
    expect(store.addLiveResult('nobody', game('g2', 12))).toBe(false)
    expect(store.get().kids[a].live).toHaveLength(1)
    expect(store.get().kids[b].live).toBeUndefined()
  })

  it('merges two devices game by game, newest last, within the limit', () => {
    const phone = kid({ live: [game('a', 1), game('b', 3)] })
    const tablet = kid({ live: [game('b', 3), game('c', 2)] })
    expect(mergeKid(phone, tablet).live!.map((g) => g.id)).toEqual(['a', 'c', 'b'])
    const many = kid({ live: Array.from({ length: LIVE_LIMIT + 5 }, (_, i) => game(`g${i}`, i)) })
    const m = mergeKid(many, kid({}))
    expect(m.live).toHaveLength(LIVE_LIMIT)
    expect(m.live![0].id).toBe('g5')
    expect(mergeKid(kid({}), kid({})).live).toBeUndefined()
  })

  it('drops games from before a reset', () => {
    const old = kid({ live: [game('a', 5), game('b', 50)] })
    const erased = kid({ resetAt: 20 })
    expect(mergeKid(erased, old).live!.map((g) => g.id)).toEqual(['b'])
  })

  it('sums up games for the gradebook', () => {
    const s = liveSummary([
      game('a', 1, { marked: 4, right: 4, rank: 1, badges: [{ id: 'podium', tier: 2, n: 1 }] }),
      game('b', 2, {
        mode: 'homework',
        marked: 6,
        right: 3,
        rank: 3,
        badges: [
          { id: 'podium', tier: 0, n: 3 },
          { id: 'steady', tier: 0, n: 1 },
        ],
      }),
      game('c', 3, { marked: 0, right: 0 }),
    ])
    expect(s).toMatchObject({ games: 3, homework: 1, marked: 10, right: 7, podiums: 2, wins: 1, badges: 3 })
    expect(s.accuracy).toBeCloseTo(0.7)
    expect(s.grade).not.toBeNull()
    expect(liveAccuracy(game('c', 3, { marked: 0 }))).toBeNull()
    expect(liveSummary(undefined)).toMatchObject({ games: 0, accuracy: null, grade: null })
  })
})

describe('the trend of live results in the gradebook', () => {
  it('gives the percent right per game, oldest first, leaving out games without marks, and the slope', () => {
    const t = liveTrend([game('a', 1, { right: 1 }), game('p', 2, { marked: 0, right: 0 }), game('b', 3, { right: 2 }), game('c', 4, { right: 4 })])
    expect(t.points).toEqual([25, 50, 100])
    expect(t.dates).toEqual([1, 3, 4])
    expect(t.slope).toBeCloseTo(37.5)
  })
  it('keeps only the last games asked for, and is flat with one game', () => {
    expect(
      liveTrend(
        Array.from({ length: 30 }, (_, i) => game(String(i), i)),
        20,
      ).points,
    ).toHaveLength(20)
    expect(liveTrend([game('a', 1)]).slope).toBe(0)
    expect(liveTrend(undefined).points).toEqual([])
  })
})
