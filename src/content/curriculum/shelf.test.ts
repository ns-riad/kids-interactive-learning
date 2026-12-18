import { describe, expect, it } from 'vitest'
import { shelfFor } from './shelf'

describe('home shelf', () => {
  it('shows three subjects with books for Classes 1 and 2', () => {
    for (const c of [1, 2] as const) {
      const items = shelfFor(c)
      expect(items.map((i) => i.subject)).toEqual(['bangla', 'english', 'math'])
      expect(items.every((i) => i.book)).toBe(true)
    }
  })
  it('shows six subjects for Classes 3 to 5, with printed covers for Class 3', () => {
    for (const c of [3, 4, 5] as const) expect(shelfFor(c)).toHaveLength(6)
    expect(shelfFor(3).every((i) => i.book || i.cover)).toBe(true)
    expect(shelfFor(4).filter((i) => i.cover).map((i) => i.subject)).toEqual(['bangla', 'english', 'math', 'science', 'bgs'])
    expect(shelfFor(5).some((i) => i.cover)).toBe(false)
  })
  it('has no book shelf for Pre-School', () => {
    expect(shelfFor(0)).toEqual([])
  })
})
