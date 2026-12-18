#!/usr/bin/env node
/**
 * Turns the textbook PDFs in books/ into web images the site can show.
 *
 *   npm run pages                 all books
 *   npm run pages -- c1-bangla    one book
 *   npm run pages -- --force      redo pages that already exist
 *
 * Needs Ghostscript (gs) and ImageMagick (magick): `brew install ghostscript imagemagick`.
 * Output: public/books/<bookId>/p001.webp ... (numbered by PDF page, not printed page;
 * the site converts printed page numbers using each book's pdfPageOffset).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const books = {
  'c1-bangla': 'books/class1/Class 1 Bangla_compressed.pdf',
  'c1-english': 'books/class1/Class 1 English_compressed.pdf',
  'c1-math': 'books/class1/Class 1 Math_compressed.pdf',
  'c2-bangla': 'books/class2/Class-2, Bangla_compressed.pdf',
  'c2-english': 'books/class2/english_compressed.pdf',
  'c2-math': 'books/class2/Class-2, Math_compressed.pdf',
  'c3-religion': 'books/class3/Islam_3_BV combine _compressed.pdf',
  'c3-bgs': 'books/class3/BGS Class-3 BV,  combine _compressed.pdf',
  'c3-science': 'books/class3/Class-3, Science. combine _compressed.pdf',
  'c3-math': 'books/class3/Class-3, Math BV. combine _compressed.pdf',
  'c3-english': 'books/class3/English Text Book Class_3 combine .pdf',
  'c3-bangla': 'books/class3/Class-3, Bangla combine _compressed.pdf',
  'c4-bangla': 'books/class4/1. NCTB-Class-04- Bangla outline 21.09.25_compressed.pdf',
  'c4-english': 'books/class4/3. Class-4, English outline 21.09.25_compressed.pdf',
  'c4-math': 'books/class4/2. Math_G4_Bangla_AY-2026_(in-25)      24.09.25_compressed.pdf',
  'c4-science': 'books/class4/6. Elementary Science TB BV Class IV for 29-09-2025_compressed.pdf',
  'c4-bgs': 'books/class4/5. BGS Class Four, BV outline 25.09.25_compressed.pdf',
  'c4-religion': 'books/class4/4. Islam-4 BV outline 23.09.25_compressed.pdf',
}

const args = process.argv.slice(2)
const force = args.includes('--force')
const only = args.filter((a) => !a.startsWith('--'))
const DPI = 150
const WIDTH = 1100
const QUALITY = 72

for (const [id, rel] of Object.entries(books)) {
  if (only.length && !only.includes(id)) continue
  const pdf = join(root, rel)
  if (!existsSync(pdf)) {
    console.warn(`skip ${id}: ${rel} not found`)
    continue
  }
  const out = join(root, 'public/books', id)
  mkdirSync(out, { recursive: true })
  const tmp = mkdtempSync(join(tmpdir(), `pages-${id}-`))
  try {
    console.log(`${id}: rendering with Ghostscript...`)
    execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=png16m', `-r${DPI}`,
      '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4', `-sOutputFile=${join(tmp, 'p%03d.png')}`, pdf])
    const pngs = readdirSync(tmp).filter((f) => f.endsWith('.png')).sort()
    let made = 0
    for (const png of pngs) {
      const target = join(out, png.replace('.png', '.webp'))
      if (!force && existsSync(target)) continue
      execFileSync('magick', [join(tmp, png), '-resize', `${WIDTH}x>`, '-quality', String(QUALITY), '-define', 'webp:method=6', target])
      made++
    }
    console.log(`${id}: ${pngs.length} pages, ${made} written to public/books/${id}/`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}
