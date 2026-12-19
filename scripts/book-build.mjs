#!/usr/bin/env node
/**
 * One command from a textbook PDF to a finished book on the site:
 * cover thumbnail, WebP pages, OCR, chapters, interactive steps, quiz, parent notes, and registration.
 *
 *   npm run book:build -- "books/class5/<any name>.pdf"
 *   npm run book:build -- --class 5            every PDF in books/class5/
 *
 * Run `npm run book:build -- --help` for all options. The design is in docs/plans/content-pipeline.md.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { SUBJECT_DEFAULTS, inferMetaFromPdfPath, parseBookId, parseTocText } from './lib/bookImport.mjs'
import { assertPdfTools, makeCoverWebp, renderPdfPages } from './lib/pdfRender.mjs'
import { assertTesseract, ensureModels, linesOf, ocrContentsPage, ocrPages } from './lib/bookOcr.mjs'
import { asciiDigits, detectBookStructure, detectOffset, vocabularyOf } from './lib/bookStructure.mjs'
import { buildLexicon, makeCorrector } from './lib/bnSpell.mjs'
import { generateBook } from './lib/bookGenerate.mjs'
import { diffEditions, validateGenerated } from './lib/bookValidate.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const CACHE = join(root, '.book-cache')
const AI_CACHE = join(root, 'content-cache/ai')

const HELP = `Usage:
  npm run book:build -- <pdf> [<pdf> ...] [options]
  npm run book:build -- --class <1-5> [options]     every PDF in books/class<N>/
  npm run book:build -- --all [options]             every PDF in books/class1..5/

The class comes from the folder (books/class5/...), the subject from the file name (Bangla, English, Math,
Science, BGS or Global, Religion or Islam). Override with --id c5-science.

Options:
  --id <c5-bangla>     Book id when the file name does not say it (one PDF only)
  --year <2027>        Edition year (default: read from the pages, else this year)
  --source-name <name> File name to record in the report (the admin upload's original name)
  --ai                 Improve each chapter with the AI pass (cached; needs ANTHROPIC_API_KEY or ant auth login)
  --model <id>         Model for the AI pass (default claude-opus-5-5)
  --replace            Allow replacing a hand-written book (Classes 1 to 4 today)
  --force              Build again even if the PDF has not changed; re-render every page
  --dry-run            Build everything into .book-cache/dry-run/ and print the report; the site is not changed
  --skip-render        Use the WebP pages already in public/books/<id>/
  --toc <file>         Chapters from a file (lines "start | Bangla title | English title") instead of detection
  --offset <n>         Printed page 1 is PDF page n + 1 (instead of detection)
  --last-page <n>      Last printed page (instead of detection)
  --title-bn, --title-en   Book title (default: the usual title for the subject)
  --json-progress      Print one JSON line per stage (for the GitHub workflow and the admin panel)
  -h, --help           This help`

// ---------- arguments ----------

function parseArgs(argv) {
  const o = { pdfs: [], flags: new Set() }
  const bool = new Set(['ai', 'replace', 'force', 'dry-run', 'skip-render', 'json-progress', 'all'])
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i]
    if (t === '-h' || t === '--help') o.help = true
    else if (t.startsWith('--')) {
      const [k, v] = t.slice(2).split(/=(.*)/s)
      if (bool.has(k)) o.flags.add(k)
      else if (v !== undefined) o[k] = v
      else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) o[k] = argv[++i]
      else throw new Error(`--${k} needs a value.`)
    } else o.pdfs.push(t)
  }
  return o
}

const opts = parseArgs(process.argv.slice(2))
const flag = (f) => opts.flags.has(f)

function progress(bookId, stage, message, extra = {}) {
  if (flag('json-progress')) console.log(`@@progress ${JSON.stringify({ book: bookId, stage, message, ...extra })}`)
  else console.log(`${bookId ? `[${bookId}] ` : ''}${message}`)
}

/** ANTHROPIC_API_KEY from .env.local when it is not set already (never printed). */
function loadApiKey() {
  if (process.env.ANTHROPIC_API_KEY) return
  const env = join(root, '.env.local')
  if (!existsSync(env)) return
  const m = /^ANTHROPIC_API_KEY\s*=\s*"?([^"\n]+)"?/m.exec(readFileSync(env, 'utf8'))
  if (m) process.env.ANTHROPIC_API_KEY = m[1].trim()
}

function listPdfs(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.pdf'))
    .map((f) => join(dir, f))
    .sort()
}

function targets() {
  let pdfs = opts.pdfs.map((p) => (isAbsolute(p) ? p : join(root, p)))
  if (opts.class) pdfs.push(...listPdfs(join(root, 'books', `class${Number(opts.class)}`)))
  if (flag('all')) for (let c = 1; c <= 5; c++) pdfs.push(...listPdfs(join(root, 'books', `class${c}`)))
  pdfs = [...new Set(pdfs)]
  if (!pdfs.length) throw new Error('Give a PDF path, --class <n> or --all. See --help.')
  if (opts.id && pdfs.length > 1) throw new Error('--id works with one PDF only.')
  return pdfs.map((abs) => {
    if (!existsSync(abs)) throw new Error(`PDF not found: ${abs}`)
    const rel = relative(root, abs).replace(/\\/g, '/')
    const meta = inferMetaFromPdfPath(rel)
    const id = opts.id ?? meta.suggestedId
    if (!id) throw new Error(`Cannot tell the class and subject of "${rel}". Put it in books/class<N>/ with the subject in its name, or pass --id.`)
    const { classNo, subject } = parseBookId(id)
    return { abs, rel, id, classNo, subject }
  })
}

// ---------- helpers ----------

const sha256File = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null)
const writeJson = (file, data) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(data, null, 1)}\n`)
}

/** The edition year printed on the pages ("শিক্ষাবর্ষ ২০২৬", "Academic Year 2026"), most common first. */
function editionYear(pages) {
  const counts = new Map()
  for (const p of pages) for (const m of asciiDigits(`${p.footer} ${p.header} ${p.words.map((w) => w.text).join(' ')}`).matchAll(/\b(20[2-4]\d)\b/g)) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1)
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]
  return best ? Number(best[0]) : new Date().getFullYear()
}

/** Body lines of a page, spelling corrected: without the strips where page numbers, running titles and the year are printed. */
function bodyLines(page, fix) {
  const H = page.height || 1
  return linesOf(page)
    .filter((l) => l.y > H * 0.06 && l.y + l.h < H * 0.93 && !/শিক্ষাবর্ষ|academic year/i.test(l.text))
    .map((l) => ({ ...l, text: fix(l.text) }))
}

// ---------- one book ----------

async function buildBook(t, tessdata) {
  const { id, classNo, subject } = t
  const defaults = SUBJECT_DEFAULTS[subject]
  const lang = defaults.lang
  const dry = flag('dry-run')
  const out = dry ? join(CACHE, 'dry-run') : root
  const genDir = join(out, 'src/content/generated')
  const bookDir = join(genDir, id)
  const handWritten = existsSync(join(root, 'src/content/curriculum/lessons', `${id}.ts`)) && !existsSync(join(root, 'src/content/generated', id))
  if (handWritten && !flag('replace') && !dry) throw new Error(`${id} has hand-written lessons. Pass --replace to replace them with generated content (or --dry-run to only look).`)

  progress(id, 'hash', `Reading ${t.rel}`)
  const sourceHash = sha256File(t.abs)
  const oldReport = readJson(join(root, 'src/content/generated', id, 'report.json'))
  if (oldReport?.review?.status === 'revised' && !dry && !flag('replace')) {
    throw new Error(`${id} has source-reviewed corrections. Use --dry-run to inspect a rebuild, or --replace to explicitly replace the reviewed content.`)
  }
  // Same PDF: nothing to do, unless the AI pass is asked for and the last build was made without it.
  if (!flag('force') && !dry && oldReport?.source?.sha256 === sourceHash && (!flag('ai') || oldReport.ai)) {
    progress(id, 'skip', 'The PDF has not changed since the last build; nothing to do (use --force to build again).')
    return { id, skipped: true }
  }

  // Pages and cover.
  const pagesDir = flag('skip-render') ? join(root, 'public/books', id) : dry ? join(CACHE, 'pages', id) : join(root, 'public/books', id)
  if (!flag('skip-render')) {
    progress(id, 'render', 'Rendering pages to WebP')
    renderPdfPages({ id, pdfPath: t.abs, outDir: pagesDir, force: true })
  }
  const files = readdirSync(pagesDir)
    .filter((f) => /^p\d{3}\.webp$/.test(f))
    .sort()
    .map((f) => join(pagesDir, f))
  if (!files.length) throw new Error(`No page images in ${pagesDir}.`)
  const coverRel = `covers/${id}.webp`
  makeCoverWebp({ pageWebpPath: files[0], coverOutPath: join(out, 'public', coverRel), force: true })
  progress(id, 'cover', `Cover thumbnail ${coverRel}`)

  // OCR.
  let last = 0
  const pages = await ocrPages(files, {
    cacheDir: CACHE,
    tessdata,
    onProgress: (done, total) => {
      const pct = Math.floor((done / total) * 10)
      if (pct !== last || done === total) {
        last = pct
        progress(id, 'ocr', `Reading text: ${done} of ${total} pages`, { done, total })
      }
    },
  })
  const pageLines = pages.map(linesOf)

  // Structure.
  progress(id, 'structure', 'Finding the contents, page numbers and chapters')
  // Every front-matter page (before printed page 1) is read again as a possible contents table.
  const front = Math.min(detectOffset(pages, lang).offset ?? 12, 16)
  const frontPages = Array.from({ length: front }, (_, i) => i + 1)
  const contents = new Map(await Promise.all(frontPages.map(async (p) => [p, await ocrContentsPage(files[p - 1], { cacheDir: CACHE, tessdata, lang })])))
  const found = detectBookStructure({ pages, pageLines, contents, lang })
  const warnings = [...found.warnings]
  const offset = opts.offset !== undefined ? Number(opts.offset) : found.pdfPageOffset
  const lastPage = opts['last-page'] !== undefined ? Number(opts['last-page']) : found.lastPage
  const fix = lang === 'bn' ? makeCorrector(buildLexicon([join(root, 'src/content/curriculum'), join(root, 'src/content/wordbank')]), vocabularyOf(pageLines)) : (text) => text
  let toc
  let units
  if (opts.toc) {
    const parsed = parseTocText(readFileSync(isAbsolute(opts.toc) ? opts.toc : join(root, opts.toc), 'utf8'))
    toc = parsed.toc
    units = parsed.units?.length ? parsed.units : undefined
  } else {
    toc = found.toc.map((e) => {
      const title = fix(e.title)
      return { no: e.no, start: e.start, title: { bn: title, en: title } }
    })
  }
  if (!toc.length) throw new Error('No chapters were found. Make a chapter list and pass --toc (see --help).')

  // Content.
  progress(id, 'generate', `Making steps and quizzes for ${toc.length} chapters`)
  const glossaryPages = new Set(found.glossaryPages)
  const chapters = toc.map((e, i) => {
    const end = i + 1 < toc.length ? Math.max(e.start, toc[i + 1].start - 1) : lastPage
    const pagesOf = []
    for (let p = e.start; p <= end; p++) pagesOf.push(p)
    const linesByPage = Object.fromEntries(pagesOf.map((p) => [p, pages[p + offset - 1] ? bodyLines(pages[p + offset - 1], fix) : []]))
    const lines = pagesOf.filter((p) => !glossaryPages.has(p)).flatMap((p) => linesByPage[p])
    return { no: e.no, title: e.title, pages: pagesOf, lines, linesByPage }
  })
  const glossaryLines = [...glossaryPages].flatMap((p) => (pages[p + offset - 1] ? bodyLines(pages[p + offset - 1], fix) : []))
  const { lessons, stats } = generateBook({ bookId: id, classNo, subject, lang, chapters, glossaryLines })

  // Optional AI pass.
  let ai = null
  if (flag('ai')) {
    loadApiKey()
    const { improveChapter, DEFAULT_MODEL } = await import('./lib/bookAi.mjs')
    const model = opts.model ?? DEFAULT_MODEL
    ai = { model, called: 0, cached: 0, failed: [] }
    let next = 0
    const worker = async () => {
      while (next < chapters.length) {
        const ch = chapters[next++]
        const draft = lessons[ch.no]
        try {
          const r = await improveChapter({
            cacheDir: AI_CACHE,
            model,
            lessonId: `${id}:${ch.no}`,
            classNo,
            lang,
            chapterTitle: ch.title.bn,
            chapterText: ch.lines.map((l) => l.text).join('\n'),
            draft: { steps: draft.steps.filter((s) => s.kind === 'read'), quiz: draft.quiz.map((q) => ({ prompt: q.prompt.bn, show: q.show?.text, choices: q.choices.map((c) => c.text) })) },
          })
          r.cached ? ai.cached++ : ai.called++
          const keep = draft.steps.filter((s) => s.kind !== 'read')
          const mathQs = draft.quiz.filter((q) => /:(add|sub|mul|div|mult|place|frac|dec|time|money|measure)-/.test(q.id))
          lessons[ch.no] = { steps: [...r.content.steps, ...keep], quiz: [...r.content.quiz, ...mathQs].slice(0, 14), teacherNotes: r.content.teacherNotes }
          const entry = toc.find((e) => e.no === ch.no)
          if (r.content.title?.bn && r.content.title?.en && !opts.toc) entry.title = r.content.title
          progress(id, 'ai', `AI pass: chapter ${ch.no} ${r.cached ? '(cached)' : 'improved'}`)
        } catch (e) {
          ai.failed.push(ch.no)
          warnings.push(`AI pass failed for chapter ${ch.no}; the rule-based content is kept (${e.message}).`)
        }
      }
    }
    await Promise.all([worker(), worker(), worker()])
  }

  const year = opts.year ? Number(opts.year) : editionYear(pages)
  const book = {
    id,
    classNo,
    subject,
    lang,
    title: { bn: opts['title-bn'] ?? defaults.titleBn, en: opts['title-en'] ?? defaults.titleEn },
    pdfPageOffset: offset,
    pdfPages: files.length,
    lastPage,
    ...(units ? { units } : {}),
    toc,
    edition: year,
    source: 'generated',
    cover: coverRel,
  }

  // Checks and report.
  progress(id, 'check', 'Checking the book')
  const { errors, warnings: checkWarnings } = validateGenerated(book, lessons)
  warnings.push(...checkWarnings)
  if (lang === 'bn' && !ai) warnings.push('English chapter titles are the Bangla titles until the AI pass (--ai) or an edit in the admin panel adds them.')
  const oldBook = readJson(join(root, 'src/content/generated', id, 'book.json'))
  const oldLessons = readJson(join(root, 'src/content/generated', id, 'lessons.json'))
  const report = {
    builtAt: new Date().toISOString(),
    source: { file: opts['source-name'] ?? basename(t.rel), sha256: sourceHash, pages: files.length },
    detection: { method: found.method, confidence: found.confidence, offset: found.pdfPageOffset, lastPage: found.lastPage, contentsPages: found.contentsPages, glossaryPages: found.glossaryPages },
    overrides: { offset: opts.offset ?? null, lastPage: opts['last-page'] ?? null, toc: opts.toc ? basename(opts.toc) : null },
    counts: {
      chapters: toc.length,
      questions: Object.values(lessons).reduce((n, l) => n + (l.quiz?.length ?? 0), 0),
      steps: Object.values(lessons).reduce((n, l) => n + l.steps.length, 0),
      thinChapters: stats.thin,
    },
    ai,
    replacedHandWritten: handWritten,
    changes: diffEditions(oldBook, oldLessons, book, lessons),
    errors,
    warnings,
  }
  if (errors.length) {
    writeJson(join(CACHE, 'failed', `${id}.report.json`), report)
    throw new Error(`${id} did not pass the checks:\n  ${errors.join('\n  ')}\nReport: ${relative(root, join(CACHE, 'failed', `${id}.report.json`))}`)
  }

  writeJson(join(bookDir, 'book.json'), book)
  writeJson(join(bookDir, 'lessons.json'), lessons)
  writeJson(join(bookDir, 'report.json'), report)
  if (!dry && flag('force')) rmSync(join(CACHE, 'failed', `${id}.report.json`), { force: true })

  const c = report.counts
  progress(
    id,
    'done',
    `${toc.length} chapters, ${c.questions} questions, ${c.steps} steps, pages 1 to ${lastPage} (offset ${offset}), edition ${year}${dry ? ` [dry run: ${relative(root, bookDir)}]` : ''}`,
    { report: relative(root, join(bookDir, 'report.json')) },
  )
  for (const w of warnings) progress(id, 'warning', `  ! ${w}`)
  if (!flag('json-progress'))
    for (const e of toc)
      console.log(`    ${String(e.no).padStart(2)}. p${String(e.start).padStart(3)}  ${e.title.bn}${e.title.en !== e.title.bn ? ` / ${e.title.en}` : ''}  (${lessons[e.no].quiz.length} q)`)
  return { id, report }
}

// ---------- main ----------

async function main() {
  if (opts.help) {
    console.log(HELP)
    return
  }
  const list = targets()
  assertPdfTools()
  assertTesseract()
  const tessdata = await ensureModels(CACHE)
  const results = []
  let failed = 0
  for (const t of list) {
    try {
      results.push(await buildBook(t, tessdata))
    } catch (e) {
      failed++
      progress(t.id, 'error', `Failed: ${e.message}`)
    }
  }
  const built = results.filter((r) => !r.skipped)
  if (built.length && !flag('dry-run')) {
    console.log(`\nNext: npm run dev and open the book${built.length > 1 ? 's' : ''} (${built.map((r) => r.id).join(', ')}); then run the checks (npx vitest run, npm run build).`)
  }
  if (failed) process.exitCode = 1
}

main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
