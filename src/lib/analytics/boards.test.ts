import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript shared with the daily job
import { addDay, buildBoards, endsWeek, ladderOf, rankOn, scopeId, subjectOf, weekKey, weeklyAwards } from '../../../scripts/analytics/boards.mjs'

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
    expect(subjectOf('c3-science:1')).toBe('science')
    expect(subjectOf('c3-bgs:1')).toBe('bgs')
    expect(subjectOf('c3-religion:1')).toBe('religion')
    expect(subjectOf('c4-bangla:1')).toBe('bangla')
    expect(subjectOf('c4-english:1')).toBe('english')
    expect(subjectOf('c4-math:1')).toBe('math')
    expect(subjectOf('c4-science:1')).toBe('science')
    expect(subjectOf('c4-bgs:1')).toBe('bgs')
    expect(subjectOf('c4-religion:1')).toBe('religion')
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

  it('ranks with ties, leaves out learners the owner hid, and builds places', () => {
    const per = (xp: number) => ({ week: { key: '2026-12-14', xp, subj: { math: xp }, stars: {}, live: 0 } })
    const docs = buildBoards(
      [
        kid('a', { periods: per(50) }),
        kid('b', { periods: per(80), district: 'Sylhet' }),
        kid('c', { periods: per(50) }),
        kid('d', { periods: per(90), hidden: true }), // a grown-up's request only: still shown
        kid('e', { periods: per(95), adminHidden: true }),
        kid('f', { periods: per(99), deleted: true }),
        kid('g', { periods: { week: { key: '2026-12-07', xp: 500 } } }), // last week only
      ],
      '2026-12-16',
    )
    const all = docs.find((d: { id: string }) => d.id === 'week_all')
    expect(all.boards.xp.top.map((t: { n: string; rank: number }) => `${t.n}${t.rank}`)).toEqual(['d1', 'b2', 'a3', 'c3'])
    expect(all.boards.xp.total).toBe(4)
    expect(all.boards.math.top[0].s).toBe(90)
    expect(all.boards.class1.total).toBe(4)
    expect(JSON.stringify(docs)).not.toMatch(/"n":"(e|f)"/)
    const dhaka = docs.find((d: { id: string }) => d.id === 'week_d-Dhaka')
    expect(dhaka.boards.xp.top.map((t: { n: string }) => t.n)).toEqual(['d', 'a', 'c'])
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

  it('weekly challenge: the class top 10 of a finished week get a medal once; settled ratings make all-time boards', () => {
    expect(endsWeek('2026-12-20')).toBe(true)
    expect(endsWeek('2026-12-19')).toBe(false)
    const per = (xp: number) => ({ week: { key: '2026-12-14', xp, subj: {}, stars: {}, live: 0 } })
    const list = Array.from({ length: 12 }, (_, i) => kid(`k${i}`, { periods: per(100 - i) }))
    list.push(kid('two', { classNo: 2, periods: per(5), ratings: { quiz: { r: 1250, n: 40 }, math: { r: 1100, n: 5 } } }))
    list[0].awards = [{ week: '2026-12-14', cat: 'class1', place: 1 }]
    const docs = buildBoards(list, '2026-12-20')
    const got = weeklyAwards(
      docs.find((d: { id: string }) => d.id === 'week_all'),
      list,
    )
    expect(got.k0).toBeUndefined() // already given
    expect(got.k1).toEqual([{ week: '2026-12-14', cat: 'class1', place: 2, score: 99, of: 12 }])
    expect(got.k10).toBeUndefined() // 11th
    expect(got.two[0]).toMatchObject({ cat: 'class2', place: 1 })
    const all = docs.find((d: { id: string }) => d.id === 'all_all')
    expect(all.boards['rating-quiz'].top[0]).toMatchObject({ n: 'two', s: 1250 })
    expect(all.boards['rating-math']).toBeUndefined()
    expect(docs.find((d: { id: string }) => d.id === 'week_all').boards['rating-quiz']).toBeUndefined()
  })
})
