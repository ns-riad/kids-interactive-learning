import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript shared with the daily job
import { addDay, buildBoards, ladderOf, rankOn, scopeId, subjectOf, weekKey } from '../../../scripts/analytics/boards.mjs'

const kid = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  code: `KG-${id}`,
  nickname: id,
  avatar: 'cat',
  color: '#ff8a3d',
  classNo: 1,
  country: 'BD',
  district: 'Dhaka',
  deleted: false,
  ...over,
})

describe('leaderboards', () => {
  it('weeks start on Monday and subjects come from the book', () => {
    expect(weekKey('2026-12-16')).toBe('2026-12-14') // Wednesday
    expect(weekKey('2026-12-14')).toBe('2026-12-14')
    expect(weekKey('2026-12-20')).toBe('2026-12-14') // Sunday
    expect(weekKey('2027-01-01')).toBe('2026-12-28')
    expect(subjectOf('c2-english:4')).toBe('english')
    expect(subjectOf('review')).toBeNull()
    expect(subjectOf(null)).toBeNull()
    expect(scopeId('d', "Cox's Bazar")).toBe('d-Cox_s_Bazar')
  })

  it('adds days to the week, month and all time, starting again in a new week', () => {
    const day = { xp: 30, subj: { bangla: 30 }, stars: { chess: 2 }, live: 100 }
    let p = addDay(undefined, day, '2026-12-19', 500)
    expect(p.week).toEqual({ key: '2026-12-14', xp: 30, subj: { bangla: 30 }, stars: { chess: 2 }, live: 100 })
    expect(p.all.xp).toBe(530) // all time starts from the XP total kept before
    p = addDay(p, day, '2026-12-20')
    expect(p.week.xp).toBe(60)
    p = addDay(p, { xp: 10, subj: {}, stars: {}, live: 0 }, '2026-12-21')
    expect(p.week).toEqual({ key: '2026-12-21', xp: 10, subj: {}, stars: {}, live: 0 })
    expect(p.month.xp).toBe(70)
    expect(p.all.xp).toBe(570)
    // A late older day does not reopen an old week.
    const q = addDay(p, day, '2026-12-15')
    expect(q.week).toEqual(p.week)
  })

  it('ranks with ties, leaves out hidden learners and builds places', () => {
    const per = (xp: number) => ({ week: { key: '2026-12-14', xp, subj: { math: xp }, stars: {}, live: 0 } })
    const docs = buildBoards(
      [
        kid('a', { periods: per(50) }),
        kid('b', { periods: per(80), district: 'Sylhet' }),
        kid('c', { periods: per(50) }),
        kid('d', { periods: per(90), hidden: true }),
        kid('e', { periods: per(95), adminHidden: true }),
        kid('f', { periods: per(99), deleted: true }),
        kid('g', { periods: { week: { key: '2026-12-07', xp: 500 } } }), // last week only
      ],
      '2026-12-16',
    )
    const all = docs.find((d: { id: string }) => d.id === 'week_all')
    expect(all.boards.xp.top.map((t: { n: string; rank: number }) => `${t.n}${t.rank}`)).toEqual(['b1', 'a2', 'c2'])
    expect(all.boards.xp.total).toBe(3)
    expect(all.boards.math.top[0].s).toBe(80)
    expect(all.boards.class1.total).toBe(3)
    expect(JSON.stringify(docs)).not.toMatch(/"n":"(d|e|f)"/)
    const dhaka = docs.find((d: { id: string }) => d.id === 'week_d-Dhaka')
    expect(dhaka.boards.xp.top.map((t: { n: string }) => t.n)).toEqual(['a', 'c'])
    expect(docs.map((d: { id: string }) => d.id).sort()).toEqual([
      'all_all',
      'all_c-BD',
      'all_d-Dhaka',
      'all_d-Sylhet',
      'month_all',
      'month_c-BD',
      'month_d-Dhaka',
      'month_d-Sylhet',
      'week_all',
      'week_c-BD',
      'week_d-Dhaka',
      'week_d-Sylhet',
    ])
  })

  it('finds a rank on the ladder, also when long ladders are merged', () => {
    const { ladder, exact } = ladderOf([10, 30, 30, 20])
    expect(exact).toBe(true)
    expect(rankOn(ladder, 30)).toBe(1)
    expect(rankOn(ladder, 20)).toBe(3)
    expect(rankOn(ladder, 25)).toBe(3)
    const long = ladderOf(Array.from({ length: 1000 }, (_, i) => i + 1))
    expect(long.exact).toBe(false)
    expect(long.ladder.s.length).toBeLessThanOrEqual(200)
    expect(long.ladder.n.reduce((a: number, b: number) => a + b, 0)).toBe(1000)
    expect(Math.abs(rankOn(long.ladder, 500) - 501)).toBeLessThanOrEqual(5)
  })
})
