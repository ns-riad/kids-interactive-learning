import { describe, expect, it } from 'vitest'
import { bookById, lessonById } from '../content/curriculum'
import { emptyKid } from './progress/ProgressStore'
import { attemptsFor, bookGrade, lessonGrade } from './grades'

const kid = {
  ...emptyKid(),
  log: [
    { at: 1, lessonId: 'c1-bangla:19', asked: 8, firstTry: 5, xp: 60 },
    { at: 2, lessonId: null, asked: 10, firstTry: 9, xp: 95 },
    { at: 3, lessonId: 'c1-bangla:19', asked: 8, firstTry: 8, xp: 80 },
  ],
  lessons: { 'c1-bangla:19': { stars: 3, best: 1, last: 1, attempts: 2, doneAt: 1 } },
}

describe('grades', () => {
  it('lists the tries of one quiz, newest first', () => {
    const t = attemptsFor(kid, 'c1-bangla:19')
    expect(t.map((x) => x.at)).toEqual([3, 1])
    expect(t[1].grade).toBe('A-')
    expect(attemptsFor(kid, null)).toHaveLength(1)
  })

  it('sums a lesson’s points and keeps best and latest grade', () => {
    const g = lessonGrade(kid, lessonById('c1-bangla:19')!)
    expect(g).toMatchObject({ tries: 2, points: 140, bestGrade: 'A+', lastGrade: 'A+' })
  })

  it('averages the best score of tried lessons for the book', () => {
    const b = bookGrade(kid, bookById('c1-bangla')!)
    expect(b.attempted).toBe(1)
    expect(b.points).toBe(140)
    expect(b.grade).toBe('A+')
    expect(b.withQuiz).toBeGreaterThan(10)
  })
})
