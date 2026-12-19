import { describe, expect, it, vi } from 'vitest'

vi.mock('../lib/cloud/firebase', () => ({ fbDb: {} }))
const { addDays, change, daysBetween, emptyDaily, mergeSum, rangeOf } = await import('./data')

describe('admin range sums', () => {
  it('walks days across month ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(daysBetween('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  })

  it('fills missing days and sums numbers, pairs and maps', () => {
    const a = { ...emptyDaily('2026-12-01'), sessions: 3, items: { q1: [1, 2] as [number, number] }, by: { ...emptyDaily('').by, device: { phone: 3 } } }
    const b = { ...emptyDaily('2026-12-03'), sessions: 2, items: { q1: [4, 0] as [number, number], q2: [0, 1] as [number, number] }, by: { ...emptyDaily('').by, device: { phone: 1, tablet: 1 } } }
    const { days, sum } = rangeOf([a, b], '2026-12-01', '2026-12-03')
    expect(days.map((d) => d.date)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03'])
    expect(days[1].sessions).toBe(0)
    expect(sum.sessions).toBe(5)
    expect(sum.items).toEqual({ q1: [5, 2], q2: [0, 1] })
    expect(sum.by.device).toEqual({ phone: 4, tablet: 1 })
    // The documents read stay unchanged.
    expect(a.items.q1).toEqual([1, 2])
  })

  it('merges nested maps and keeps the first text it sees', () => {
    expect(mergeSum({ x: 1, m: { a: 1 }, t: 'first' }, { x: 2, m: { a: 1, b: 2 }, s: 'text', t: 'second' })).toEqual({ x: 3, m: { a: 2, b: 2 }, s: 'text', t: 'first' })
    expect(mergeSum({ names: { h1: 'Dr Alam' } }, { names: { h1: 'Dr Alam', h2: 'Ms Bose' } })).toEqual({ names: { h1: 'Dr Alam', h2: 'Ms Bose' } })
  })

  it('gives no change when there is nothing to compare with', () => {
    expect(change(10, 0)).toBeNull()
    expect(change(15, 10)).toBeCloseTo(0.5)
  })
})
