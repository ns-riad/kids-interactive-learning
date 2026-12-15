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

  it('a reset is not undone by the older cloud copy', () => {
    const cloud = kid({
      xp: 300,
      stars: { 'bn-vowels': 3 },
      completed: { 'bn-vowels:অ': true },
      lessons: { 'c1-bangla:19': { stars: 3, best: 1, last: 1, attempts: 2, doneAt: 50 } },
      cards: { a: { box: 4, due: 20, lapses: 0, seen: 5 } },
      log: [{ at: 50, lessonId: 'c1-bangla:19', asked: 8, firstTry: 8, xp: 80 }],
      lastLessonId: 'c1-bangla:19',
    })
    const device = kid({ resetAt: 100 })
    for (const m of [mergeKid(device, cloud), mergeKid(cloud, device)]) {
      expect(m.xp).toBe(0)
      expect(m.stars).toEqual({})
      expect(m.completed).toEqual({})
      expect(m.lessons).toEqual({})
      expect(m.cards).toEqual({})
      expect(m.log).toEqual([])
      expect(m.lastLessonId).toBeUndefined()
      expect(m.resetAt).toBe(100)
    }
  })

  it('keeps what was learned after the reset, on either side', () => {
    const reset = kid({ resetAt: 100, xp: 50, log: [{ at: 120, lessonId: 'c1-math:1', asked: 5, firstTry: 5, xp: 50 }] })
    const offline = kid({
      xp: 400,
      lessons: {
        'c1-bangla:1': { stars: 3, best: 1, last: 1, attempts: 1, doneAt: 10 },
        'c1-bangla:2': { stars: 2, best: 0.7, last: 0.7, attempts: 1, doneAt: 150 },
      },
      log: [
        { at: 10, lessonId: 'c1-bangla:1', asked: 5, firstTry: 5, xp: 350 },
        { at: 150, lessonId: 'c1-bangla:2', asked: 5, firstTry: 3, xp: 50 },
      ],
    })
    const m = mergeKid(reset, offline)
    expect(Object.keys(m.lessons)).toEqual(['c1-bangla:2'])
    expect(m.log.map((l) => l.at)).toEqual([120, 150])
    expect(m.xp).toBe(50)
    expect(fingerprint(mergeKid(m, m))).toBe(fingerprint(m))
  })

  it('keeps the Pre-School game with more rounds, and drops it after a reset', () => {
    const a = kid({ play: { 'math-count': { rounds: 5, firstTry: 4, xp: 45, lastAt: 10 } } })
    const b = kid({ play: { 'math-count': { rounds: 2, firstTry: 2, xp: 20, lastAt: 20 }, 'math-odd': { rounds: 1, firstTry: 1, xp: 10, lastAt: 20 } } })
    const m = mergeKid(a, b)
    expect(m.play?.['math-count'].rounds).toBe(5)
    expect(m.play?.['math-odd']).toBeDefined()
    expect(mergeKid(kid({ resetAt: 100 }), m).play).toBeUndefined()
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
