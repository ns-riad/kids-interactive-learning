import { describe, expect, it } from 'vitest'
import { journeySummary, REST, stopStars, windingRows } from './journey'

describe('class journey', () => {
  it('gives 0 to 3 stars by the share of the class that was right', () => {
    expect([0, 24, 25, 49, 50, 74, 75, 100].map(stopStars)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
    expect(stopStars(REST)).toBe(0)
  })

  it('adds up the stars, leaving rest stops out of the maximum', () => {
    expect(journeySummary([100, REST, 60, 10])).toEqual({ stars: 5, maxStars: 9, marked: 3, passed: 2 })
    expect(journeySummary([])).toEqual({ stars: 0, maxStars: 0, marked: 0, passed: 0 })
  })

  it('winds the stops in rows, every other row backwards', () => {
    expect(windingRows(7, 3)).toEqual([[0, 1, 2], [5, 4, 3], [6]])
  })
})
