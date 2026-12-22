import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript shared with the daily job
import { checkLearner, evidenceOf, gapsOf, ratingAwards } from '../../../scripts/analytics/fairPlay.mjs'

const T0 = Date.UTC(2026, 11, 20, 20)
const entry = (tn: number, cn: number, over: Record<string, unknown> = {}) => ({ cl: 3, rating: 900, xp: 1000, quizzes: 20, m: { t: { n: tn }, c: { n: cn } }, ...over })
const session = (answers: number, started: number, quizzes: { xp: number }[] = []) => ({
  answers,
  games: { sudoku: { started: { 1: started }, cleared: {} } },
  preschool: { 'ps:a': { rounds: 2 } },
  quizzes,
})

describe('fair play of the live leaderboard', () => {
  it('counts what the learner was seen doing: summed days and today', () => {
    const ev = evidenceOf({ answers: 100, preschoolRounds: 10, levelsStarted: 7, xp: 500, quizzes: 9 }, [session(20, 3, [{ xp: 40 }])])
    expect(ev).toEqual({ t: 132, c: 10, xp: 540, q: 10 })
  })

  it('takes a baseline the first time and flags nothing', () => {
    const s = checkLearner(entry(400, 50), { t: 100, c: 10, xp: 500, q: 5 }, undefined, T0, '2026-12-21')
    expect(s.f).toBeUndefined()
    expect(s.b).toMatchObject({ tn: 400, cn: 50, et: 100, ec: 10 })
  })

  it('a real learner who played is not flagged, a forged entry is', () => {
    const prev = checkLearner(entry(400, 50), { t: 100, c: 10, xp: 500, q: 5 }, undefined, T0, '2026-12-21')
    // Played 120 questions and 30 levels; the entry grew by as much.
    const real = checkLearner(entry(520, 80, { xp: 1600, quizzes: 26 }), { t: 220, c: 40, xp: 1100, q: 11 }, prev, T0 + 1, '2026-12-22')
    expect(real.f).toBeUndefined()
    // The entry claims 3000 more games with nothing seen.
    const forged = checkLearner(entry(3400, 50, { xp: 90000 }), { t: 100, c: 10, xp: 500, q: 5 }, prev, T0 + 1, '2026-12-22')
    expect(forged.f.gaps.t.over).toBeGreaterThan(2000)
    expect(forged.f.gaps.xp).toBeDefined()
    expect(forged.b).toEqual(prev.b)
  })

  it('Science lab games count with the textbook games: real ones pass, forged ones are flagged', () => {
    const withSci = (tn: number, sn: number) => entry(tn, 50, { m: { t: { n: tn }, c: { n: 50 }, s: { n: sn } } })
    const prev = checkLearner(withSci(400, 0), { t: 100, c: 10, xp: 500, q: 5 }, undefined, T0, '2026-12-21')
    // 30 science answers seen, 30 science games on the entry.
    expect(checkLearner(withSci(400, 30), { t: 130, c: 10, xp: 500, q: 5 }, prev, T0 + 1, '2026-12-22').f).toBeUndefined()
    // 2000 science games with nothing seen.
    expect(checkLearner(withSci(400, 2000), { t: 100, c: 10, xp: 500, q: 5 }, prev, T0 + 1, '2026-12-22').f.gaps.t.over).toBeGreaterThan(1500)
  })

  it('the owner marking it fine, or a progress reset, starts a new baseline', () => {
    const prev = { b: { at: 0, tn: 400, cn: 50, xp: 0, q: 0, et: 0, ec: 0, ex: 0, eq: 0 }, f: { at: 0, gaps: {} }, reset: true }
    expect(checkLearner(entry(4000, 50), { t: 0, c: 0, xp: 0, q: 0 }, prev, T0, '2026-12-21').f).toBeUndefined()
    expect(checkLearner(entry(10, 5), { t: 0, c: 0, xp: 0, q: 0 }, { ...prev, reset: false }, T0, '2026-12-21').b.tn).toBe(10)
  })

  it('allows a small lead (sessions sent late)', () => {
    const b = { tn: 0, cn: 0, xp: 0, q: 0, et: 0, ec: 0, ex: 0, eq: 0 }
    expect(gapsOf(entry(40, 10, { xp: 500, quizzes: 5 }), { t: 0, c: 0, xp: 0, q: 0 }, b)).toEqual({})
  })

  it('the weekly rating challenge gives medals by rating gained in the week, per class', () => {
    const wk = (r: number) => ({ wk: { key: '2026-12-14', r } })
    const entries = [
      { id: 'a', e: { cl: 3, rating: 1200 } },
      { id: 'b', e: { cl: 3, rating: 1500 } },
      { id: 'c', e: { cl: 3, rating: 900 } },
      { id: 'd', e: { cl: 3, rating: 2000 } },
      { id: 'e', e: { cl: 2, rating: 700 } },
    ]
    const state = { a: wk(1000), b: wk(1450), c: wk(950), d: { ...wk(100), f: { at: 1 } }, e: wk(600) }
    const students = { a: {}, b: {}, c: {}, d: {}, e: { awards: [{ week: '2026-12-14', cat: 'rating-class2' }] } }
    const out = ratingAwards(entries, state, students, '2026-12-20')
    expect(out).toEqual({
      a: [{ week: '2026-12-14', cat: 'rating-class3', place: 1, score: 200, of: 3 }],
      b: [{ week: '2026-12-14', cat: 'rating-class3', place: 2, score: 50, of: 3 }],
    })
  })
})
