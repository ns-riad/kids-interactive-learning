import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bnWords } from '../wordbank/bn'
import { activities } from '../activities'
import { banglaConsonants, banglaVowels } from '../bangla-alphabet'
import { englishLetters } from '../english-alphabet'
import { bnQuizWords, enQuizWords, preschoolQuizzes } from '../preschool-quiz'
import { books, lessonContent, lessonsOf, quizItemById } from './index'
import { checkMathStep, isMathStep } from './mathSteps'
import type { Book, Choice, Pic } from './types'

const publicDir = join(__dirname, '../../../public')
const pageFile = (book: Book, printed: number) => join(publicDir, 'books', book.id, `p${String(printed + book.pdfPageOffset).padStart(3, '0')}.webp`)
const pics: { book: Book; pic: Pic }[] = []

describe('books', () => {
  for (const book of books) {
    it(`${book.id}: lessons are in page order and every page image exists`, () => {
      const lessons = lessonsOf(book)
      expect(lessons.length).toBe(book.toc.length)
      for (const l of lessons) {
        expect(l.pages.length, `${l.id} has pages`).toBeGreaterThan(0)
        for (const p of l.pages) expect(existsSync(pageFile(book, p)), `${l.id} page ${p}`).toBe(true)
      }
      for (let i = 1; i < book.toc.length; i++) expect(book.toc[i].start).toBeGreaterThanOrEqual(book.toc[i - 1].start)
      expect(book.lastPage + book.pdfPageOffset).toBeLessThanOrEqual(book.pdfPages)
    })
  }
})

describe('quiz items', () => {
  const all = books.flatMap((b) => lessonsOf(b).flatMap((l) => (l.content?.quiz ?? []).map((q) => ({ l, q }))))

  it('have unique ids that start with their lesson id', () => {
    const ids = all.map(({ q }) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const { l, q } of all) expect(q.id.startsWith(`${l.id}:`), q.id).toBe(true)
  })

  it('have a valid answer and distinct choices', () => {
    for (const { l, q } of all) {
      expect(q.choices.length, q.id).toBeGreaterThanOrEqual(2)
      expect(q.answer, q.id).toBeLessThan(q.choices.length)
      const keys = q.choices.map((c) => JSON.stringify(c))
      expect(new Set(keys).size, `${q.id} has duplicate choices`).toBe(keys.length)
      for (const c of [...q.choices, q.show]) if (c?.pic) pics.push({ book: l.book, pic: c.pic })
    }
  })

  it('every lesson of every book with interactive content has a quiz of at least 5 questions', () => {
    const short = books
      .filter((b) => Boolean(lessonContent[b.id]))
      .flatMap((b) => lessonsOf(b).filter((l) => (l.content?.quiz?.length ?? 0) < 5).map((l) => `${l.id} ${l.title.en} (${l.content?.quiz?.length ?? 0})`))
    expect(short).toEqual([])
  })

  it('the right answer is never also offered as a wrong choice', () => {
    for (const { q } of all) {
      const right = JSON.stringify(q.choices[q.answer])
      expect(q.choices.filter((c) => JSON.stringify(c) === right).length, q.id).toBe(1)
    }
  })
})

describe('word bank', () => {
  it('has unique ids, and every book crop is inside its page', () => {
    const ids = bnWords.map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
    const c1 = books.find((b) => b.id === 'c1-bangla')!
    for (const { book, pic: p } of [...bnWords.map((w) => ({ book: c1, pic: w.pic })), ...pics]) {
      if (!('crop' in p)) continue
      const { page, x, y, w, h } = p.crop
      expect(existsSync(pageFile(book, page)), `${book.id} page ${page}`).toBe(true)
      expect(x + w).toBeLessThanOrEqual(100)
      expect(y + h).toBeLessThanOrEqual(100)
    }
  })
})

describe('Pre-School quizzes', () => {
  const all = Object.entries(preschoolQuizzes)
  const same = (a: Choice, b: Choice) => a.text === b.text && JSON.stringify(a.pic) === JSON.stringify(b.pic)

  it('belong to a quiz activity, with many practice questions each', () => {
    for (const [id, items] of all) {
      expect(activities.find((a) => a.id === id)?.quiz, id).toBe(true)
      expect(items.length, id).toBeGreaterThanOrEqual(20)
    }
    expect(activities.filter((a) => a.quiz).map((a) => a.id).sort()).toEqual(Object.keys(preschoolQuizzes).sort())
  })

  it('have unique ids under pre:<quiz>, and one right answer among distinct choices', () => {
    const ids = new Set<string>()
    for (const [id, items] of all) {
      for (const q of items) {
        expect(q.id.startsWith(`pre:${id}:`), q.id).toBe(true)
        expect(ids.has(q.id), q.id).toBe(false)
        ids.add(q.id)
        expect(q.choices.length, q.id).toBeGreaterThanOrEqual(2)
        const right = q.choices[q.answer]
        expect(q.choices.filter((c) => same(c, right)), q.id).toHaveLength(1)
      }
    }
  })

  it('use other picture words than the letter cards', () => {
    const cardWords = new Set([...banglaVowels, ...banglaConsonants, ...englishLetters].map((l) => l.word))
    const quizWords = [...Object.values(bnQuizWords), ...Object.values(enQuizWords)].flat()
    expect(quizWords.filter((w) => cardWords.has(w.word)).map((w) => w.word)).toEqual([])
  })

  it('are found by the daily review', () => {
    for (const [, items] of all) for (const q of items) expect(quizItemById(q.id)).toBe(q)
  })
})

describe('math lessons', () => {
  const math = books.filter((b) => b.subject === 'math' && Boolean(lessonContent[b.id])).flatMap((b) => lessonsOf(b))

  it('every math lesson has 1 to 3 interactive math steps and a teacher note', () => {
    for (const l of math) {
      const n = (l.content?.steps ?? []).filter(isMathStep).length
      expect(n, `${l.id} math steps`).toBeGreaterThanOrEqual(1)
      expect(n, `${l.id} math steps`).toBeLessThanOrEqual(3)
      expect(l.content?.teacherNotes?.bn, `${l.id} teacher note`).toBeTruthy()
      expect(l.content?.teacherNotes?.en, `${l.id} teacher note`).toBeTruthy()
    }
  })

  it('math step data is valid', () => {
    const problems = math.flatMap((l) => (l.content?.steps ?? []).filter(isMathStep).flatMap((s) => checkMathStep(s).map((p) => `${l.id} ${p}`)))
    expect(problems).toEqual([])
  })
})


describe('Class 3 Bangla source edition', () => {
  const book = books.find((b) => b.id === 'c3-bangla')!
  it('maps the printed pages after nine front-matter pages and retains the glossary', () => {
    expect(book.classNo).toBe(3)
    expect(book.pdfPageOffset).toBe(9)
    expect(book.pdfPages).toBe(110)
    const lessons = lessonsOf(book)
    expect(lessons).toHaveLength(29)
    expect(lessons[0].pages).toEqual([1, 2])
    expect(lessons[14].title.bn).toBe('হার-জিতের গল্প')
    expect(lessons[14].pages).toEqual([49, 50, 51, 52, 53, 54])
    expect(lessons[28].pages).toEqual([97, 98, 99, 100])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1))
  })
  it('keeps writing activities within their lesson pages and questions available for review', () => {
    for (const lesson of lessonsOf(book)) {
      for (const step of lesson.content!.steps) {
        if (step.kind === 'draw') for (const page of step.pages) expect(lesson.pages).toContain(page)
      }
      for (const question of lesson.content!.quiz!) expect(quizItemById(question.id)).toBe(question)
    }
  })
})

describe('Class 3 English source edition', () => {
  const book = books.find((b) => b.id === 'c3-english')!
  it('retains all eight units and the last activity page after the six-page front matter', () => {
    const lessons = lessonsOf(book)
    expect(book.pdfPageOffset).toBe(6)
    expect(book.pdfPages).toBe(130)
    expect(book.units).toHaveLength(8)
    expect(lessons).toHaveLength(41)
    expect(lessons[9].unit?.no).toBe(2)
    expect(lessons[9].unitLesson).toBe(1)
    expect(lessons[9].pages).toEqual([21, 22])
    expect(lessons[40].unit?.no).toBe(8)
    expect(lessons[40].unitLesson).toBe(2)
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 123 }, (_, i) => i + 1))
  })
  it('speaks English and retains difficult number spellings through one hundred', () => {
    for (const l of lessonsOf(book)) {
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('en')
        expect(quizItemById(q.id)).toBe(q)
      }
      for (const step of l.content!.steps) {
        if (step.kind === 'read') expect(step.lang, l.id).toBe('en')
        if (step.kind === 'draw') for (const page of step.pages) expect(l.pages).toContain(page)
      }
    }
    for (const [id, word] of [['11:word-40', 'forty'], ['15:word-51', 'fifty-one'], ['21:word-90', 'ninety'], ['26:word-100', 'one hundred']]) {
      const q = quizItemById(`c3-english:${id}`)!
      expect(q.choices[q.answer].text).toBe(word)
    }
  })
})

describe('Class 3 Math source edition', () => {
  const book = books.find((b) => b.id === 'c3-math')!
  it('maps all 13 chapters across 155 teaching pages after six front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(3)
    expect(book.subject).toBe('math')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(6)
    expect(book.pdfPages).toBe(162)
    expect(book.lastPage).toBe(155)
    expect(lessons).toHaveLength(13)
    expect(lessons[0].title.bn).toBe('সংখ্যা')
    expect(lessons[0].pages).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    expect(lessons[8].title.bn).toBe('ভগ্নাংশ')
    expect(lessons[12].title.bn).toBe('উপাত্ত সংগ্রহ ও বিন্যস্তকরণ')
    expect(lessons[12].pages).toEqual([149, 150, 151, 152, 153, 154, 155])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 155 }, (_, i) => i + 1))
  })
  it('speaks Bangla, avoids long dashes in notes and registers every question for review', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 3 Science source edition', () => {
  const book = books.find((b) => b.id === 'c3-science')!
  it('maps all 11 chapters and glossary across 147 teaching pages after six front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(3)
    expect(book.subject).toBe('science')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(6)
    expect(book.pdfPages).toBe(154)
    expect(book.lastPage).toBe(147)
    expect(lessons).toHaveLength(11)
    expect(lessons[0].title.bn).toBe('উদ্ভিদ পরিচিতি')
    expect(lessons[0].pages).toEqual(Array.from({ length: 10 }, (_, i) => i + 1))
    expect(lessons[10].title.bn).toBe('তথ্য ও যোগাযোগ')
    expect(lessons[10].pages).toEqual(Array.from({ length: 15 }, (_, i) => i + 133))
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 147 }, (_, i) => i + 1))
  })
  it('keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 3 BGS source edition', () => {
  const book = books.find((b) => b.id === 'c3-bgs')!
  it('maps all 12 chapters and glossary across 112 teaching pages after five front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(3)
    expect(book.subject).toBe('bgs')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(5)
    expect(book.pdfPages).toBe(118)
    expect(book.lastPage).toBe(112)
    expect(lessons).toHaveLength(12)
    expect(lessons[0].title.bn).toBe('আমাদের পরিবেশ')
    expect(lessons[0].pages).toEqual(Array.from({ length: 11 }, (_, i) => i + 1))
    expect(lessons[11].title.bn).toBe('জরুরি পরিস্থিতি মোকাবিলা')
    expect(lessons[11].pages).toEqual([105, 106, 107, 108, 109, 110, 111, 112])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 112 }, (_, i) => i + 1))
  })
  it('keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 3 Religion source edition', () => {
  const book = books.find((b) => b.id === 'c3-religion')!
  it('maps all 5 chapters across 68 teaching pages after five front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(3)
    expect(book.subject).toBe('religion')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(5)
    expect(book.pdfPages).toBe(74)
    expect(book.lastPage).toBe(68)
    expect(lessons).toHaveLength(5)
    expect(lessons[0].title.bn).toBe('স্রষ্টা ও সৃষ্টি')
    expect(lessons[0].pages).toEqual(Array.from({ length: 29 }, (_, i) => i + 1))
    expect(lessons[4].title.bn).toBe('জীবজগৎ ও প্রকৃতির প্রতি ভালোবাসা')
    expect(lessons[4].pages).toEqual([60, 61, 62, 63, 64, 65, 66, 67, 68])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 68 }, (_, i) => i + 1))
  })
  it('keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 Bangla source edition', () => {
  const book = books.find((b) => b.id === 'c4-bangla')!
  it('maps all 23 lessons across 124 pages after nine front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('bangla')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(9)
    expect(book.pdfPages).toBe(134)
    expect(book.lastPage).toBe(124)
    expect(lessons).toHaveLength(23)
    expect(lessons[0].title.bn).toBe('রূপময় বাংলাদেশ')
    expect(lessons[0].pages).toEqual([1, 2, 3, 4, 5, 6])
    expect(lessons[22].title.bn).toBe('পাঠাগারের সদস্য হই')
    expect(lessons[22].pages).toEqual([120, 121, 122, 123, 124])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 124 }, (_, i) => i + 1))
  })
  it('keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 English source edition', () => {
  const book = books.find((b) => b.id === 'c4-english')!
  it('maps all 18 units across 91 teaching pages after six front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('english')
    expect(book.lang).toBe('en')
    expect(book.pdfPageOffset).toBe(6)
    expect(book.pdfPages).toBe(98)
    expect(book.lastPage).toBe(91)
    expect(lessons).toHaveLength(18)
    expect(lessons[0].title.en).toBe('Introducing One Another')
    expect(lessons[0].pages).toEqual([1, 2, 3])
    expect(lessons[17].title.en).toBe('Caring for Others')
    expect(lessons[17].pages).toEqual([82, 83, 84, 85, 86, 87, 88, 89, 90, 91])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 91 }, (_, i) => i + 1))
  })
  it('speaks English, keeps draw pages inside their lesson, avoids long dashes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'read') expect(step.lang, l.id).toBe('en')
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('en')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 Math source edition', () => {
  const book = books.find((b) => b.id === 'c4-math')!
  it('maps all 11 chapters across 174 teaching pages after seven front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('math')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(7)
    expect(book.pdfPages).toBe(182)
    expect(book.lastPage).toBe(174)
    expect(lessons).toHaveLength(11)
    expect(lessons[0].title.bn).toBe('সংখ্যা ও স্থানীয় মান')
    expect(lessons[0].pages).toEqual(Array.from({ length: 22 }, (_, i) => i + 1))
    expect(lessons[10].title.bn).toBe('উপাত্ত সংগ্রহ ও বিন্যস্তকরণ')
    expect(lessons[10].pages).toEqual([169, 170, 171, 172, 173, 174])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 174 }, (_, i) => i + 1))
  })
  it('speaks Bangla, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 Science source edition', () => {
  const book = books.find((b) => b.id === 'c4-science')!
  it('maps all 11 chapters and glossary across 151 pages after six front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('science')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(6)
    expect(book.pdfPages).toBe(158)
    expect(book.lastPage).toBe(151)
    expect(lessons).toHaveLength(11)
    expect(lessons[0].title.bn).toBe('জীবের বৃদ্ধি ও প্রজনন')
    expect(lessons[0].pages).toEqual(Array.from({ length: 11 }, (_, i) => i + 1))
    expect(lessons[10].title.bn).toBe('সমস্যা সমাধানে তথ্য ও যোগাযোগ প্রযুক্তি')
    expect(lessons[10].pages).toEqual(Array.from({ length: 13 }, (_, i) => i + 139))
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 151 }, (_, i) => i + 1))
  })
  it('speaks Bangla, keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 BGS source edition', () => {
  const book = books.find((b) => b.id === 'c4-bgs')!
  it('maps all 14 chapters and glossary across 116 pages after five front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('bgs')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(5)
    expect(book.pdfPages).toBe(122)
    expect(book.lastPage).toBe(116)
    expect(lessons).toHaveLength(14)
    expect(lessons[0].title.bn).toBe('প্রাকৃতিক ও সামাজিক পরিবেশ')
    expect(lessons[0].pages).toEqual(Array.from({ length: 8 }, (_, i) => i + 1))
    expect(lessons[13].title.bn).toBe('জরুরি পরিস্থিতি মোকাবিলা')
    expect(lessons[13].pages).toEqual(Array.from({ length: 9 }, (_, i) => i + 108))
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 116 }, (_, i) => i + 1))
  })
  it('speaks Bangla, keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})

describe('Class 4 Religion source edition', () => {
  const book = books.find((b) => b.id === 'c4-religion')!
  it('maps all 5 chapters across 76 teaching pages after five front-matter pages', () => {
    const lessons = lessonsOf(book)
    expect(book.classNo).toBe(4)
    expect(book.subject).toBe('religion')
    expect(book.lang).toBe('bn')
    expect(book.pdfPageOffset).toBe(5)
    expect(book.pdfPages).toBe(82)
    expect(book.lastPage).toBe(76)
    expect(lessons).toHaveLength(5)
    expect(lessons[0].title.bn).toBe('আকাইদ ও ইবাদত')
    expect(lessons[0].pages).toEqual(Array.from({ length: 27 }, (_, i) => i + 1))
    expect(lessons[4].title.bn).toBe('জীবজগৎ ও প্রকৃতির প্রতি ভালোবাসা')
    expect(lessons[4].pages).toEqual([69, 70, 71, 72, 73, 74, 75, 76])
    expect(lessons.flatMap((l) => l.pages)).toEqual(Array.from({ length: 76 }, (_, i) => i + 1))
  })
  it('speaks Bangla, keeps draw pages inside their lesson, avoids long dashes in notes and registers every question', () => {
    const longDash = String.fromCharCode(0x2014)
    for (const l of lessonsOf(book)) {
      const notes = l.content!.teacherNotes!
      expect(notes.bn.includes(longDash), l.id).toBe(false)
      expect(notes.en.includes(longDash), l.id).toBe(false)
      for (const step of l.content!.steps) {
        if (step.kind === 'draw') for (const p of step.pages) expect(l.pages).toContain(p)
      }
      for (const q of l.content!.quiz!) {
        expect(q.say?.lang, q.id).toBe('bn')
        expect(quizItemById(q.id)).toBe(q)
      }
    }
  })
})
