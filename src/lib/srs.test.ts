import { describe, expect, it } from 'vitest'
import { bumpStreak, currentStreak, DAY, dueIds, gradeFor, mastery, pickSession, requeueIndex, review, starsFor } from './srs'

const T = new Date(2026, 11, 14, 10).getTime()

describe('review', () => {
  it('moves a new card up one box and schedules it tomorrow', () => {
    const c = review(undefined, true, T)
    expect(c.box).toBe(1)
    expect(c.due).toBe(T + DAY)
    expect(c.seen).toBe(1)
  })

  it('climbs the boxes with growing gaps, and stops at the top box', () => {
    let c = review(undefined, true, T)
    const gaps: number[] = []
    for (let i = 0; i < 6; i++) {
      c = review(c, true, T)
      gaps.push((c.due - T) / DAY)
    }
    expect(gaps).toEqual([3, 7, 16, 35, 35, 35])
    expect(c.box).toBe(5)
  })

  it('sends a wrong answer back to box 1 and counts the lapse', () => {
    let c = review(undefined, true, T)
    c = review(c, true, T)
    c = review(c, false, T)
    expect(c.box).toBe(1)
    expect(c.lapses).toBe(1)
    expect(c.due).toBe(T + DAY)
  })
})

describe('dueIds', () => {
  it('returns only due cards, weakest box first', () => {
    const cards = {
      a: { box: 3, due: T - 10, lapses: 0, seen: 3, last: 0 },
      b: { box: 1, due: T - 5, lapses: 1, seen: 1, last: 0 },
      c: { box: 1, due: T + DAY, lapses: 0, seen: 1, last: 0 },
    }
    expect(dueIds(cards, T)).toEqual(['b', 'a'])
    expect(dueIds(cards, T + 2 * DAY)).toEqual(['b', 'c', 'a'])
  })
})

describe('pickSession', () => {
  it('puts due questions first, then new ones', () => {
    const cards = {
      due1: { box: 1, due: T - 1, lapses: 1, seen: 1, last: 0 },
      later: { box: 4, due: T + 9 * DAY, lapses: 0, seen: 4, last: 0 },
    }
    const picked = pickSession(['later', 'new1', 'due1', 'new2'], cards, T, 3)
    expect(picked[0]).toBe('due1')
    expect(picked.slice(1).sort()).toEqual(['new1', 'new2'])
  })
})

describe('requeueIndex', () => {
  it('brings a missed question back 2 or 3 places later, never past the end', () => {
    expect(requeueIndex(1, 10, () => 0)).toBe(3)
    expect(requeueIndex(1, 10, () => 0.99)).toBe(4)
    expect(requeueIndex(8, 9, () => 0.99)).toBe(9)
  })
})

describe('mastery, stars and grades', () => {
  it('counts box 3 and up as learned', () => {
    const cards = { a: { box: 3, due: 0, lapses: 0, seen: 3, last: 0 }, b: { box: 2, due: 0, lapses: 0, seen: 2, last: 0 } }
    expect(mastery(['a', 'b', 'never-seen', 'x'], cards)).toBe(0.25)
    expect(mastery([], cards)).toBe(0)
  })

  it('gives stars and grades by first-try accuracy', () => {
    expect([starsFor(1), starsFor(0.75), starsFor(0.3)]).toEqual([3, 2, 1])
    expect([gradeFor(1), gradeFor(0.8), gradeFor(0.79), gradeFor(0.7), gradeFor(0.65), gradeFor(0.5), gradeFor(0.45), gradeFor(0.33), gradeFor(0.32), gradeFor(0)]).toEqual([
      'A+', 'A+', 'A', 'A', 'A-', 'B', 'C', 'D', 'F', 'F',
    ])
  })
})

describe('streak', () => {
  it('grows on consecutive days and restarts after a missed day', () => {
    let s = bumpStreak({ count: 0, lastDay: null }, T)
    s = bumpStreak(s, T + 3600_000) // same day
    expect(s.count).toBe(1)
    s = bumpStreak(s, T + DAY)
    expect(s.count).toBe(2)
    expect(currentStreak(s, T + 2 * DAY)).toBe(2) // yesterday still counts
    expect(currentStreak(s, T + 3 * DAY)).toBe(0)
    s = bumpStreak(s, T + 4 * DAY)
    expect(s.count).toBe(1)
  })
})
