import { describe, expect, it } from 'vitest'
import {
  buildTocTemplate,
  escapePostScriptString,
  idToVarName,
  inferMetaFromPdfPath,
  parseBookId,
  parseTocText,
  staleTrailingPageFiles,
  summarizeExistingBookChange,
  upsertBookIdTypeSource,
  upsertBooksTsSource,
  upsertExtractPagesSource,
  upsertShelfCoversSource,
  validateBookSpec,
} from './bookImport.mjs'

describe('bookImport parsing and validation', () => {
  it('parses canonical book ids and infers defaults from PDF paths', () => {
    expect(parseBookId('c5-bangla')).toEqual({ id: 'c5-bangla', classNo: 5, subject: 'bangla' })
    expect(idToVarName('c5-bangla')).toBe('c5Bangla')
    expect(() => parseBookId('c6-bangla')).toThrow()
    expect(() => parseBookId('c5-history')).toThrow()

    expect(inferMetaFromPdfPath('books/class5/8. NCTB_Class_05_Bangla 09.10.25 copy_compressed.pdf')).toEqual({
      classNo: 5,
      subject: 'bangla',
      suggestedId: 'c5-bangla',
    })
  })

  it('escapes PostScript path strings cleanly', () => {
    expect(escapePostScriptString('books/class5/Book (2026)\\copy.pdf')).toBe('books/class5/Book \\(2026\\)\\\\copy.pdf')
  })

  it('parses flat and unit-grouped plain text TOC files', () => {
    const flat = parseTocText(`
      # comment line
      1 | প্রথম অধ্যায় | First Chapter
      12 | দ্বিতীয় অধ্যায়
    `)
    expect(flat.units).toBeUndefined()
    expect(flat.toc).toEqual([
      { no: 1, start: 1, title: { bn: 'প্রথম অধ্যায়', en: 'First Chapter' } },
      { no: 2, start: 12, title: { bn: 'দ্বিতীয় অধ্যায়', en: 'দ্বিতীয় অধ্যায়' } },
    ])

    const unitBased = parseTocText(`
      @unit ইউনিট ১ | Unit 1
      1 | পাঠ ১ | Lesson 1
      4 | পাঠ ২ | Lesson 2
      @unit ইউনিট ২ | Unit 2
      9 | পাঠ ৩ | Lesson 3
    `)
    expect(unitBased.units).toEqual([
      { no: 1, title: { bn: 'ইউনিট ১', en: 'Unit 1' } },
      { no: 2, title: { bn: 'ইউনিট ২', en: 'Unit 2' } },
    ])
    expect(unitBased.toc).toHaveLength(3)
    expect(unitBased.toc[2]).toEqual({
      no: 3,
      start: 9,
      unit: 2,
      unitLesson: 1,
      title: { bn: 'পাঠ ৩', en: 'Lesson 3' },
    })
  })

  it('validates page bounds, monotonic starts, and disallows em dashes', () => {
    const valid = validateBookSpec({
      id: 'c5-bangla',
      pdfPath: 'books/class5/bangla.pdf',
      pdfPageOffset: 8,
      pdfPages: 130,
      lastPage: 120,
      editionYear: 2026,
      toc: parseTocText('1 | পাঠ ১ | Lesson 1\n55 | পাঠ ২ | Lesson 2').toc,
    })
    expect(valid.varName).toBe('c5Bangla')
    expect(valid.title).toEqual({ bn: 'আমার বাংলা বই', en: 'My Bangla Book' })

    expect(() =>
      validateBookSpec({
        id: 'c5-bangla',
        pdfPath: 'books/class5/bangla.pdf',
        pdfPageOffset: 11,
        pdfPages: 130,
        lastPage: 120,
        toc: parseTocText('1 | পাঠ ১ | Lesson 1').toc,
      }),
    ).toThrow(/exceeds pdfPages/)

    expect(() =>
      validateBookSpec({
        id: 'c5-bangla',
        pdfPath: 'books/class5/bangla.pdf',
        pdfPageOffset: 8,
        pdfPages: 130,
        lastPage: 120,
        toc: parseTocText('20 | পাঠ ১ | Lesson 1\n10 | পাঠ ২ | Lesson 2').toc,
      }),
    ).toThrow(/non-decreasing/)

    expect(() => parseTocText(`1 | পাঠ \u2014 ১ | Lesson 1`)).toThrow(/em dash/)
  })

  it('detects stale trailing WebP files beyond the new pdfPages count', () => {
    expect(staleTrailingPageFiles(['p001.webp', 'p120.webp', 'p121.webp', 'p122.webp', 'notes.txt'], 120)).toEqual([
      'p121.webp',
      'p122.webp',
    ])
  })

  it('generates a readable TOC template', () => {
    const tpl = buildTocTemplate('c5-bangla', 128)
    expect(tpl).toContain('c5-bangla')
    expect(tpl).toContain('128')
  })
})

describe('bookImport source updaters', () => {
  const sampleExtract = `const books = {\n  'c4-religion': 'books/class4/religion.pdf',\n}\n`
  const sampleTypes = `export type BookId = 'c4-religion'\n`
  const sampleShelf = 'const covers: Partial<Record<`${ClassNo}-${ShelfSubject}`, string>> = {\n  \'4-religion\': \'covers/c4-religion.webp\',\n}\n'
  const sampleBooks = `import type { Book, TocEntry, Unit } from './types'\n\n/** Class 4 Islam Education */\nconst c4Religion: Book = {\n  id: 'c4-religion',\n  classNo: 4,\n  subject: 'religion',\n  lang: 'bn',\n  title: { bn: 'ইসলাম শিক্ষা', en: 'Islam Education' },\n  pdfPageOffset: 5,\n  pdfPages: 82,\n  lastPage: 76,\n  toc: lessons([\n    [1, 'প্রথম অধ্যায়', 'Chapter 1'],\n  ]),\n}\n\nexport const books: Book[] = [c4Religion]\n`

  it('inserts a brand-new book idempotently across all curriculum files', () => {
    const spec = validateBookSpec({
      id: 'c5-bangla',
      pdfPath: 'books/class5/bangla.pdf',
      pdfPageOffset: 8,
      pdfPages: 130,
      lastPage: 120,
      editionYear: 2026,
      toc: parseTocText("1 | প্রথম পাঠ | It's Lesson 1").toc,
    })

    const e1 = upsertExtractPagesSource(sampleExtract, spec.id, spec.pdfPath)
    expect(e1.action).toBe('added')
    expect(e1.content).toContain("'c5-bangla': 'books/class5/bangla.pdf',")
    expect(upsertExtractPagesSource(e1.content, spec.id, spec.pdfPath).changed).toBe(false)

    const t1 = upsertBookIdTypeSource(sampleTypes, spec.id)
    expect(t1.action).toBe('added')
    expect(t1.content).toContain("export type BookId = 'c4-religion' | 'c5-bangla'")
    expect(upsertBookIdTypeSource(t1.content, spec.id).changed).toBe(false)

    const s1 = upsertShelfCoversSource(sampleShelf, spec.classNo, spec.subject, 'covers/c5-bangla.webp')
    expect(s1.action).toBe('added')
    expect(s1.content).toContain("'5-bangla': 'covers/c5-bangla.webp',")
    expect(upsertShelfCoversSource(s1.content, spec.classNo, spec.subject, 'covers/c5-bangla.webp').changed).toBe(false)

    const b1 = upsertBooksTsSource(sampleBooks, spec)
    expect(b1.action).toBe('added')
    expect(b1.content).toContain('const c5Bangla: Book = {')
    expect(b1.content).toContain("'It\\'s Lesson 1'")
    expect(b1.content).toContain('export const books: Book[] = [c4Religion, c5Bangla]')
    expect(upsertBooksTsSource(b1.content, spec).changed).toBe(false)
  })

  it('updates an existing book cleanly for a new edition year and flags chapter changes', () => {
    const updatedSpec = validateBookSpec({
      id: 'c4-religion',
      pdfPath: 'books/class4/religion-2027.pdf',
      pdfPageOffset: 6,
      pdfPages: 90,
      lastPage: 82,
      editionYear: 2027,
      toc: parseTocText('1 | প্রথম অধ্যায় | Chapter 1\n40 | দ্বিতীয় অধ্যায় | Chapter 2').toc,
    })

    const e2 = upsertExtractPagesSource(sampleExtract, updatedSpec.id, updatedSpec.pdfPath)
    expect(e2.action).toBe('updated')
    expect(e2.content).toContain("'c4-religion': 'books/class4/religion-2027.pdf'")

    const diff = summarizeExistingBookChange(sampleBooks, updatedSpec)
    expect(diff).toEqual({ existed: true, prevCount: 1, nextCount: 2, boundaryChanged: true })

    const b2 = upsertBooksTsSource(sampleBooks, updatedSpec)
    expect(b2.action).toBe('updated')
    expect(b2.content).toContain('pdfPageOffset: 6,')
    expect(b2.content).toContain('lastPage: 82,')
    expect(b2.content).toContain("[40, 'দ্বিতীয় অধ্যায়', 'Chapter 2']")
    expect(b2.content).toContain('export const books: Book[] = [c4Religion]')
  })
})
