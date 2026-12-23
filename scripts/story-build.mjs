#!/usr/bin/env node
/**
 * Builds the story books (docs/plans/storybooks.md, "Adding books").
 *
 *   npm run story:build                      every book in books/stories/
 *   npm run story:build -- --only=<id>       one book (or several: --only=a,b)
 *   npm run story:build -- --force           redo pictures and pages that already exist
 *   npm run story:build -- --reparse         make text.md again from the saved Wikisource pages (overwrites it)
 *   npm run story:build -- --refetch         download the Wikisource pages again, then as --reparse
 *
 * Each book is a folder books/stories/<id>/ with a book.json (see the plan for its fields) and, depending on
 * from.kind:
 *   wikisource   text.md is fetched from Wikisource the first time (then edit it freely), pictures at full size
 *   ebanglalibrary  text.md is fetched from an eBanglaLibrary book page the first time: every chapter, or only
 *                the ones named in from.chapters (titles or parts of titles), e.g. one story from a collection
 *   text         text.md written or pasted by hand (Gutenberg, own stories)
 *   ia           a PDF of an Internet Archive item, downloaded and cut into page images (from.pages: [first, last])
 *   storyweaver  source.pdf downloaded by the owner from StoryWeaver (free account), credits read from its API
 *   ia-embed     shown in Internet Archive's own viewer; only the cover is fetched
 *   link         a cover on the shelf that opens the source site
 *
 * Writes public/stories/<id>/ (WebP pictures and pages, cover.webp), src/content/stories/books/<id>.json and
 * <id>.meta.json, and the story books part of CREDITS.md. Downloads are kept in .book-cache/stories/.
 * Needs Ghostscript and ImageMagick for PDFs and pictures (brew install ghostscript imagemagick).
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { magickCmd } from './lib/pdfRender.mjs'
import { checkBookJson, COPIED, shortDashes, eblChapterTitle, eblSteps, eblText, eblTidy, paginate, parseStoryText, sourceOf, tidyBlocks, wikisourceToText } from './lib/storyBook.mjs'

function findStoryBookDirs(base) {
  if (!existsSync(base)) return []
  const out = []
  for (const d of readdirSync(base, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    const p = join(base, d.name)
    if (existsSync(join(p, 'book.json'))) {
      out.push(p)
    } else if (/^c[0-5]$/.test(d.name)) {
      for (const cat of readdirSync(p, { withFileTypes: true })) {
        if (!cat.isDirectory()) continue
        const catDir = join(p, cat.name)
        for (const book of readdirSync(catDir, { withFileTypes: true })) {
          if (book.isDirectory() && existsSync(join(catDir, book.name, 'book.json'))) out.push(join(catDir, book.name))
        }
      }
    }
  }
  return out
}

const root = new URL('..', import.meta.url).pathname
const SRC = join(root, 'books/stories')
const OUT_PUBLIC = join(root, 'public/stories')
const OUT_DATA = join(root, 'src/content/stories/books')
const CACHE = join(root, '.book-cache/stories')
const PAGE_WIDTH = 1200
const PICTURE_WIDTH = 1000
const COVER_WIDTH = 420
const UA = 'KhelaghorStoryBuild/1.0 (children reading corner; public-domain and openly licensed books)'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const only = args
  .find((a) => a.startsWith('--only='))
  ?.slice(7)
  .split(',')
  .filter(Boolean)
const force = flag('force')
const refetch = flag('refetch')
const reparse = flag('reparse') || refetch

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let lastRequest = 0
/** A polite request: one a second, and a few tries with growing pauses when the site asks us to slow down. */
async function getJson(url) {
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, lastRequest + 1000 - Date.now()))
    lastRequest = Date.now()
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (res.ok) return res.json()
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * 2 ** attempt
      console.log(`  (the site asked us to wait ${Math.round(wait / 1000)} s)`)
      await sleep(wait)
      continue
    }
    throw new Error(`Request failed (${res.status}): ${url}`)
  }
}

/** A web page as text, kept in .book-cache so a rebuild does not ask the site again. */
async function getPage(url, file) {
  if (existsSync(file) && !refetch) return readFileSync(file, 'utf8')
  rmSync(file, { force: true })
  await download(url, file)
  return readFileSync(file, 'utf8')
}

/** Downloads a file once (kept in .book-cache), politely, like getJson. */
async function download(url, file) {
  if (existsSync(file) && !force) return file
  mkdirSync(join(file, '..'), { recursive: true })
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, lastRequest + 1000 - Date.now()))
    lastRequest = Date.now()
    const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' })
    if (res.ok) {
      writeFileSync(file, Buffer.from(await res.arrayBuffer()))
      return file
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * 2 ** attempt
      console.log(`  (the site asked us to wait ${Math.round(wait / 1000)} s)`)
      await sleep(wait)
      continue
    }
    throw new Error(`Download failed (${res.status}): ${url}`)
  }
}

const magick = (...a) => execFileSync(magickCmd(), a, { stdio: ['ignore', 'pipe', 'pipe'] })
/** Width / height of an image, to 3 decimals. */
function ratioOf(file) {
  const [w, h] = magick('identify', '-format', '%w %h', `${file}[0]`)
    .toString()
    .trim()
    .split(' ')
    .map(Number)
  return Math.round((w / h) * 1000) / 1000
}
function toWebp(src, target, width, quality = 74) {
  if (existsSync(target) && !force) return
  mkdirSync(join(target, '..'), { recursive: true })
  magick(`${src}[0]`, '-background', 'white', '-alpha', 'remove', '-resize', `${width}x>`, '-quality', String(quality), '-define', 'webp:method=6', target)
}

/** PDF pages first..last (1-based, inclusive) or [[first, last], ...] to public/stories/<id>/p001.webp ... */
function renderPdf(id, pdf, range) {
  const outDir = join(OUT_PUBLIC, id)
  const ranges = !range ? [null] : Array.isArray(range[0]) ? range : [range]
  const out = []
  let pageNo = 0
  for (const r of ranges) {
    const tmp = mkdtempSync(join(tmpdir(), `story-${id}-`))
    try {
      const gsArgs = ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=png16m', '-r150', '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4']
      if (r) gsArgs.push(`-dFirstPage=${r[0]}`, `-dLastPage=${r[1]}`)
      execFileSync('gs', [...gsArgs, `-sOutputFile=${join(tmp, 'p%03d.png')}`, pdf])
      const pngs = readdirSync(tmp)
        .filter((f) => f.endsWith('.png'))
        .sort()
      for (const png of pngs) {
        pageNo++
        const name = `p${String(pageNo).padStart(3, '0')}.webp`
        const target = join(outDir, name)
        toWebp(join(tmp, png), target, PAGE_WIDTH, 70)
        out.push({ img: `stories/${id}/${name}`, ratio: ratioOf(target), words: 0 })
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }
  return out
}

/** Fetches an eBanglaLibrary book (its chapters in order, or the ones in from.chapters) as text.md. */
async function fetchEbl(id, b) {
  const from = b.from
  const dir = join(CACHE, id, 'ebl')
  const key = (u) => createHash('sha1').update(u).digest('hex').slice(0, 12) + '.html'
  const book = await getPage(from.url, join(dir, key(from.url)))
  let steps = eblSteps(book)
  if (from.chapters) {
    const want = from.chapters
    steps = want.map((w) => {
      const plain = (t) => t.normalize('NFC').replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ')
      const s = steps.find((st) => plain(st.title).includes(plain(w)))
      if (!s) throw new Error(`${id}: no chapter "${w}" on ${from.url}`)
      return s
    })
  }
  if (!steps.length) throw new Error(`${id}: no chapters found on ${from.url}`)
  const bookTitle = b.title.bn
  const parts = []
  for (const st of steps) {
    const html = await getPage(st.url, join(dir, key(st.url)))
    const text = eblTidy(eblText(html, { lines: from.lines }), { parts: steps.length > 1 ? 'break' : 'heading' })
    // A long chapter may be split into topics: fetch those in order, each one a chapter.
    const sub = eblSteps(html).filter((x) => x.url.includes('/topics/'))
    if (!text.trim() && sub.length) {
      for (const t of sub) parts.push(`# ${eblChapterTitle(t.title, bookTitle)}\n\n` + eblText(await getPage(t.url, join(dir, key(t.url))), { lines: from.lines }))
      continue
    }
    const heading = steps.length > 1 ? `# ${eblChapterTitle(st.title, bookTitle)}\n\n` : ''
    parts.push(heading + text)
  }
  return parts.join('\n\n') + '\n'
}

/** Fetches Wikisource pages (one or several, joined with page breaks) as text.md. */
async function fetchWikisource(id, from) {
  const lang = from.lang ?? 'bn'
  const titles = Array.isArray(from.page) ? from.page : [from.page]
  const parts = []
  for (const title of titles) {
    const cache = join(CACHE, id, 'wikisource', `${createHash('sha1').update(title).digest('hex').slice(0, 12)}.html`)
    let html
    if (existsSync(cache) && !refetch) html = readFileSync(cache, 'utf8')
    else {
      const url = `https://${lang}.wikisource.org/w/api.php?action=parse&format=json&prop=text&disableeditsection=1&page=${encodeURIComponent(title)}`
      const data = await getJson(url)
      if (!data.parse) throw new Error(`Wikisource page not found: ${title}`)
      html = data.parse.text['*']
      mkdirSync(join(cache, '..'), { recursive: true })
      writeFileSync(cache, html)
    }
    let part = wikisourceToText(html).trim()
    // Chapters of a longer book each start with their name.
    if (titles.length > 1 && !part.startsWith('# ')) part = `# ${title.split('/').pop()}\n\n${part}`
    parts.push(part)
  }
  return parts.join('\n\n---\n\n') + '\n'
}

/** A picture named in text.md, made into public/stories/<id>/iNN.webp. */
async function picture(id, dir, src, n, lang) {
  let file
  if (src.startsWith('wikisource-file:')) {
    const name = src.slice('wikisource-file:'.length)
    const url = `https://${lang}.wikisource.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=${PICTURE_WIDTH}`
    file = await download(url, join(CACHE, id, 'img', createHash('sha1').update(name).digest('hex').slice(0, 12)))
  } else if (/^https?:\/\//.test(src)) {
    file = await download(src, join(CACHE, id, 'img', createHash('sha1').update(src).digest('hex').slice(0, 12)))
  } else {
    file = join(dir, src)
    if (!existsSync(file)) throw new Error(`Picture not found: ${file}`)
  }
  const name = `i${String(n).padStart(2, '0')}.webp`
  const target = join(OUT_PUBLIC, id, name)
  toWebp(file, target, PICTURE_WIDTH, 78)
  return { img: `stories/${id}/${name}`, ratio: ratioOf(target) }
}

/** StoryWeaver's own credit for a story (writers, illustrators, translators), cached. */
async function storyweaverCredit(id, slug) {
  const cache = join(CACHE, id, 'storyweaver.json')
  let d
  if (existsSync(cache) && !refetch) d = JSON.parse(readFileSync(cache, 'utf8'))
  else {
    d = (await getJson(`https://storyweaver.org.in/api/v1/stories/${slug}`)).data
    mkdirSync(join(cache, '..'), { recursive: true })
    writeFileSync(cache, JSON.stringify(d, null, 1))
  }
  const names = (list) => (list ?? []).map((p) => ({ bn: p.name, en: p.name }))
  return { authors: names(d.authors), illustrators: names(d.illustrators), translators: names(d.translators), notice: d.copyrightNotice }
}

async function buildBook(dir) {
  const b = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8'))
  const errs = checkBookJson(b)
  if (errs.length) throw new Error(`${b.id ?? dir}: book.json\n  - ${errs.join('\n  - ')}`)
  const id = b.id
  if (force) rmSync(join(OUT_PUBLIC, id), { recursive: true, force: true })
  const lang = b.from.lang ?? 'bn'
  const src = sourceOf(b)
  const credit = {
    site: src.site,
    url: src.url,
    authors: [b.author],
    ...(b.illustrator ? { illustrators: [b.illustrator] } : {}),
    ...(b.translator ? { translators: [b.translator] } : {}),
    licence: b.licence,
    ...(b.licenceUrl ? { licenceUrl: b.licenceUrl } : {}),
    ...(b.edition ? { edition: b.edition } : {}),
    ...(b.changed ? { changed: b.changed } : {}),
  }
  let pages = []
  let format
  let cover = null
  const data = {}

  if (b.from.kind === 'wikisource' || b.from.kind === 'ebanglalibrary' || b.from.kind === 'text') {
    format = 'text'
    const textFile = join(dir, 'text.md')
    if (b.from.kind === 'wikisource' && (!existsSync(textFile) || reparse)) {
      console.log(`${id}: making text.md from Wikisource`)
      writeFileSync(textFile, shortDashes(await fetchWikisource(id, b.from)))
    }
    if (b.from.kind === 'ebanglalibrary' && (!existsSync(textFile) || reparse)) {
      console.log(`${id}: making text.md from eBanglaLibrary`)
      writeFileSync(textFile, shortDashes(await fetchEbl(id, b)))
    }
    if (!existsSync(textFile)) throw new Error(`${id}: text.md is missing`)
    // The title is on the cover: drop it from the first page, and lines that repeat a heading.
    const blocks = tidyBlocks(parseStoryText(readFileSync(textFile, 'utf8')), b.lang === 'bn' ? b.title.bn : b.title.en)
    const laid = paginate(blocks, b.level)
    let n = 0
    for (const p of laid) {
      const page = { words: p.words }
      if (p.heading) page.heading = p.heading
      if (p.img) Object.assign(page, await picture(id, dir, p.img, ++n, lang))
      if (p.text.length) page.text = p.text
      pages.push(page)
    }
    const firstImg = pages.find((p) => p.img)
    if (firstImg) cover = join(root, 'public', firstImg.img)
  } else if (b.from.kind === 'ia') {
    format = 'scan'
    const pdf = await download(`https://archive.org/download/${b.from.id}/${encodeURIComponent(b.from.file)}`, join(CACHE, id, 'source.pdf'))
    console.log(`${id}: rendering PDF pages ${b.from.pages ? b.from.pages.join(' to ') : '(all)'}`)
    pages = renderPdf(id, pdf, b.from.pages)
    if (b.wordsPerPage) pages = pages.map((p) => ({ ...p, words: b.wordsPerPage }))
    cover = join(root, 'public', pages[(b.from.coverPage ?? 1) - 1].img)
  } else if (b.from.kind === 'pdf') {
    format = 'scan'
    const pdf = join(dir, b.from.file)
    if (!existsSync(pdf)) throw new Error(`${id}: PDF not found: ${pdf}`)
    console.log(`${id}: rendering PDF pages ${b.from.pages ? b.from.pages.join(' to ') : '(all)'}`)
    pages = renderPdf(id, pdf, b.from.pages)
    if (b.wordsPerPage) pages = pages.map((p) => ({ ...p, words: b.wordsPerPage }))
    cover = join(root, 'public', pages[(b.from.coverPage ?? 1) - 1].img)
  } else if (b.from.kind === 'storyweaver') {
    format = 'pictures'
    const pdf = join(dir, b.from.file ?? 'source.pdf')
    if (!existsSync(pdf)) throw new Error(`${id}: download the PDF from ${src.url} (free StoryWeaver account) and save it as ${pdf}`)
    const sw = await storyweaverCredit(id, b.from.slug)
    credit.authors = sw.authors.length ? sw.authors : credit.authors
    if (sw.illustrators.length) credit.illustrators = sw.illustrators
    if (sw.translators.length) credit.translators = sw.translators
    if (sw.notice) credit.notice = sw.notice
    pages = renderPdf(id, pdf, b.from.pages)
    if (b.wordsPerPage) pages = pages.map((p) => ({ ...p, words: b.wordsPerPage }))
    cover = join(root, 'public', pages[0].img)
  } else if (b.from.kind === 'ia-embed') {
    format = 'embed'
    data.embed = `https://archive.org/embed/${b.from.id}`
    cover = await download(`https://archive.org/services/img/${b.from.id}`, join(CACHE, id, 'cover-src'))
  } else if (b.from.kind === 'link') {
    format = 'link'
    data.link = b.from.url
  }
  // An own cover picture next to book.json wins.
  for (const f of ['cover.webp', 'cover.jpg', 'cover.png']) if (existsSync(join(dir, f))) cover = join(dir, f)
  // A cover picture from the web (an old edition's cover on Wikimedia Commons, for example).
  if (b.coverUrl) cover = await download(b.coverUrl, join(CACHE, id, 'cover-url'))

  let coverPath
  if (cover) {
    const target = join(OUT_PUBLIC, id, 'cover.webp')
    toWebp(cover, target, COVER_WIDTH, 80)
    coverPath = `stories/${id}/cover.webp`
  }
  const words = pages.reduce((n, p) => n + (p.words ?? 0), 0)
  const story = { id, format, lang: b.lang, level: b.level, words, pages, credit, ...data }
  const meta = {
    id,
    title: b.title,
    author: b.author,
    category: b.category,
    classes: b.classes,
    lang: b.lang,
    motif: b.motif,
    ready: true,
    rights: b.rights,
    format,
    level: b.level,
    source: { site: src.site, url: src.url },
    ...(coverPath ? { cover: coverPath } : {}),
    pages: pages.length,
    words,
  }
  mkdirSync(OUT_DATA, { recursive: true })
  writeFileSync(join(OUT_DATA, `${id}.json`), JSON.stringify(story, null, 1) + '\n')
  writeFileSync(join(OUT_DATA, `${id}.meta.json`), JSON.stringify(meta, null, 1) + '\n')
  console.log(`${id}: ${format}, ${pages.length} pages, ${words} words${COPIED.includes(b.rights) ? '' : ` (${b.rights})`}`)
  return { b, src }
}

/** The story books part of CREDITS.md, made from every book.json. */
function writeCredits(books) {
  const file = join(root, 'CREDITS.md')
  const start = '<!-- story-books:start -->'
  const end = '<!-- story-books:end -->'
  const lines = books
    .sort((x, y) => x.b.id.localeCompare(y.b.id))
    .map(({ b, src }) => {
      const who = [b.author.en, b.illustrator ? `pictures by ${b.illustrator.en}` : '', b.translator ? `translated by ${b.translator.en}` : ''].filter(Boolean).join(', ')
      const how = b.rights === 'ia-embed' ? ', shown in the Internet Archive viewer' : b.rights === 'link' ? ', linked to the source site' : ''
      return `  - *${b.title.en}* (${b.title.bn}): ${who}. ${b.licence}. From [${src.site}](${src.url})${how}.${b.changed ? ` ${b.changed}` : ''}`
    })
  const section = `${start}\n- **Story books** (written by \`npm run story:build\` from books/stories/*/book.json; do not edit by hand):\n${lines.join('\n')}\n${end}`
  let text = readFileSync(file, 'utf8')
  if (text.includes(start)) text = text.replace(new RegExp(`${start}[\\s\\S]*?${end}`), section)
  else text = text.trimEnd() + '\n' + section + '\n'
  writeFileSync(file, text)
}

const dirs = findStoryBookDirs(SRC)
let failed = 0
const done = []
const seen = new Set()
for (const dir of dirs) {
  const id = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8')).id
  seen.add(id)
  if (only && !only.includes(id)) {
    const b = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8'))
    done.push({ b, src: sourceOf(b) })
    continue
  }
  try {
    done.push(await buildBook(dir))
  } catch (e) {
    failed++
    console.error(`\n${e.message}\n`)
  }
}
if (only) for (const o of only) if (!seen.has(o)) console.error(`No book with id ${o} in books/stories/`)
writeCredits(done.filter((d) => d.b?.id && existsSync(join(OUT_DATA, `${d.b.id}.json`))))
console.log(`\nStory books: ${done.length - failed} ready${failed ? `, ${failed} failed` : ''}. Run npm run story:check next.`)
if (failed) process.exit(1)
