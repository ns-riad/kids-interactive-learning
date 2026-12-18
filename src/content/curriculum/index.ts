/** Look up books, lessons, page images and quiz items. */
import { books, isGeneratedBook } from './books'
import { generatedBooks } from '../generated'
import { c1BanglaLessons } from './lessons/c1-bangla'
import { c1BanglaLessons2 } from './lessons/c1-bangla-2'
import { c1EnglishLessons } from './lessons/c1-english'
import { c1MathLessons } from './lessons/c1-math'
import { c2BanglaLessons } from './lessons/c2-bangla'
import { c2EnglishLessons } from './lessons/c2-english'
import { c2MathLessons } from './lessons/c2-math'
import { c3BanglaLessons } from './lessons/c3-bangla'
import { c3EnglishLessons } from './lessons/c3-english'
import { c3MathLessons } from './lessons/c3-math'
import { c3ScienceLessons } from './lessons/c3-science'
import { c3BgsLessons } from './lessons/c3-bgs'
import { c3ReligionLessons } from './lessons/c3-religion'
import { c4BanglaLessons } from './lessons/c4-bangla'
import { c4EnglishLessons } from './lessons/c4-english'
import { c4MathLessons } from './lessons/c4-math'
import { c4ScienceLessons } from './lessons/c4-science'
import { c4BgsLessons } from './lessons/c4-bgs'
import { c4ReligionLessons } from './lessons/c4-religion'
import type { Book, BookId, ClassNo, Lesson, LessonContent, QuizItem } from './types'
import { preschoolQuizzes } from '../preschool-quiz'
import { teacherNotes } from './notes'

export { books, isGeneratedBook }

const content: Partial<Record<BookId, Record<number, LessonContent>>> = {
  'c1-bangla': { ...c1BanglaLessons, ...c1BanglaLessons2 },
  'c1-english': c1EnglishLessons,
  'c1-math': c1MathLessons,
  'c2-bangla': c2BanglaLessons,
  'c2-english': c2EnglishLessons,
  'c2-math': c2MathLessons,
  'c3-bangla': c3BanglaLessons,
  'c3-english': c3EnglishLessons,
  'c3-math': c3MathLessons,
  'c3-science': c3ScienceLessons,
  'c3-bgs': c3BgsLessons,
  'c3-religion': c3ReligionLessons,
  'c4-bangla': c4BanglaLessons,
  'c4-english': c4EnglishLessons,
  'c4-math': c4MathLessons,
  'c4-science': c4ScienceLessons,
  'c4-bgs': c4BgsLessons,
  'c4-religion': c4ReligionLessons,
  ...Object.fromEntries(generatedBooks.map((g) => [g.book.id, g.lessons])),
}
/** Interactive content per book (the voice script reads this to know what is spoken). */
export const lessonContent = content

export const bookById = (id: string): Book | undefined => books.find((b) => b.id === id)
export const booksForClass = (classNo: ClassNo) => books.filter((b) => b.classNo === classNo)

const lessonCache = new Map<BookId, Lesson[]>()

/** Adds the book's teacher note to a lesson that has none written in its lesson file. */
const withNotes = (c: LessonContent | undefined, notes: LessonContent['teacherNotes']): LessonContent | undefined => (c && notes && !c.teacherNotes ? { ...c, teacherNotes: notes } : c)

/** All lessons of a book, with page ranges and interactive content resolved. */
export function lessonsOf(book: Book): Lesson[] {
  const cached = lessonCache.get(book.id)
  if (cached) return cached
  const list = book.toc.map((entry, i): Lesson => {
    const next = book.toc[i + 1]
    const end = next ? Math.max(entry.start, next.start - 1) : book.lastPage
    const pages: number[] = []
    for (let p = entry.start; p <= end; p++) pages.push(p)
    return {
      id: `${book.id}:${entry.no}`,
      book,
      no: entry.no,
      title: entry.title,
      unit: entry.unit ? book.units?.[entry.unit - 1] : undefined,
      unitLesson: entry.unitLesson,
      pages,
      content: isGeneratedBook(book.id) ? content[book.id]?.[entry.no] : withNotes(content[book.id]?.[entry.no], teacherNotes[book.id]?.[entry.no]),
    }
  })
  lessonCache.set(book.id, list)
  return list
}

export function lessonById(id: string): Lesson | undefined {
  const [bookId, no] = splitLessonId(id)
  const book = bookById(bookId)
  return book ? lessonsOf(book).find((l) => l.no === no) : undefined
}

export function splitLessonId(id: string): [string, number] {
  const i = id.lastIndexOf(':')
  return [id.slice(0, i), Number(id.slice(i + 1))]
}

/** Lesson id from a quiz item id ("c1-bangla:19:pic-kol" -> "c1-bangla:19"). */
export const lessonIdOfItem = (itemId: string) => itemId.split(':').slice(0, 2).join(':')

/** URL of a page image. `printedPage` is the number printed in the book. */
export function pageUrl(book: Book, printedPage: number) {
  const pdfPage = printedPage + book.pdfPageOffset
  return `${import.meta.env.BASE_URL}books/${book.id}/p${String(pdfPage).padStart(3, '0')}.webp`
}

/** The book cover (first PDF page). */
export const coverUrl = (book: Book) => `${import.meta.env.BASE_URL}books/${book.id}/p001.webp`

let itemIndex: Map<string, QuizItem> | null = null
/** Every quiz item in every book and every Pre-School quiz, by id (used by daily review). */
export function quizItemById(id: string): QuizItem | undefined {
  if (!itemIndex) {
    itemIndex = new Map()
    for (const book of books) for (const l of lessonsOf(book)) for (const q of l.content?.quiz ?? []) itemIndex.set(q.id, q)
    for (const qs of Object.values(preschoolQuizzes)) for (const q of qs) itemIndex.set(q.id, q)
  }
  return itemIndex.get(id)
}
