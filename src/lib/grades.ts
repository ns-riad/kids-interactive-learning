/** Grade history and the gradebook, worked out from the quiz log each child keeps. */
import type { Book, Lesson } from '../content/curriculum/types'
import { lessonsOf } from '../content/curriculum'
import type { KidProgress, QuizLog } from './progress/ProgressStore'
import { gradeFor, type Grade } from './srs'

export type Attempt = QuizLog & { accuracy: number; grade: Grade }

const toAttempt = (l: QuizLog): Attempt => {
  const accuracy = l.asked ? l.firstTry / l.asked : 0
  return { ...l, accuracy, grade: gradeFor(accuracy) }
}

/** Every finished try of one lesson's quiz (or of the daily review, for null), newest first. */
export function attemptsFor(kid: KidProgress, lessonId: string | null): Attempt[] {
  return kid.log
    .filter((l) => l.lessonId === lessonId && l.asked > 0)
    .map(toAttempt)
    .sort((a, b) => b.at - a.at)
}

export type LessonGrade = {
  lesson: Lesson
  tries: number
  best: number | null
  last: number | null
  bestGrade: Grade | null
  lastGrade: Grade | null
  stars: number
  points: number
}

export function lessonGrade(kid: KidProgress, lesson: Lesson): LessonGrade {
  const tries = attemptsFor(kid, lesson.id)
  const result = kid.lessons[lesson.id]
  // The lesson record keeps the best and latest even if old log entries were trimmed.
  const best = tries.length ? Math.max(...tries.map((t) => t.accuracy), result?.best ?? 0) : result?.attempts ? result.best : null
  const last = tries.length ? tries[0].accuracy : result?.attempts ? result.last : null
  return {
    lesson,
    tries: Math.max(tries.length, result?.attempts ?? 0),
    best,
    last,
    bestGrade: best === null ? null : gradeFor(best),
    lastGrade: last === null ? null : gradeFor(last),
    stars: result?.stars ?? 0,
    points: tries.reduce((n, t) => n + t.xp, 0),
  }
}

export type BookGrade = {
  book: Book
  rows: LessonGrade[]
  attempted: number
  withQuiz: number
  points: number
  /** Average of the best score of each lesson tried. */
  average: number | null
  grade: Grade | null
}

export function bookGrade(kid: KidProgress, book: Book): BookGrade {
  const rows = lessonsOf(book)
    .filter((l) => l.content?.quiz?.length || kid.lessons[l.id])
    .map((l) => lessonGrade(kid, l))
  const tried = rows.filter((r) => r.best !== null)
  const average = tried.length ? tried.reduce((n, r) => n + (r.best ?? 0), 0) / tried.length : null
  return {
    book,
    rows,
    attempted: tried.length,
    withQuiz: rows.filter((r) => r.lesson.content?.quiz?.length).length,
    points: rows.reduce((n, r) => n + r.points, 0),
    average,
    grade: average === null ? null : gradeFor(average),
  }
}
