/** Progress questions about books and lessons, for the screens. */
import { lessonsOf } from '../content/curriculum'
import type { Book, Lesson } from '../content/curriculum/types'
import type { Bi } from './types'
import type { KidProgress, Settings } from './progress/ProgressStore'
import { mastery } from './srs'

export const quizIds = (l: Lesson) => (l.content?.quiz ?? []).map((q) => q.id)
export const isDone = (l: Lesson, kid: KidProgress) => !!kid.lessons[l.id]

/** A lesson can be opened if grown-ups opened all lessons, it is done, or the one before it is done. */
export function isUnlocked(l: Lesson, kid: KidProgress, settings: Settings): boolean {
  if (settings.openAllLessons || l.no === 1 || isDone(l, kid)) return true
  const prev = lessonsOf(l.book)[l.no - 2]
  return !!prev && isDone(prev, kid)
}

/** Share of a lesson's questions the child knows well (0..1), or null if it has no quiz. */
export function lessonMastery(l: Lesson, kid: KidProgress): number | null {
  const ids = quizIds(l)
  return ids.length ? mastery(ids, kid.cards) : null
}

export function bookProgress(book: Book, kid: KidProgress) {
  const lessons = lessonsOf(book)
  const done = lessons.filter((l) => isDone(l, kid)).length
  const ids = lessons.flatMap(quizIds)
  return { done, total: lessons.length, share: done / lessons.length, mastery: ids.length ? mastery(ids, kid.cards) : null }
}

/** The first lesson of the book not done yet (or the last one). */
export function nextLesson(book: Book, kid: KidProgress): Lesson {
  const lessons = lessonsOf(book)
  return lessons.find((l) => !isDone(l, kid)) ?? lessons[lessons.length - 1]
}

/** "Lesson 19: Letters ..." or "Unit 2, lesson 3: ..." in the interface language. */
export function lessonTitle(l: Lesson, L: (bn: string, en: string) => string, N: (n: number) => string, pick: (b: Bi) => string) {
  const prefix = l.unit && l.unitLesson ? L(`ইউনিট ${N(l.unit.no)}, পাঠ ${N(l.unitLesson)}`, `Unit ${l.unit.no}, lesson ${l.unitLesson}`) : L(`পাঠ ${N(l.no)}`, `Lesson ${l.no}`)
  return `${prefix}: ${pick(l.title)}`
}

/** Route for jumping to any printed page of a book (into its lesson if unlocked, else whole-book page reader). */
export function bookPagePath(book: Book, rawPage: number, kid: KidProgress, settings: Settings, teaching = false): string {
  const page = Math.max(1, Math.min(book.lastPage, rawPage))
  const target = lessonsOf(book).find((l) => l.pages.includes(page))
  if (target && (isUnlocked(target, kid, settings) || teaching)) return `/book/${book.id}/${target.no}?page=${page}`
  return `/book/${book.id}/page/${page}`
}
