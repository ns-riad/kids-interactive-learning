#!/usr/bin/env node
/**
 * Scores chapter detection against the hand-made books: runs OCR (cached in .book-cache/) and the structure
 * detection of `npm run book:build` on each book's WebP pages in public/books/, and compares the offset, the
 * last page and every chapter start with src/content/curriculum/books.ts. No PDFs are needed.
 *
 *   npm run book:check                 every hand-made book (the first run reads about 2,000 pages)
 *   npm run book:check -- c4-science   one book, with its detected titles
 */
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { ensureModels, linesOf, ocrContentsPage, ocrPages } from './lib/bookOcr.mjs'
import { detectBookStructure, detectOffset } from './lib/bookStructure.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const { books } = await import(join(root, 'src/content/curriculum/books.ts'))
const cacheDir = join(root, '.book-cache')
const tessdata = await ensureModels(cacheDir)
const only = process.argv[2]
let ok = 0
let total = 0
for (const b of books) {
  if (only ? b.id !== only : b.source === 'generated') continue
  total++
  const dir = join(root, 'public/books', b.id)
  const files = readdirSync(dir)
    .filter((f) => /^p\d+\.webp$/.test(f))
    .sort()
    .map((f) => join(dir, f))
  const pages = await ocrPages(files, { cacheDir, tessdata })
  const pageLines = pages.map(linesOf)
  const lang = b.subject === 'english' ? 'en' : 'bn'
  const front = Math.min(detectOffset(pages, lang).offset ?? 12, 16)
  const contents = new Map(await Promise.all(Array.from({ length: front }, (_, i) => i + 1).map(async (p) => [p, await ocrContentsPage(files[p - 1], { cacheDir, tessdata, lang })])))
  const r = detectBookStructure({ pages, pageLines, contents, lang })
  const truth = b.toc.map((t) => t.start)
  const got = r.toc.map((t) => t.start)
  const same = JSON.stringify(truth) === JSON.stringify(got)
  const good = r.pdfPageOffset === b.pdfPageOffset && r.lastPage === b.lastPage && same
  if (good) ok++
  console.log(
    `${good ? 'OK  ' : 'DIFF'} ${b.id}: offset ${r.pdfPageOffset} (book ${b.pdfPageOffset}), last page ${r.lastPage} (${b.lastPage}), ${got.length} chapters (${truth.length}), via ${r.method}`,
  )
  if (!same) console.log(`     book: ${truth.join(' ')}\n     got:  ${got.join(' ')}`)
  if (only) for (const t of r.toc) console.log(`     p${t.start} ${t.title}`)
}
console.log(`${ok} of ${total} books detected exactly.`)
