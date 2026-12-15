import type { Bi, Lang } from '../../lib/types'

export type BookId = 'c1-bangla' | 'c1-english' | 'c1-math' | 'c2-bangla' | 'c2-english' | 'c2-math'
export type Subject = 'bangla' | 'english' | 'math'
/** 0 = Pre-School (the early games before Class 1). */
export type ClassNo = 0 | 1 | 2

/** One line of a book's table of contents. `start` is the printed page number. */
export type TocEntry = { no: number; title: Bi; start: number; unit?: number; unitLesson?: number }
export type Unit = { no: number; title: Bi }

export type Book = {
  id: BookId
  classNo: ClassNo
  subject: Subject
  title: Bi
  /** Language the book teaches in (used for voice). */
  lang: Lang
  /** PDF page = printed page + this offset (covers and front matter come first). */
  pdfPageOffset: number
  /** Number of pages in the PDF (and so in public/books/<id>/). */
  pdfPages: number
  /** Last printed page of the last lesson. */
  lastPage: number
  units?: Unit[]
  toc: TocEntry[]
}

/** A part of a book page, in percent of the page (0 to 100): used to show the book's own pictures. */
export type Crop = { page: number; x: number; y: number; w: number; h: number }

/** A picture: an emoji, or a crop of a book page. */
export type Pic = { emoji: string } | { crop: Crop }

/** Something spoken: a recorded clip (public/audio/<lang>/<clip>.mp3) if there is one, else text-to-speech. */
export type Say = { text: string; lang: Lang; clip?: string }

/** A choice in a question: text, a picture, or both. */
export type Choice = { text?: string; pic?: Pic }

/**
 * One question. `id` must never change once published: spaced repetition remembers
 * each child's history by it. Build ids as "<bookId>:<lessonNo>:<short-name>".
 */
export type QuizItem = {
  id: string
  /** The question, shown above the choices. */
  prompt: Bi
  /** Spoken when the question appears and when Listen is pressed. */
  say?: Say
  /** What the question is about (a picture, a word, a letter). */
  show?: Choice
  choices: Choice[]
  /** Index of the right choice. */
  answer: number
}

/** An interactive step of a lesson. The book-page step always comes first and is added automatically. */
export type Step =
  /** Letters with a word each, tap to hear. */
  | { kind: 'letters'; title?: Bi; letters: { letter: string; word: string; pic?: Pic; sentence?: string }[] }
  /** Word cards with pictures, tap to hear. */
  | { kind: 'words'; title?: Bi; words: string[] /* word bank ids */ }
  /** Lines to hear and read, highlighted one by one. */
  | { kind: 'read'; title?: Bi; lines: string[]; lang?: Lang }
  /** Trace letters or numbers with a finger. */
  | { kind: 'trace'; title?: Bi; glyphs: string[] }
  /** Draw and colour on book pages (printed page numbers). */
  | { kind: 'draw'; title?: Bi; pages: number[] }

/** An optional harder challenge linked to a lesson. */
export type ExploreItem = { title: Bi; body: Bi; to?: string }

/** The interactive layer of a lesson (book pages are shown even without it). */
export type LessonContent = {
  steps: Step[]
  quiz?: QuizItem[]
  explore?: ExploreItem[]
  /** Tips for the grown-up teaching this lesson. */
  teacherNotes?: Bi
}

/** A lesson with everything resolved, ready to show. */
export type Lesson = {
  id: string // "<bookId>:<no>"
  book: Book
  no: number
  title: Bi
  unit?: Unit
  unitLesson?: number
  /** Printed page numbers. */
  pages: number[]
  content?: LessonContent
}
