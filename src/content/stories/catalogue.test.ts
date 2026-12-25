import { describe, expect, it } from 'vitest'
import { classNos } from '../curriculum/subjects'
import { builtBooks, mergeCatalogue, wishlist } from './catalogue'
import { booksFor, classCategories, shelfCategories, storyBooks, storyCategories } from './shelf'

describe('story books catalogue', () => {
  it('book ids are unique, every book is on a shelf that has its category, and both languages have titles', () => {
    expect(new Set(storyBooks.map((b) => b.id)).size).toBe(storyBooks.length)
    for (const b of storyBooks) {
      expect(storyCategories[b.category], b.id).toBeDefined()
      expect(b.classes.some((c) => (b.ready ? shelfCategories(c) : classCategories[c]).includes(b.category)), b.id).toBe(true)
      expect(b.title.bn && b.title.en && b.author.bn && b.author.en, b.id).toBeTruthy()
    }
  })

  it('every class shows at least one book, and the shelf shows only live books', () => {
    for (const c of classNos) {
      expect(shelfCategories(c).length, `class ${c}`).toBeGreaterThanOrEqual(1)
      expect(booksFor(c).length, `class ${c}`).toBeGreaterThan(0)
      expect(booksFor(c).every((b) => b.ready), `class ${c}`).toBe(true)
    }
  })

  it('a built book replaces the wish-list entry with its id, and comes first in its category', () => {
    const wish = wishlist.find((w) => builtBooks.some((b) => b.id === w.id))
    expect(wish).toBeDefined()
    const merged = mergeCatalogue(wishlist, builtBooks)
    expect(merged.filter((b) => b.id === wish!.id)).toHaveLength(1)
    expect(merged.find((b) => b.id === wish!.id)!.ready).toBe(true)
    for (const c of classNos)
      for (const cat of classCategories[c]) {
        const list = booksFor(c, cat)
        const firstWish = list.findIndex((b) => !b.ready)
        if (firstWish >= 0) expect(list.slice(firstWish).some((b) => b.ready), `class ${c} ${cat}`).toBe(false)
      }
  })

  it('built books say how they may be shown', () => {
    for (const b of builtBooks) {
      expect(b.ready, b.id).toBe(true)
      expect(b.source?.url, b.id).toMatch(/^https:\/\//)
      if (b.rights === 'ia-embed') expect(b.format, b.id).toBe('embed')
      else if (b.rights === 'link') expect(b.format, b.id).toBe('link')
      else expect(b.pages, b.id).toBeGreaterThan(0)
    }
    for (const w of wishlist) expect(w.ready, w.id).toBeUndefined()
  })

  it('"All books" keeps the class order of categories', () => {
    const all = booksFor(5)
    const order = classCategories[5]
    expect(all.map((b) => order.indexOf(b.category))).toEqual([...all.map((b) => order.indexOf(b.category))].sort((a, b) => a - b))
  })
})
