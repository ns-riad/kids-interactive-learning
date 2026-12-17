import { describe, expect, it } from 'vitest'
import * as client from './boardMath'
// @ts-expect-error plain JavaScript shared with the daily job
import { BANDS, bandOf, expected, levelPrior, PROVISIONAL, ratingScores, rateDay, START } from '../../../scripts/analytics/ratings.mjs'

type R = Record<string, { r: number; n: number }>
const session = (childId: string | null, at: number, items: Record<string, [number, number]>, games = {}) => ({ childId, startedAt: at, items, games })

describe('ratings', () => {
  it('the site uses the same bands and settling count as the job', () => {
    expect(client.BANDS).toEqual(BANDS)
    expect(client.PROVISIONAL).toBe(PROVISIONAL)
    expect(client.START).toBe(START)
    expect(client.bandOf(1349)).toBe(bandOf(1349))
  })

  it('an even game is 50:50 and a 400-point gap is 10:1', () => {
    expect(expected(1000, 1000)).toBeCloseTo(0.5)
    expect(expected(1400, 1000)).toBeCloseTo(10 / 11)
    expect(bandOf(START)).toBe(0)
    expect(bandOf(1200)).toBe(2)
    expect(bandOf(1600)).toBe(4)
  })

  it('a strong learner rises, a weak one falls, and the question rated hard is the one children miss', () => {
    const learners: Record<string, R> = {}
    const items: Record<string, [number, number]> = {}
    // 30 days: "strong" gets everything right; "weak" misses the hard question and half the easy ones.
    for (let d = 0; d < 30; d++) {
      rateDay(
        [
          session('strong', d * 10, { 'c1-math:3:easy': [1, 0], 'c1-math:3:hard': [1, 0] }),
          session('weak', d * 10 + 1, { 'c1-math:3:easy': d % 2 ? [1, 0] : [0, 1], 'c1-math:3:hard': [0, 1] }),
          session('mid', d * 10 + 2, { 'c1-math:3:easy': [1, 0], 'c1-math:3:hard': d % 3 ? [0, 1] : [1, 0] }),
        ],
        learners,
        items,
      )
    }
    const r = (k: string) => learners[k].quiz.r
    expect(r('strong')).toBeGreaterThan(1200)
    expect(r('weak')).toBeLessThan(START)
    expect(r('strong')).toBeGreaterThan(r('mid'))
    expect(r('mid')).toBeGreaterThan(r('weak'))
    expect(items['c1-math:3:hard'][0]).toBeGreaterThan(items['c1-math:3:easy'][0])
    expect(learners.strong.math.n).toBe(60)
    expect(learners.strong.bangla).toBeUndefined()
  })

  it('beating a harder question gains more than beating an easy one', () => {
    const a: Record<string, R> = { k: { quiz: { r: 1000, n: 50 } } }
    const b: Record<string, R> = { k: { quiz: { r: 1000, n: 50 } } }
    rateDay([session('k', 1, { hard: [1, 0] })], a, { hard: [1300, 200] })
    rateDay([session('k', 1, { easy: [1, 0] })], b, { easy: [700, 200] })
    expect(a.k.quiz.r - 1000).toBeGreaterThan(b.k.quiz.r - 1000)
    expect(b.k.quiz.r).toBeGreaterThan(1000)
  })

  it('Creative zone levels: clearing counts as a win, extra tries as losses, higher levels start harder', () => {
    const learners: Record<string, R> = {}
    const items: Record<string, [number, number]> = {}
    rateDay([session('k', 1, {}, { chess: { started: { 5: 3 }, cleared: { 5: 2 } } })], learners, items)
    expect(learners.k['game-chess'].n).toBe(3)
    expect(items['lv:chess:5'][1]).toBe(3)
    expect(levelPrior(40)).toBeGreaterThan(levelPrior(1))
    expect(learners.k.quiz).toBeUndefined()
  })

  it('sessions without a learner change nothing; only settled ratings reach the boards', () => {
    const learners: Record<string, R> = {}
    const items: Record<string, [number, number]> = {}
    expect(rateDay([session(null, 1, { q: [1, 0] })], learners, items).size).toBe(0)
    expect(items).toEqual({})
    expect(ratingScores({ quiz: { r: 1234.6, n: PROVISIONAL }, math: { r: 1300, n: 3 } })).toEqual({ 'rating-quiz': 1235 })
  })
})
