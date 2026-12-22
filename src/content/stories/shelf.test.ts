import { describe, expect, it } from 'vitest'
import { classNos } from '../curriculum/subjects'
import { booksFor, classCategories, storyBooks, storyCategories } from './shelf'

describe('story books shelf (preview)', () => {
  it('every class shows two or three sample books in each of its categories', () => {
    for (const c of classNos)
      for (const cat of classCategories[c]) {
        const n = booksFor(c, cat).length
        expect(n, `class ${c} ${cat}`).toBeGreaterThanOrEqual(2)
        expect(n, `class ${c} ${cat}`).toBeLessThanOrEqual(3)
      }
  })

  it('book ids are unique, every book is on a shelf that has its category, and both languages have titles', () => {
    expect(new Set(storyBooks.map((b) => b.id)).size).toBe(storyBooks.length)
    for (const b of storyBooks) {
      expect(storyCategories[b.category]).toBeDefined()
      expect(b.classes.some((c) => classCategories[c].includes(b.category)), b.id).toBe(true)
      expect(b.title.bn && b.title.en && b.author.bn && b.author.en, b.id).toBeTruthy()
    }
  })

  it('"All books" keeps the class order of categories', () => {
    const all = booksFor(5)
    const order = classCategories[5]
    expect(all.map((b) => order.indexOf(b.category))).toEqual([...all.map((b) => order.indexOf(b.category))].sort((a, b) => a - b))
  })
})
