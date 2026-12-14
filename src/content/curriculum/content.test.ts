import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bnWords } from '../wordbank/bn'
import { books, lessonsOf } from './index'
import type { Book, Pic } from './types'

const publicDir = join(__dirname, '../../../public')
const pageFile = (book: Book, printed: number) => join(publicDir, 'books', book.id, `p${String(printed + book.pdfPageOffset).padStart(3, '0')}.webp`)
const pics: Pic[] = []

describe('books', () => {
  for (const book of books) {
    it(`${book.id}: lessons are in page order and every page image exists`, () => {
      const lessons = lessonsOf(book)
      expect(lessons.length).toBe(book.toc.length)
      for (const l of lessons) {
        expect(l.pages.length, `${l.id} has pages`).toBeGreaterThan(0)
        for (const p of l.pages) expect(existsSync(pageFile(book, p)), `${l.id} page ${p}`).toBe(true)
      }
      for (let i = 1; i < book.toc.length; i++) expect(book.toc[i].start).toBeGreaterThanOrEqual(book.toc[i - 1].start)
      expect(book.lastPage + book.pdfPageOffset).toBeLessThanOrEqual(book.pdfPages)
    })
  }
})

describe('quiz items', () => {
  const all = books.flatMap((b) => lessonsOf(b).flatMap((l) => (l.content?.quiz ?? []).map((q) => ({ l, q }))))

  it('have unique ids that start with their lesson id', () => {
    const ids = all.map(({ q }) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const { l, q } of all) expect(q.id.startsWith(`${l.id}:`), q.id).toBe(true)
  })

  it('have a valid answer and distinct choices', () => {
    for (const { q } of all) {
      expect(q.choices.length, q.id).toBeGreaterThanOrEqual(2)
      expect(q.answer, q.id).toBeLessThan(q.choices.length)
      const keys = q.choices.map((c) => JSON.stringify(c))
      expect(new Set(keys).size, `${q.id} has duplicate choices`).toBe(keys.length)
      for (const c of [...q.choices, q.show]) if (c?.pic) pics.push(c.pic)
    }
  })
})

describe('word bank', () => {
  it('has unique ids, and every book crop is inside its page', () => {
    const ids = bnWords.map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
    const c1 = books.find((b) => b.id === 'c1-bangla')!
    for (const p of [...bnWords.map((w) => w.pic), ...pics]) {
      if (!('crop' in p)) continue
      const { page, x, y, w, h } = p.crop
      expect(existsSync(pageFile(c1, page))).toBe(true)
      expect(x + w).toBeLessThanOrEqual(100)
      expect(y + h).toBeLessThanOrEqual(100)
    }
  })
})
