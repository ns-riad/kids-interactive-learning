import { describe, expect, it } from 'vitest'
import { bookById } from '../content/curriculum'
import { parsePageNumber } from '../content/numbers'
import { bookPagePath } from './learning'
import { defaultSettings, emptyKid } from './progress/ProgressStore'

describe('page jump helpers', () => {
  it('parses Bangla and ASCII digits and rejects non-numeric text', () => {
    expect(parsePageNumber('24')).toBe(24)
    expect(parsePageNumber('২৪')).toBe(24)
    expect(parsePageNumber(' ০৭৬ ')).toBe(76)
    expect(parsePageNumber('')).toBeNull()
    expect(parsePageNumber('abc')).toBeNull()
    expect(parsePageNumber('-5')).toBeNull()
  })

  it('routes unlocked pages into their lesson and locked pages into the whole-book reader', () => {
    const book = bookById('c4-religion')!
    const kid = emptyKid('kid1', 'Test')
    const settings = defaultSettings()

    // Lesson 1 (pages 1..27) is always unlocked.
    expect(bookPagePath(book, 24, kid, settings)).toBe('/book/c4-religion/1?page=24')
    // Clamps out-of-range inputs to 1..lastPage.
    expect(bookPagePath(book, 0, kid, settings)).toBe('/book/c4-religion/1?page=1')

    // Chapter 2 (page 45) is locked initially -> opens whole-book page reader.
    expect(bookPagePath(book, 45, kid, settings)).toBe('/book/c4-religion/page/45')
    expect(bookPagePath(book, 999, kid, settings)).toBe('/book/c4-religion/page/76')

    // When all lessons are opened or in teaching mode, jumps straight into the chapter lesson.
    expect(bookPagePath(book, 45, kid, { ...settings, openAllLessons: true })).toBe('/book/c4-religion/2?page=45')
    expect(bookPagePath(book, 45, kid, settings, true)).toBe('/book/c4-religion/2?page=45')
  })
})
