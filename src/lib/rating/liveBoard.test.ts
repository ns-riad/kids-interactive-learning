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

  it('never removes an entry: deleted, hidden or unknown learners stay, frozen, for the owner to remove', () => {
    expect(refreshEntry(entry, undefined, T0, '2026-12-19', '2026-12-18').action).toBe('keep')
    expect(refreshEntry(entry, { deleted: true }, T0, '2026-12-19', '2026-12-18').action).toBe('keep')
    expect(refreshEntry(entry, { deleted: false, adminHidden: true }, T0, '2026-12-19', '2026-12-18').action).toBe('keep')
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

  it('keeps the Science lab in the model and as sp (Class 3 to 5), and no other new top-level field', () => {
    const top = new Set(['rating', 'tb', 'cz', 'ts', 'cs', 'cons', 'streak', 'd0', 'dd', 'sp', 'm'])
    let sb = newBranch()
    for (let i = 0; i < 10; i++) sb = play(sb, [{ r: 1500, rd: 120, s: 1 }], T0 - 10 * DAY)
    const sci = { ...entry, cl: 4, m: { ...entry.m, s: sb, es: 0.3, sp: 999, ss: 999 } }
    const r = refreshEntry(sci, student, T0, '2026-12-19', '2026-12-18')
    expect(r.action).toBe('update')
    for (const k of Object.keys(r.data)) expect(top.has(k)).toBe(true)
    expect(r.data.m.sp).toBeGreaterThan(0)
    expect(r.data.sp).toBe(r.data.m.sp)
    expect(r.data.m.s).toEqual(sb)
    // An entry from before the Science lab branch still refreshes.
    const old = refreshEntry({ ...entry, cl: 4 }, student, T0, '2026-12-19', '2026-12-18')
    expect(old.action).toBe('update')
    for (const k of Object.keys(old.data)) expect(top.has(k)).toBe(true)
    expect(old.data.sp).toBe(0)
    // Below Class 3 there is no science part, so no sp.
    const young = refreshEntry({ ...entry, cl: 1 }, student, T0, '2026-12-19', '2026-12-18')
    expect('sp' in young.data).toBe(false)
  })
})
