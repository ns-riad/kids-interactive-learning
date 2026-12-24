#!/usr/bin/env node
/**
 * Master script to publish PDF story books into the site.
 *
 * Mode 1 (folder scan - drop a PDF inside books/stories/c<N>/<category>/<book-id>/):
 *   npm run story:publish
 *
 * Mode 2 (single CLI command from any PDF):
 *   npm run story:publish -- --pdf=path/to/file.pdf --class=0 --category=aesop --title-en="My Book" --title-bn="আমার বই" --pages=1-30
 *   Optional flags: --id=<slug> --cover=path/to/cover.jpg --site-cover --lang=bn|en --motif=book --force
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { CATEGORIES, CLASSES, MOTIFS } from './lib/storyBook.mjs'

const root = new URL('..', import.meta.url).pathname
const STORIES = join(root, 'books/stories')
const OUT_DATA = join(root, 'src/content/stories/books')
const GEN_CATEGORIES = join(root, 'src/content/stories/categories.generated.json')

const PALETTE = [
  ['#f59e0b', '#b45309'],
  ['#6366f1', '#312e81'],
  ['#14b8a6', '#115e59'],
  ['#ec4899', '#9d174d'],
  ['#84cc16', '#3f6212'],
  ['#3b82f6', '#0f172a'],
]

function syncCategoriesFromTxt() {
  const custom = {}
  for (const classNo of CLASSES) {
    const file = join(STORIES, `c${classNo}`, 'categories.txt')
    if (!existsSync(file)) continue
    for (const raw of readFileSync(file, 'utf8').split('\n')) {
      const line = raw.replace(/#.*/, '').trim()
      if (!line) continue
      const [rawId, rawBn, rawEn] = line.split('|').map((s) => s.trim())
      if (!rawId || CATEGORIES.includes(rawId)) continue
      let hash = 0
      for (let i = 0; i < rawId.length; i++) hash = (hash * 31 + rawId.charCodeAt(i)) >>> 0
      const [from, to] = PALETTE[hash % PALETTE.length]
      const fallback = rawId.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      custom[rawId] = { title: { bn: rawBn || rawEn || fallback, en: rawEn || rawBn || fallback }, from, to }
    }
  }
  writeFileSync(GEN_CATEGORIES, JSON.stringify(custom, null, 2) + '\n')
}

syncCategoriesFromTxt()
const args = process.argv.slice(2)
const arg = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const has = (name) => args.includes(`--${name}`)

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
}

function parsePagesArg(raw) {
  if (!raw) return undefined
  const parts = raw.split(',').map((part) => {
    const [a, b] = part.split('-').map(Number)
    if (!Number.isInteger(a) || a < 1) throw new Error(`Invalid --pages value: ${raw}`)
    return [a, Number.isInteger(b) && b >= a ? b : a]
  })
  return parts.length === 1 ? parts[0] : parts
}

function readClassCategories(classNo) {
  const file = join(STORIES, `c${classNo}`, 'categories.txt')
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((l) => l.replace(/#.*/, '').trim())
    .filter(Boolean)
}

function findCoverInDir(dir) {
  const files = readdirSync(dir)
  for (const name of ['cover.webp', 'cover.png', 'cover.jpg', 'cover.jpeg']) {
    if (files.includes(name)) return join(dir, name)
  }
  const anyImg = files.find((f) => /\.(webp|png|jpe?g)$/i.test(f))
  return anyImg ? join(dir, anyImg) : null
}

function scaffoldBookJson({ dir, id, classNo, category, pdfRel, titleEn, titleBn, pages, lang, motif, siteCover }) {
  const data = {
    id,
    title: { bn: titleBn || titleEn || id, en: titleEn || titleBn || id },
    author: { bn: 'খেলাঘর সংগ্রহ', en: 'Khelaghor Collection' },
    authorDied: 'traditional',
    category,
    classes: [classNo],
    lang: lang === 'en' ? 'en' : 'bn',
    motif: MOTIFS.includes(motif) ? motif : 'book',
    level: Math.min(4, classNo),
    rights: 'public-domain',
    licence: 'Public domain / owner-provided PDF',
    evidence: `Added via story:publish from ${pdfRel} for Class ${classNo} (${category}).`,
    source: { site: 'Khelaghor', url: 'https://ns-riad.github.io/kids-interactive-learning/' },
    from: {
      kind: 'pdf',
      file: pdfRel,
      ...(pages ? { pages } : {}),
      ...(siteCover ? {} : { coverPage: 1 }),
    },
    wordsPerPage: 40 + classNo * 15,
  }
  writeFileSync(join(dir, 'book.json'), JSON.stringify(data, null, 2) + '\n')
  console.log(`Created ${join(dir, 'book.json')}`)
}

const builtIds = []

const cliPdf = arg('pdf')
if (cliPdf) {
  const pdfSrc = resolve(process.cwd(), cliPdf)
  if (!existsSync(pdfSrc)) throw new Error(`PDF not found: ${pdfSrc}`)
  const classNo = Number(arg('class'))
  if (!CLASSES.includes(classNo)) throw new Error(`--class must be 0..5 (got ${arg('class')})`)
  const category = arg('category')
  if (!category || !/^[a-zA-Z0-9][a-zA-Z0-9-]{1,40}$/.test(category)) throw new Error('--category must use letters, digits, or dashes')

  const allowed = readClassCategories(classNo)
  if (allowed.length && !allowed.includes(category)) {
    console.log(`Note: "${category}" is not in books/stories/c${classNo}/categories.txt (you can add it there if needed).`)
  }

  const rawName = basename(pdfSrc, extname(pdfSrc))
  const id = arg('id') || `c${classNo}-${slugify(rawName) || 'story'}`
  const dir = join(STORIES, `c${classNo}`, category, id)
  mkdirSync(dir, { recursive: true })
  const destPdf = join(dir, 'source.pdf')
  copyFileSync(pdfSrc, destPdf)

  const cliCover = arg('cover')
  if (cliCover) {
    const coverSrc = resolve(process.cwd(), cliCover)
    if (!existsSync(coverSrc)) throw new Error(`Cover image not found: ${coverSrc}`)
    copyFileSync(coverSrc, join(dir, `cover${extname(coverSrc).toLowerCase()}`))
  }

  scaffoldBookJson({
    dir,
    id,
    classNo,
    category,
    pdfRel: 'source.pdf',
    titleEn: arg('title-en') || rawName.replace(/[-_]+/g, ' '),
    titleBn: arg('title-bn') || arg('title-en') || rawName.replace(/[-_]+/g, ' '),
    pages: parsePagesArg(arg('pages')),
    lang: arg('lang') || 'bn',
    motif: arg('motif') || 'book',
    siteCover: has('site-cover'),
  })
  builtIds.push(id)
} else {
  for (const classNo of CLASSES) {
    const classDir = join(STORIES, `c${classNo}`)
    if (!existsSync(classDir)) continue
    for (const catEnt of readdirSync(classDir, { withFileTypes: true })) {
      if (!catEnt.isDirectory()) continue
      const category = catEnt.name
      const catDir = join(classDir, category)
      for (const bookEnt of readdirSync(catDir, { withFileTypes: true })) {
        if (!bookEnt.isDirectory()) continue
        const bookDir = join(catDir, bookEnt.name)
        const id = bookEnt.name
        const alreadyBuilt = existsSync(join(OUT_DATA, `${id}.meta.json`))
        if (!existsSync(join(bookDir, 'book.json'))) {
          const pdfFile = readdirSync(bookDir).find((f) => f.toLowerCase().endsWith('.pdf'))
          if (!pdfFile) continue
          const coverImg = findCoverInDir(bookDir)
          if (coverImg && basename(coverImg) !== `cover${extname(coverImg)}`) {
            copyFileSync(coverImg, join(bookDir, `cover${extname(coverImg).toLowerCase()}`))
          }
          scaffoldBookJson({
            dir: bookDir,
            id,
            classNo,
            category,
            pdfRel: pdfFile,
            titleEn: id.replace(/[-_]+/g, ' '),
            titleBn: id.replace(/[-_]+/g, ' '),
            siteCover: !coverImg,
          })
          builtIds.push(id)
        } else if (!alreadyBuilt || has('all') || has('force')) {
          builtIds.push(id)
        }
      }
    }
  }
}

if (!builtIds.length && !has('all')) {
  console.log('All story books under books/stories/c0..c5/ are already built.')
  console.log('Pass --all or --force to rebuild existing books, or --pdf=... --class=... --category=... to add a new PDF.')
  process.exit(0)
}

const buildArgs = ['scripts/story-build.mjs']
if (!has('all') && builtIds.length) buildArgs.push(`--only=${builtIds.join(',')}`)
if (has('force')) buildArgs.push('--force')

execFileSync('node', buildArgs, { cwd: root, stdio: 'inherit' })
execFileSync('node', ['--import', './scripts/ts-resolve.mjs', 'scripts/story-check.mjs'], { cwd: root, stdio: 'inherit' })
