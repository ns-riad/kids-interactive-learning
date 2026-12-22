import { describe, expect, it } from 'vitest'
import { emptyKid } from '../progress/ProgressStore'
import { mergeKid } from '../cloud/merge'
import { combine, consistency, DAY, effort, glicko2, inflate, leagueOf, newBranch, norm, opponent, play, skillPoints, TEXTBOOK, CREATIVE, SCIENCE, textbookWeight, branchWeights, BRANCH_WEIGHTS } from './engine.mjs'
import { bootstrap, emptyRating, mergeRating, rateAnswer, rateLevel, snapshot } from './learner'

const T0 = Date.UTC(2026, 11, 19, 6)
const keyOf = (t: number) => new Date(t).toISOString().slice(0, 10)

describe('Glicko-2', () => {
  it("matches Glickman's worked example (Glickman 2012, steps 1 to 8)", () => {
    const p = glicko2({ r: 1500, rd: 200, vol: 0.06 }, [
      { r: 1400, rd: 30, s: 1 },
      { r: 1550, rd: 100, s: 0 },
      { r: 1700, rd: 300, s: 0 },
    ])
    expect(p.r).toBeCloseTo(1464.06, 1)
    expect(p.rd).toBeCloseTo(151.52, 1)
    expect(p.vol).toBeCloseTo(0.05999, 4)
  })

  it('a right answer raises the rating and a wrong one lowers it, more so against a harder question', () => {
    let b = newBranch()
    for (let i = 0; i < 30; i++) b = play(b, [{ r: 1500, rd: 120, s: i % 5 ? 1 : 0 }], T0 + i)
    const up = play(b, [{ r: 1500, rd: 120, s: 1 }], T0 + 100).r - b.r
    const down = play(b, [{ r: 1500, rd: 120, s: 0 }], T0 + 100).r - b.r
    const upHard = play(b, [{ r: 1900, rd: 120, s: 1 }], T0 + 100).r - b.r
    expect(up).toBeGreaterThan(0)
    expect(down).toBeLessThan(0)
    expect(upHard).toBeGreaterThan(up)
  })

  it('a new learner shows 0, and the shown skill grows as evidence builds up', () => {
    expect(skillPoints(newBranch(), T0)).toBe(0)
    let b = newBranch()
    const seen: number[] = []
    for (let i = 0; i < 60; i++) {
      b = play(b, [{ r: 1500, rd: 120, s: i % 4 ? 1 : 0 }], T0 + i)
      if (i % 20 === 19) seen.push(skillPoints(b, T0 + i))
    }
    expect(seen[0]).toBeGreaterThan(0)
    expect(seen[2]).toBeGreaterThan(seen[0])
  })

  it('days away widen the uncertainty, so the shown skill slowly falls', () => {
    let b = newBranch()
    for (let i = 0; i < 50; i++) b = play(b, [{ r: 1500, rd: 120, s: 1 }], T0)
    expect(inflate(b, 30).rd).toBeGreaterThan(b.rd)
    expect(skillPoints(b, T0 + 30 * DAY)).toBeLessThan(skillPoints(b, T0))
  })
})

describe('opponents', () => {
  it('uses class and level priors until a difficulty is calibrated', () => {
    expect(opponent('c5-math:3:q1').r).toBeGreaterThan(opponent('c1-math:3:q1').r)
    expect(opponent('lv:chess:100').r).toBeGreaterThan(opponent('lv:chess:0').r)
    expect(opponent('c1-math:3:q1', { 'c1-math:3:q1': [1300, 5] }).rd).toBe(120)
    expect(opponent('c1-math:3:q1', { 'c1-math:3:q1': [1300, 40] })).toEqual({ r: 1800, rd: 60 })
  })
})

describe('progress index', () => {
  it('weights add up to 1 in each branch', () => {
    const sum = (w: Record<string, { w: number }>) => Object.values(w).reduce((s, x) => s + x.w, 0)
    expect(sum(TEXTBOOK)).toBeCloseTo(1)
    expect(sum(CREATIVE)).toBeCloseTo(1)
  })
  it('normalises on a log scale up to the reference', () => {
    expect(norm(0, 100)).toBe(0)
    expect(norm(100, 100)).toBe(1)
    expect(norm(1000, 100)).toBe(1)
    expect(norm(10, 100)).toBeGreaterThan(0.5)
  })
  it('consistency rewards learning on many recent days and fades when away', () => {
    const today = '2026-12-19'
    const every = Array.from({ length: 28 }, (_, i) => keyOf(T0 - i * DAY))
    expect(consistency(every, today)).toBeCloseTo(1)
    expect(consistency([today], today)).toBeLessThan(0.15)
    expect(consistency(every.slice(7), today)).toBeLessThan(consistency(every.slice(0, 21), today))
    expect(consistency([], today)).toBe(0)
  })
  it('progress never goes past its weights', () => {
    expect(effort({ mastered: 1e6, stars: 1e6, quizzes: 1e6, xp: 1e9, medals: 1 }, TEXTBOOK)).toBeCloseTo(0.8)
  })
})

describe('overall', () => {
  it('weights the branches by class, each class adding up to 1', () => {
    expect(textbookWeight(0)).toBe(0.5)
    expect(textbookWeight(2)).toBe(0.55)
    expect(textbookWeight(5)).toBe(0.5)
    expect(textbookWeight(9)).toBe(0.5)
    expect(branchWeights(1)).toEqual({ t: 0.5, c: 0.5, s: 0 })
    expect(branchWeights(3)).toEqual({ t: 0.5, c: 0.35, s: 0.15 })
    for (const w of BRANCH_WEIGHTS) expect(w.t + w.c + w.s).toBeCloseTo(1)
  })
  it('the Science lab counts only in Classes 3 to 5, inside the same total', () => {
    let t = newBranch()
    for (let i = 0; i < 40; i++) t = play(t, [{ r: 1500, rd: 120, s: 1 }], T0)
    let sb = newBranch()
    for (let i = 0; i < 20; i++) sb = play(sb, [{ r: 1500, rd: 120, s: 1 }], T0)
    const base = { t, c: newBranch(), et: 0.4, ec: 0, days: [keyOf(T0)] }
    // Class 2: science is ignored even when played; nothing changes from before.
    const c2 = combine({ ...base, s: sb, es: 0.5 }, 2, T0, keyOf(T0))
    expect(c2.sc).toBe(0)
    expect(c2.rating).toBe(Math.round(0.55 * c2.tb))
    // Class 4: no science yet counts 0 for that part; with science, the total adds its 15%.
    const none = combine(base, 4, T0, keyOf(T0))
    expect(none.sc).toBe(0)
    expect(none.rating).toBe(Math.round(0.5 * none.tb))
    const some = combine({ ...base, s: sb, es: 0.5 }, 4, T0, keyOf(T0))
    expect(some.sc).toBeGreaterThan(0)
    expect(some.rating).toBe(Math.round(0.5 * some.tb + 0.15 * some.sc))
    // More science progress, more points.
    expect(combine({ ...base, s: sb, es: 0.7 }, 4, T0, keyOf(T0)).sc).toBeGreaterThan(some.sc)
    expect(effort({ watched: 1, explained: 1, home: 1e6, built: 1e6 }, SCIENCE)).toBeCloseTo(0.8)
  })
  it('a branch that was never played counts 0, and the overall is the weighted total', () => {
    let t = newBranch()
    for (let i = 0; i < 40; i++) t = play(t, [{ r: 1500, rd: 120, s: 1 }], T0)
    const r = combine({ t, c: newBranch(), et: 0.4, ec: 0, days: [keyOf(T0)] }, 3, T0, keyOf(T0))
    expect(r.cz).toBe(0)
    expect(r.rating).toBe(Math.round(0.5 * r.tb))
    expect(leagueOf(0)).toBe(0)
    expect(leagueOf(1700)).toBe(3)
    expect(leagueOf(2100)).toBe(4)
  })
})

describe('learner rating', () => {
  it('gives a learner with history a rating from it, and a quiz answer moves it at once', () => {
    const k = emptyKid()
    k.cards['c1-math:3:a'] = { box: 3, due: 0, lapses: 1, seen: 4, last: T0 }
    k.cards['c1-math:3:b'] = { box: 1, due: 0, lapses: 0, seen: 2, last: T0 }
    k.stars['think-chess-4'] = 3
    k.log.push({ at: T0, lessonId: 'c1-math:3', asked: 6, firstTry: 5, xp: 50 })
    const s = bootstrap(k, T0)
    expect(s.t.n).toBe(6)
    expect(s.c.n).toBe(1)
    expect(s.days).toEqual([new Date(T0).toLocaleDateString('sv-SE')])
    const up = rateAnswer(s, 'c1-math:3:c', true, T0 + 1000)
    const down = rateAnswer(s, 'c1-math:3:c', false, T0 + 1000)
    expect(up.t.r).toBeGreaterThan(s.t.r)
    expect(down.t.r).toBeLessThan(s.t.r)
    expect(rateLevel(s, 'chess', 50, 3, T0 + 1000).c.r).toBeGreaterThan(s.c.r)
  })

  it('makes a board entry with the class, both branches and the change today', () => {
    const k = emptyKid()
    let s = emptyRating()
    for (let i = 0; i < 20; i++) s = rateAnswer(s, `c2-bangla:1:${i}`, i % 3 !== 0, T0 + i)
    s = { ...s, d0: { day: new Date(T0).toLocaleDateString('sv-SE'), rating: 0 } }
    const e = snapshot({ id: 'k1', name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 2, createdAt: 0 }, k, s, 'KG-1', 0, T0 + 100)
    expect(e.cl).toBe(2)
    expect(e.tb).toBeGreaterThan(0)
    expect(e.cz).toBe(0)
    expect(e.rating).toBeGreaterThan(e.d0)
    expect(e.di).toBeNull()
  })

  it('keeps the state that saw more games when two devices meet', () => {
    const a = rateAnswer(emptyRating(), 'x', true, T0)
    const b = rateAnswer(a, 'y', true, T0 + 1)
    expect(mergeRating(a, b)).toBe(b)
    expect(mergeRating(undefined, a)).toBe(a)
    const ka = { ...emptyKid(), rating: a }
    const kb = { ...emptyKid(), rating: b }
    expect(mergeKid(ka, kb).rating).toBe(b)
    // A reset on one side drops the other side's older rating.
    expect(mergeKid({ ...emptyKid(), resetAt: T0 + 5 }, kb).rating).toBeUndefined()
  })
})
