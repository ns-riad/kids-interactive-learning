import { describe, expect, it } from 'vitest'
import { emptyKid, type Profile } from '../progress/ProgressStore'
import { bootstrap, emptyRating, mergeRating, rateAnswer, rateScience, snapshot } from './learner'

const T0 = Date.UTC(2026, 11, 21, 6)
const profile = (classNo: number): Profile => ({ id: 'k', name: 'Mitu', avatar: 'cat', color: '#ff8a3d', classNo, createdAt: 1 }) as Profile
/** The board fields the Firestore rules allow (firestore.rules, validLive). */
const ALLOWED = ['k', 'n', 'a', 'c', 'cl', 'co', 'di', 'rating', 'tb', 'cz', 'ts', 'cs', 'cons', 'stars', 'xp', 'medals', 'quizzes', 'streak', 'levels', 'd0', 'dd', 'sp', 'm']

describe('Science lab branch of the learning rating', () => {
  it('a science answer moves only the science branch', () => {
    const s = rateScience(emptyRating(), 'sci-c3-sci-magnet:1', true, T0)
    expect(s.s?.n).toBe(1)
    expect(s.t.n).toBe(0)
    expect(rateAnswer(emptyRating(), 'c3-science:1:a', true, T0).s?.n).toBe(0)
  })

  it('two devices: the one with more games, science included, wins', () => {
    const a = rateScience(rateScience(emptyRating(), 'sci-x:1', true, T0), 'sci-x:2', true, T0)
    const b = rateAnswer(emptyRating(), 'c3-math:1:a', true, T0)
    expect(mergeRating(a, b)).toBe(a)
  })

  it('a learner with science history gets a science rating from it', () => {
    const k = { ...emptyKid(), science: { 'c3-sci-magnet': { best: 3, of: 4 } } }
    expect(bootstrap(k, T0).s?.n).toBe(4)
  })

  it('science counts for Class 3 to 5, in the model and as the board\'s sort field sp', () => {
    const k = emptyKid()
    k.completed = { 'sci:c3-sci-magnet:watch': 1, 'sci:c3-sci-magnet:explain': 1, 'sci:build:circuit': 1 } as typeof k.completed
    const s = rateScience(emptyRating(), 'sci-c3-sci-magnet:1', true, T0)
    const e3 = snapshot(profile(3), k, s, 'code', 0, T0)
    expect(e3.m.sp).toBeGreaterThan(0)
    expect(e3.sp).toBe(e3.m.sp)
    expect(e3.m.es).toBeGreaterThan(0)
    for (const key of Object.keys(e3)) expect(ALLOWED).toContain(key)
    // The same progress in Class 2 adds nothing (no science share there).
    const e2 = snapshot(profile(2), k, s, 'code', 0, T0)
    expect(e2.m.sp).toBe(0)
    expect('sp' in e2).toBe(false)
  })
})
