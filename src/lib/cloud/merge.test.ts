import { describe, expect, it } from 'vitest'
import { emptyKid, type KidProgress } from '../progress/ProgressStore'
import { fingerprint, mergeKid } from './merge'

const kid = (p: Partial<KidProgress>): KidProgress => ({ ...emptyKid(), ...p })

describe('mergeKid', () => {
  it('keeps the best of each side', () => {
    const phone = kid({
      xp: 120,
      stars: { 'bn-vowels': 3 },
      lessons: { 'c1-bangla:19': { stars: 2, best: 0.7, last: 0.7, attempts: 1, doneAt: 50 } },
      cards: { a: { box: 2, due: 10, lapses: 1, seen: 3 } },
      log: [{ at: 1, lessonId: 'c1-bangla:19', asked: 8, firstTry: 6, xp: 60 }],
      streak: { count: 2, lastDay: '2026-12-10' },
    })
    const tablet = kid({
      xp: 80,
      stars: { 'bn-vowels': 1, 'math-count': 2 },
      lessons: { 'c1-bangla:19': { stars: 3, best: 0.9, last: 0.9, attempts: 2, doneAt: 40 } },
      cards: { a: { box: 4, due: 20, lapses: 1, seen: 5 }, b: { box: 1, due: 5, lapses: 0, seen: 1 } },
      log: [{ at: 1, lessonId: 'c1-bangla:19', asked: 8, firstTry: 6, xp: 60 }, { at: 2, lessonId: null, asked: 5, firstTry: 5, xp: 50 }],
      streak: { count: 5, lastDay: '2026-12-12' },
    })
    const m = mergeKid(phone, tablet)
    expect(m.xp).toBe(120)
    expect(m.stars).toEqual({ 'bn-vowels': 3, 'math-count': 2 })
    expect(m.lessons['c1-bangla:19']).toEqual({ stars: 3, best: 0.9, last: 0.9, attempts: 2, doneAt: 40 })
    expect(m.cards.a.box).toBe(4)
    expect(m.cards.b).toBeDefined()
    expect(m.log).toHaveLength(2)
    expect(m.streak).toEqual({ count: 5, lastDay: '2026-12-12' })
  })

  it('is the same thing merged with itself', () => {
    const k = kid({ xp: 5, completed: { x: true }, lastLessonId: 'c1-bangla:2' })
    expect(fingerprint(mergeKid(k, k))).toBe(fingerprint(k))
  })

  it('fingerprint ignores key order', () => {
    expect(fingerprint({ a: 1, b: { c: [1, 2], d: 'x' } })).toBe(fingerprint({ b: { d: 'x', c: [1, 2] }, a: 1 }))
    expect(fingerprint({ a: 1 })).not.toBe(fingerprint({ a: 2 }))
  })

  it('never writes an undefined last lesson', () => {
    expect('lastLessonId' in mergeKid(emptyKid(), emptyKid())).toBe(false)
  })
})
