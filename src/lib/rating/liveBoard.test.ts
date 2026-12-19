import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript shared with the daily job
import { publicDifficulty, refreshEntry } from '../../../scripts/analytics/liveBoard.mjs'
import { DAY, newBranch, play } from './engine.mjs'

const T0 = Date.UTC(2026, 11, 19, 6)
let t = newBranch()
for (let i = 0; i < 40; i++) t = play(t, [{ r: 1500, rd: 120, s: 1 }], T0 - 10 * DAY)
const entry = {
  cl: 2,
  rating: 900,
  tb: 1500,
  cz: 0,
  ts: 700,
  cs: 0,
  cons: 40,
  streak: 4,
  d0: 880,
  dd: '2026-12-09',
  m: { t, c: newBranch(), et: 0.4, ec: 0, days: ['2026-12-08', '2026-12-09'], sd: '2026-12-09', sc: 4 },
}
const student = { deleted: false }

describe('nightly upkeep of the live leaderboard', () => {
  it('publishes only calibrated difficulties', () => {
    expect(publicDifficulty({ a: [1100.4, 50], b: [900, 3], c: 'bad' })).toEqual({ a: [1100, 50] })
  })

  it('removes learners that were deleted or hidden by the owner, or are not registered', () => {
    expect(refreshEntry(entry, undefined, T0, '2026-12-19', '2026-12-18').action).toBe('delete')
    expect(refreshEntry(entry, { deleted: true }, T0, '2026-12-19', '2026-12-18').action).toBe('delete')
    expect(refreshEntry(entry, { deleted: false, adminHidden: true }, T0, '2026-12-19', '2026-12-18').action).toBe('delete')
  })

  it('leaves entries written today alone', () => {
    expect(refreshEntry({ ...entry, dd: '2026-12-19' }, student, T0, '2026-12-19', '2026-12-18').action).toBe('keep')
  })

  it('lets the rating of a learner who is away fade, and ends a broken streak', () => {
    const r = refreshEntry(entry, student, T0, '2026-12-19', '2026-12-18')
    expect(r.action).toBe('update')
    expect(r.data.streak).toBe(0)
    expect(r.data.cons).toBeLessThan(entry.cons)
    expect(r.data.rating).toBeLessThan(entry.rating)
    expect(r.data.dd).toBe('2026-12-19')
    expect(r.data.d0).toBe(r.data.rating)
  })
})
