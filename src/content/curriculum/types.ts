import type { Bi, Lang } from '../../lib/types'

/** Hand-written books by name; books made by `npm run book:build` use the same `c<class>-<subject>` pattern. */
export type HandBookId =
  | 'c1-bangla'
  | 'c1-english'
  | 'c1-math'
  | 'c2-bangla'
  | 'c2-english'
  | 'c2-math'
  | 'c3-bangla'
  | 'c3-english'
  | 'c3-math'
  | 'c3-science'
  | 'c3-bgs'
  | 'c3-religion'
  | 'c4-bangla'
  | 'c4-english'
  | 'c4-math'
  | 'c4-science'
  | 'c4-bgs'
  | 'c4-religion'

export type Subject = 'bangla' | 'english' | 'math' | 'science' | 'bgs' | 'religion'
/** 0 = Pre-School (the early games before Class 1). */
export type ClassNo = 0 | 1 | 2 | 3 | 4 | 5
export type BookId = HandBookId | `c${Exclude<ClassNo, 0>}-${Subject}`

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
  /** Books made by `npm run book:build` (src/content/generated/<id>/): edition year and where the content came from. */
  edition?: number
  source?: 'generated'
  /** Shelf cover path under public/, e.g. "covers/c5-bangla.webp". */
  cover?: string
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
  | MathStep

/** Shapes as the math books name them: round, three-cornered, four-cornered. */
export type ShapeKind = 'round' | 'three' | 'four'
/** One thing in a pattern row: a picture or word, a number (shown in the screen's digits) or text in both languages. */
export type PatItem = string | number | Bi
/** A measuring round: lay units along a thing, weigh two things, or pour cups into a jug. */
export type MeasureRound =
  { type: 'length'; emoji: string; units: number; unit: Bi } | { type: 'weigh'; left: string; right: string; heavier: 'left' | 'right' } | { type: 'pour'; jug: string; cups: number }

/**
 * Interactive math steps (src/components/lesson/math). Each has a few rounds; numbers are
 * shown in Bangla or English digits with the screen language.
 */
export type MathStep =
  /** Tap each object to count it, then pick how many. */
  | { kind: 'count'; title?: Bi; rounds: { emoji: string; n: number }[] }
  /** Tap the picture that answers the question (more, fewer, bigger, taller, heavier...). `size` scales an emoji (1 = normal). */
  | { kind: 'compare'; title?: Bi; rounds: { ask: Bi; items: { emoji: string; n?: number; size?: number }[]; answer: number }[] }
  /** Pick >, < or = between two numbers, shown with objects or tens-and-ones blocks. */
  | { kind: 'sign'; title?: Bi; rounds: { a: number; b: number; emoji?: string; blocks?: boolean }[] }
  /** Hop along a number line: tap the next number `move` times (negative moves go back). */
  | { kind: 'numberLine'; title?: Bi; rounds: { start: number; move: number; min: number; max: number }[] }
  /** Put two groups together or take some away (objects up to 20, blocks above), then pick the answer. */
  | { kind: 'addTake'; title?: Bi; rounds: { a: number; b: number; op: '+' | '-'; emoji?: string; story?: Bi }[] }
  /** A number bond: a whole and its two parts, one of them hidden. */
  | { kind: 'bond'; title?: Bi; rounds: { whole: number; parts: [number, number]; hide: 'whole' | 'left' | 'right' }[] }
  /** Build a number with hundreds, tens and ones, or bundle loose sticks in tens. */
  | { kind: 'placeValue'; title?: Bi; rounds: { n: number; mode: 'build' | 'bundle' }[] }
  /** Find every shape of one kind among shapes and things. */
  | { kind: 'shapes'; title?: Bi; rounds: { target: ShapeKind; items: (ShapeKind | { emoji: string; shape: ShapeKind })[] }[] }
  /** Fill the empty places of a row (picture patterns, number chains, days). */
  | { kind: 'pattern'; title?: Bi; rounds: { items: PatItem[]; hide: number[]; choices: PatItem[] }[] }
  /** Pay an amount with taka coins and notes. */
  | { kind: 'money'; title?: Bi; rounds: { target: number; use: number[] }[] }
  /** Read the clock, or set the hour hand. */
  | { kind: 'clock'; title?: Bi; rounds: { h: number; m?: 0 | 30; mode: 'read' | 'set' }[] }
  /** Measure length with units, weigh on a balance, or pour cups. */
  | { kind: 'measure'; title?: Bi; rounds: MeasureRound[] }
  /** Put the same number of things on each plate (multiplying as adding again and again). */
  | { kind: 'groups'; title?: Bi; rounds: { groups: number; each: number; emoji: string }[] }
  /** Pair things up two by two to find even and odd numbers. */
  | { kind: 'pairs'; title?: Bi; rounds: { n: number; emoji: string }[] }
  /** Find who stands first, second, third... from the left or the right. */
  | { kind: 'ordinal'; title?: Bi; line: string[]; rounds: { pos: number; from: 'left' | 'right' }[] }
  /** Sort things into rows with tally marks, then find the most (or fewest). */
  | { kind: 'tally'; title?: Bi; items: string[]; ask?: 'most' | 'fewest' }
export type MathStepKind = MathStep['kind']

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
