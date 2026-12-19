import { describe, expect, it } from 'vitest'
import { makeCorrector } from './bnSpell.mjs'
import { definitionsOf, distractors, generateBook, mathQuestions, mathSteps, sentencesOf, wholeWord } from './bookGenerate.mjs'
import { checkMathStep } from '../../src/content/curriculum/mathSteps.ts'
import { betterTitle, bookDigits, cleanTitle, chaptersFromRows, detectOffset, locateChapters, numberTokens, parseContentsRow, splitColumns, titleMatch } from './bookStructure.mjs'
import { diffEditions, validateGenerated } from './bookValidate.mjs'

const line = (text, y, h = 20, conf = 95) => ({ text, y, x: 0, w: 500, h, wordHeight: h, conf, words: [] })

describe('page numbers and offset', () => {
  it('reads Bangla digits and the Latin look-alikes OCR makes in Bangla books', () => {
    expect(numberTokens('শিক্ষাবর্ষ ১২৩')).toEqual([123])
    expect(bookDigits('পানি bo -', 'bn')).toBe('পানি 80 -')
    expect(bookDigits('গুণ 81', 'bn')).toBe('গুণ 41')
    expect(bookDigits('Unit 8 page 81', 'en')).toBe('Unit 8 page 81')
  })

  it('votes for the offset even when many pages are unreadable', () => {
    const pages = Array.from({ length: 40 }, (_, i) => ({ footer: i >= 6 && i % 3 !== 0 ? String(i + 1 - 6) : 'ছবি', header: '' }))
    const r = detectOffset(pages, 'bn')
    expect(r.offset).toBe(6)
    expect(r.agreeing.length).toBeGreaterThan(15)
  })
})

describe('contents', () => {
  it('splits a row into title and page range', () => {
    expect(parseContentsRow('অধ্যায়-৩: দুর্ঘটনা ও প্রাথমিক চিকিৎসা ২৬ - ৩৬', 'bn')).toEqual({ title: 'দুর্ঘটনা ও প্রাথমিক চিকিৎসা', start: 26, end: 36 })
    expect(parseContentsRow('Unit 4: Enjoying Annual Sports 9', 'en')).toMatchObject({ title: 'Enjoying Annual Sports', start: 9 })
  })

  it('folds the glossary into the last chapter, skips headers and exercises, and starts an unnumbered first row on page 1', () => {
    const rows = [
      { cy: 10, h: 20, title: 'অধ্যায়ের নাম পৃষ্ঠা', start: null },
      { cy: 40, h: 20, title: 'সংখ্যা ও স্থানীয় মান', start: null },
      { cy: 70, h: 20, title: 'যোগ ও বিয়োগ', start: 23 },
      { cy: 100, h: 20, title: 'অনুশীলনী - ১', start: 30 },
      { cy: 130, h: 20, title: 'গুণ', start: 41 },
      { cy: 160, h: 20, title: 'শব্দকোষ', start: 50, end: 52 },
      { cy: 190, h: 20, title: 'চরিত্র ও প্রতীক', start: 9 },
    ]
    const r = chaptersFromRows(rows)
    expect(r.entries.map((e) => [e.start, e.title])).toEqual([
      [1, 'সংখ্যা ও স্থানীয় মান'],
      [23, 'যোগ ও বিয়োগ'],
      [41, 'গুণ'],
    ])
    expect(r.lastPage).toBe(52)
  })

  it('uses the chapters of a two-level list (chapter ranges that hold their lessons)', () => {
    const rows = [
      [1, 27, 'আকাইদ ও ইবাদত'],
      [1, 6, 'মহান আল্লাহর সুন্দরতম নামসমূহ'],
      [8, 10, 'ইবাদত'],
      [25, 27, 'অনুশীলনী - ১'],
      [28, 46, 'নবি রাসুলের জীবনচরিত'],
      [28, 32, 'হজরত ইবরাহিম (আ.)'],
      [33, 37, 'হজরত মুসা (আ.)'],
      [61, 68, 'ধর্মীয় সম্প্রীতি'],
      [61, 62, 'সম্প্রীতির গুরুত্ব'],
      [67, 68, 'জীবজগৎ ও a ভালোবাসা'],
      [69, 71, 'মানব কল্যাণে সৃষ্টিজগৎ'],
      [72, 74, 'সৃষ্টির প্রতি ভালোবাসা'],
    ].map(([start, end, title], i) => ({ cy: i * 30, h: 20, start, end, title }))
    expect(chaptersFromRows(rows).entries.map((e) => e.start)).toEqual([1, 28, 61, 69])
  })

  it('marks a page number that breaks the order, and locateChapters finds the page from its heading', () => {
    const rows = [
      [1, 'প্রাকৃতিক ও সামাজিক পরিবেশ'],
      [9, 'ধর্মীয় সম্প্রীতি'],
      [3, 'আমাদের দেশ'],
      [20, 'শ্রম ও পেশা'],
    ].map(([start, title], i) => ({ cy: i * 30, h: 20, start, title }))
    const r = chaptersFromRows(rows)
    expect(r.entries[2]).toMatchObject({ start: null, misread: true })
    const tops = { 14: 'আমাদের দেশ বাংলাদেশ', 15: 'আমাদের দেশ' }
    const placed = locateChapters(r.entries, { topText: (p) => tops[p] ?? 'অন্য কিছু', lastPage: 30 })
    expect(placed.map((e) => e.start)).toEqual([1, 9, 14, 20])
  })

  it('splits a two-column contents page but not a title and page-number table', () => {
    const w = (text, x, y) => ({ text, x, y, w: 80, h: 20 })
    const twoCol = ['Introducing', 'Another', 'Great', 'Assembly', 'Sports', 'Doctor'].flatMap((t, i) => [w(t, 0, i * 40), w(`${t}x`, 600, i * 40)])
    expect(splitColumns(twoCol)).toHaveLength(2)
    const table = ['সংখ্যা', 'যোগফল', 'গুণফল', 'ভাগফল', 'ভগ্নাংশ', 'দশমিক'].flatMap((t, i) => [w(t, 0, i * 40), w(String(i * 10 + 1), 600, i * 40)])
    expect(splitColumns(table)).toHaveLength(1)
  })

  it('prefers a tidier title from the chapter page and trims OCR scraps', () => {
    expect(betterTitle('Introducing Another One', ['1 | Introducing One Another', 'Hello'])).toBe('Introducing One Another')
    expect(betterTitle('Have a Great Day', ['Have a Great Day ve'])).toBe('Have a Great Day')
    expect(titleMatch('The Little Doctor', 'U | The Little Doctor a')).toBe(1)
  })

  it('cleans English contents titles: unit labels, number-column scraps, dropped words', () => {
    expect(cleanTitle('Unit 7 The Sundarbans', 'en')).toBe('The Sundarbans')
    expect(cleanTitle('Unit = At the Library', 'en')).toBe('At the Library')
    expect(cleanTitle('Unit S A Field Trip to Remember', 'en')).toBe('A Field Trip to Remember')
    expect(cleanTitle('Unit WN Our School Garden', 'en')).toBe('Our School Garden')
    expect(betterTitle('Quality Time Together', ['Time Together'])).toBe('Quality Time Together')
    expect(betterTitle('At the Library', ['L At the Library'])).toBe('At the Library')
    expect(betterTitle('A Field Trip to Remember', ['W W A Field Trip to Remember'])).toBe('A Field Trip to Remember')
  })
})

describe('Bangla spelling correction', () => {
  it('fixes known OCR swaps only towards words in the lexicon', () => {
    const fix = makeCorrector(new Set(['শক্তি', 'অঙ্কুরোদ্‌গম', 'স্থিতিশক্তি', 'চাঁদ']))
    expect(fix('শত্তির উৎস')).toBe('শক্তির উৎস')
    expect(fix('অঞ্চুরোদৃগম হয়')).toBe('অঙ্কুরোদ্‌গম হয়')
    expect(fix('স্বিতিশত্তি')).toBe('স্থিতিশক্তি')
    expect(fix('চীদ')).toBe('চাঁদ')
    expect(fix('উত্তর')).toBe('উত্তর')
  })
})

describe('content generation', () => {
  it('gives Class 1 Maths counting and comparing questions with small numbers', () => {
    const qs = mathQuestions('c1-math:2', ['count', 'compare'], 1, 'bn', 'seed', 6)
    expect(qs.length).toBe(6)
    expect(qs.some((q) => q.prompt.bn.includes('পরের সংখ্যা'))).toBe(true)
    expect(qs.some((q) => q.prompt.bn === 'কোন সংখ্যাটি বড়?')).toBe(true)
    for (const q of qs) for (const c of q.choices) expect(Number(c.text.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)))).toBeLessThanOrEqual(30)
  })

  it('tops a picture-heavy Maths chapter up to at least 5 questions', () => {
    const ch = { no: 1, title: { bn: 'তুলনা করি', en: 'তুলনা করি' }, pages: [1, 2], lines: [line('ছবি দেখি।', 0)], linesByPage: {} }
    const { lessons } = generateBook({ bookId: 'c1-math', classNo: 1, subject: 'math', lang: 'bn', chapters: [ch, { ...ch, no: 2, title: { bn: 'গণনা', en: 'গণনা' } }, { ...ch, no: 3, title: { bn: 'জ্যামিতি', en: 'জ্যামিতি' } }] })
    for (const l of Object.values(lessons)) expect(l.quiz.length).toBeGreaterThanOrEqual(5)
    for (const l of Object.values(lessons)) for (const s of l.steps) expect(checkMathStep(s), JSON.stringify(s)).toEqual([])
  })

  it('keeps English fragments, page headers, instructions and abbreviation cuts out of the sentences', () => {
    const lines = [line('One is done for you. put books in the school bag and go home today.', 0), line('Their class teacher Ms. Anita makes sure that Lipi feels comfortable.', 22), line('English for Today 7 The Sundarbans in Khulna and Bagerhat districts.', 44)]
    expect(sentencesOf(lines, 'en')).toEqual(['Their class teacher Ms. Anita makes sure that Lipi feels comfortable.'])
  })

  it('never offers two choices that differ only in case', () => {
    expect(distractors(['school', 'School', 'garden', 'teacher', 'library'], 'School', 3, 'seed')).not.toContain('school')
  })

  const lines = [
    line('বীজ থেকে নতুন চারাগাছ জন্মানোর প্রক্রিয়াই হলো অঙ্কুরোদ্‌গম।', 100),
    line('এই প্রক্রিয়াকে পরাগায়ন বলে। পরাগায়নের জন্য পোকামাকড় প্রয়োজন।', 130),
    line('উদ্ভিদ জন্মানো ও বেঁচে থাকার জন্য কী কী প্রয়োজন?', 160),
    line('THY ছবি দেখে বলো।', 190),
  ]

  it('keeps clean sentences in the book script only', () => {
    const ss = sentencesOf(lines, 'bn')
    expect(ss).toContain('বীজ থেকে নতুন চারাগাছ জন্মানোর প্রক্রিয়াই হলো অঙ্কুরোদ্‌গম।')
    expect(ss.some((s) => /THY/.test(s))).toBe(false)
  })

  it('finds definitions but not pronoun subjects', () => {
    const defs = definitionsOf(['বীজ থেকে নতুন চারাগাছ জন্মানোর প্রক্রিয়াই হলো অঙ্কুরোদ্‌গম।', 'এরা হলো অপুষ্পক উদ্ভিদ যা ফুল দেয় না।'], 'bn')
    expect(defs.map((d) => d.term)).toEqual(['অঙ্কুরোদ্‌গম'])
  })

  it('blanks whole words only and picks distinct distractors deterministically', () => {
    expect(wholeWord('শক্তি').test('তাপশক্তি রান্নায় লাগে')).toBe(false)
    expect(wholeWord('শক্তি').test('তাপ শক্তি রান্নায় লাগে')).toBe(true)
    const a = distractors(['পরাগায়ন', 'জীবনচক্র', 'পরাগধানী', 'প্রজনন', 'অঙ্কুরোদ্‌গম'], 'অঙ্কুরোদ্‌গম', 3, 'seed')
    expect(a).toHaveLength(3)
    expect(a).not.toContain('অঙ্কুরোদ্‌গম')
    expect(distractors(['পরাগায়ন', 'জীবনচক্র', 'পরাগধানী', 'প্রজনন', 'অঙ্কুরোদ্‌গম'], 'অঙ্কুরোদ্‌গম', 3, 'seed')).toEqual(a)
  })

  it('makes math steps that pass the app checks', () => {
    for (const classNo of [1, 2, 3, 4, 5])
      for (const s of mathSteps(['add', 'sub', 'mul', 'place', 'time', 'money', 'measure', 'shape', 'data', 'pattern', 'count', 'compare'], classNo, `c${classNo}`)) expect(checkMathStep(s), JSON.stringify(s)).toEqual([])
  })

  it('keeps question ids stable and rejects chapters with too little source material', () => {
    const chapters = [1, 2, 3].map((no) => ({
      no,
      title: { bn: ['বীজ ও চারা', 'ফুল ও ফল', 'প্রাণী'][no - 1], en: ['Seeds', 'Flowers', 'Animals'][no - 1] },
      pages: [no * 2 - 1, no * 2],
      lines: no === 1 ? lines : [line(`অধ্যায় ${no}: গাছের ${['মূল', 'কাণ্ড', 'পাতা'][no - 1]} মাটি থেকে পানি নেয় এবং গাছকে বাড়তে সাহায্য করে।`, 100)],
      linesByPage: {},
    }))
    const args = { bookId: 'c5-science', classNo: 5, subject: 'science', lang: 'bn', chapters }
    const a = generateBook(args)
    const b = generateBook(args)
    expect(JSON.stringify(a.lessons)).toBe(JSON.stringify(b.lessons))
    const book = { id: 'c5-science', pdfPageOffset: 2, pdfPages: 10, lastPage: 6, toc: chapters.map((c) => ({ no: c.no, start: c.pages[0], title: c.title })) }
    expect(validateGenerated(book, a.lessons).errors).toEqual(['Chapter 2 (ফুল ও ফল) has only 2 questions.', 'Chapter 3 (প্রাণী) has only 2 questions.'])
    expect(diffEditions(book, a.lessons, book, b.lessons)).toMatchObject({ questionsAdded: 0, questionsRemoved: 0 })
  })
})

describe('generated book review safeguards', () => {
  const book = (changes = {}) => ({ id: 'c5-bgs', pdfPageOffset: 5, pdfPages: 166, lastPage: 160, toc: [{ no: 1, start: 1, title: { bn: 'পাঠ', en: 'Lesson' } }], ...changes })
  const content = () => ({ 1: { steps: [], teacherNotes: { bn: 'আলোচনা করুন।', en: 'Discuss together.' }, quiz: Array.from({ length: 5 }, (_, i) => ({ id: `c5-bgs:1:q${i}`, prompt: { bn: 'কোনটি?', en: 'Which one?' }, choices: [{ text: 'Yes' }, { text: 'No' }], answer: 0 })) } })

  it('rejects the truncated BGS detection instead of publishing nine pages of a 160-page book', () => {
    expect(validateGenerated(book({ pdfPageOffset: 16, lastPage: 9 }), content()).errors.some((e) => e.includes('PDF pages follow'))).toBe(true)
  })

  it('rejects a science contents list starting at chapter number 4 instead of page 1', () => {
    expect(validateGenerated(book({ toc: [{ no: 1, start: 4, title: { bn: 'বয়ঃসন্ধিকাল', en: 'Puberty' } }] }), content()).errors.some((e) => e.includes('printed page 1'))).toBe(true)
  })

  it('rejects incomplete quizzes, fractional answer indices and visually duplicated choices', () => {
    const lessons = content()
    lessons[1].quiz.pop()
    lessons[1].quiz[0].answer = 0.5
    lessons[1].quiz[1].choices = [{ text: 'Yes' }, { text: ' Yes ' }]
    const errors = validateGenerated(book(), lessons).errors
    expect(errors.some((e) => e.includes('only 4 questions'))).toBe(true)
    expect(errors.some((e) => e.includes('no valid answer'))).toBe(true)
    expect(errors.some((e) => e.includes('repeats a choice'))).toBe(true)
  })

  it('accepts the complete book with a back cover', () => {
    expect(validateGenerated(book(), content()).errors).toEqual([])
  })
})
