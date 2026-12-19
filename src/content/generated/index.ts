/**
 * Books made from a PDF by `npm run book:build` (scripts/book-build.mjs): one folder per book with book.json
 * and lessons.json (report.json is for the admin review and is not loaded). Folders are found automatically,
 * so adding a book changes no shared file. Node scripts get the same list through scripts/ts-resolve.mjs.
 */
import type { Book, LessonContent } from '../curriculum/types'

export type GeneratedBook = { book: Book; lessons: Record<number, LessonContent> }

const bookFiles = import.meta.glob<Book>('./*/book.json', { eager: true, import: 'default' })
const lessonFiles = import.meta.glob<Record<number, LessonContent>>('./*/lessons.json', { eager: true, import: 'default' })

export const generatedBooks: GeneratedBook[] = Object.keys(bookFiles)
  .sort()
  .flatMap((path) => {
    const lessons = lessonFiles[path.replace(/book\.json$/, 'lessons.json')]
    return lessons ? [{ book: bookFiles[path], lessons }] : []
  })
