import { describe, expect, it } from 'vitest'
import { generatedBooks } from './index'
import { checkMathStep, isMathStep } from '../curriculum/mathSteps'
import { validateGenerated } from '../../../scripts/lib/bookValidate.mjs'

// Transcribed from the supplied 2026 contents pages, independently of the detector.
const boundaries: Record<string, { offset: number; last: number; starts: number[] }> = {
  'c5-bangla': { offset: 9, last: 132, starts: [1, 6, 19, 24, 28, 32, 38, 42, 47, 53, 57, 63, 69, 74, 84, 90, 98, 102, 107, 112, 119, 124, 130] },
  'c5-english': { offset: 6, last: 111, starts: [1, 7, 12, 16, 24, 30, 35, 39, 47, 52, 54, 61, 69, 74, 79, 82, 91, 97, 100, 106] },
  'c5-math': { offset: 7, last: 182, starts: [1, 17, 31, 49, 63, 91, 105, 115, 149, 171] },
  'c5-bgs': { offset: 5, last: 160, starts: [1, 9, 19, 32, 41, 61, 77, 87, 94, 110, 115, 126, 133, 141, 148, 154] },
  'c5-science': { offset: 6, last: 159, starts: [1, 11, 22, 31, 40, 48, 61, 72, 85, 91, 102, 118, 129] },
  'c5-religion': { offset: 5, last: 80, starts: [1, 36, 54, 66, 72] },
}

describe('reviewed Class 5 books', () => {
  for (const [id, source] of Object.entries(boundaries)) {
    it(`${id} follows the printed contents and passes publishing checks`, () => {
      const entry = generatedBooks.find((g) => g.book.id === id)!
      expect(entry).toBeDefined()
      expect(entry.book.pdfPageOffset).toBe(source.offset)
      expect(entry.book.lastPage).toBe(source.last)
      expect(entry.book.toc.map((t) => t.start)).toEqual(source.starts)
      expect(validateGenerated(entry.book, entry.lessons).errors).toEqual([])
      for (const [no, lesson] of Object.entries(entry.lessons)) {
        const i = entry.book.toc.findIndex((t) => t.no === Number(no))
        const start = entry.book.toc[i].start
        const end = (entry.book.toc[i + 1]?.start ?? source.last + 1) - 1
        for (const step of lesson.steps) {
          if (step.kind === 'draw') expect(step.pages.every((p) => p >= start && p <= end), `${id}:${no} drawing pages`).toBe(true)
          if (step.kind === 'read') {
            expect(step.lang).toBe(entry.book.lang)
            expect(step.lines.every((line) => line.trim().length > 0)).toBe(true)
          }
          if (isMathStep(step)) expect(checkMathStep(step)).toEqual([])
        }
      }
    })
  }

  it('uses chapter practice for every Math chapter, including fractions and data', () => {
    const { lessons } = generatedBooks.find((g) => g.book.id === 'c5-math')!
    for (const lesson of Object.values(lessons)) expect(lesson.steps.some(isMathStep)).toBe(true)
    expect(lessons[10].quiz!.every((q) => !q.id.includes(':add-') && !q.id.includes(':fill-'))).toBe(true)
    const geometry = lessons[9].quiz!
    const trapezium = geometry.find((q) => q.id.endsWith('79f1d29e'))!
    expect(trapezium.prompt.en).toContain('at least one pair')
    expect(geometry.find((q) => q.id.endsWith('d0fd345d'))!.choices.map((c) => c.text)).not.toContain('সামান্তরিক')
  })

  it('gives every chapter across all six Class 5 books 10 quiz questions and includes diagram/map drawing steps', () => {
    const class5Ids = Object.keys(boundaries)
    let total = 0
    for (const id of class5Ids) {
      const entry = generatedBooks.find((g) => g.book.id === id)!
      for (const l of Object.values(entry.lessons)) {
        expect(l.quiz?.length, `${id} quiz count`).toBe(10)
        total += l.quiz!.length
      }
    }
    expect(total).toBe(870)
    const science = generatedBooks.find((g) => g.book.id === 'c5-science')!
    const bgs = generatedBooks.find((g) => g.book.id === 'c5-bgs')!
    expect(Object.values(science.lessons).some((l) => l.steps.some((s) => s.kind === 'draw'))).toBe(true)
    expect(Object.values(bgs.lessons).some((l) => l.steps.some((s) => s.kind === 'draw'))).toBe(true)
  })
})
