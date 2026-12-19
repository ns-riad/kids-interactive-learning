/**
 * Turns the academy's own lesson quizzes into live questions. Each question keeps the id of the
 * book item it came from, so a report can always be traced back to the lesson.
 */
import { books, lessonsOf } from '../../content/curriculum'
import type { Book, BookId, Lesson, QuizItem } from '../../content/curriculum/types'
import { newId } from './questions'
import type { Question } from './types'

/** Lessons that have quiz questions, per book. */
export function lessonsWithQuiz(book: Book): Lesson[] {
  return lessonsOf(book).filter((l) => (l.content?.quiz?.length ?? 0) > 0)
}

export const allBooks = () => books

/** One book quiz item as a live multiple-choice question. */
export function fromQuizItem(item: QuizItem, lessonId: string, lang: 'bn' | 'en', time: number): Question {
  return {
    id: newId(),
    type: 'quiz',
    prompt: item.prompt[lang] || item.prompt.bn,
    ...(item.show ? { show: item.show } : {}),
    ...(item.say ? { say: item.say } : {}),
    options: item.choices.map((c) => ({ ...(c.text ? { text: c.text } : {}), ...(c.pic ? { pic: c.pic } : {}) })),
    correct: [item.answer],
    accepted: [],
    time,
    points: 'standard',
    source: { itemId: item.id, lessonId },
  }
}

export function fromLesson(lesson: Lesson, lang: 'bn' | 'en', time: number): Question[] {
  return (lesson.content?.quiz ?? []).map((item) => fromQuizItem(item, lesson.id, lang, time))
}

/** Which book a question's textbook pictures come from (crops are page areas of that book). */
export function picBook(q: { source?: { itemId?: string; lessonId?: string } }): BookId {
  const id = q.source?.lessonId ?? q.source?.itemId ?? ''
  const b = id.split(':')[0]
  return (books.some((x) => x.id === b) ? b : 'c1-bangla') as BookId
}

/**
 * A lesson as plain text for the question drafting helper: book, unit, title, the lines to read, the lesson's own
 * questions and the teacher's tips. Only book text, never anything about a learner.
 */
export function lessonMaterial(lesson: Lesson, lang: 'bn' | 'en'): string {
  const pick = (b?: { bn: string; en: string }) => (b ? b[lang] || b.bn : '')
  const out = [`${pick(lesson.book.title)}, lesson ${lesson.no}: ${pick(lesson.title)}`]
  if (lesson.unit) out.push(`Unit: ${pick(lesson.unit.title)}`)
  for (const s of lesson.content?.steps ?? []) {
    if (s.title) out.push(pick(s.title))
    if (s.kind === 'read') out.push(...s.lines)
    if (s.kind === 'letters') out.push(s.letters.map((l) => `${l.letter} ${l.word}`).join(', '))
  }
  const quiz = lesson.content?.quiz ?? []
  if (quiz.length) out.push('Questions in the book:', ...quiz.map((q) => `- ${q.prompt[lang] || q.prompt.bn}`))
  if (lesson.content?.teacherNotes) out.push(`Teacher notes: ${pick(lesson.content.teacherNotes)}`)
  return out.filter(Boolean).join('\n')
}
