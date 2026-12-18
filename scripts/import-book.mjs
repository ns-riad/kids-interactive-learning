#!/usr/bin/env node
/**
 * Standalone textbook PDF importer and yearly edition updater.
 * Converts any NCTB textbook PDF into WebP pages + cover thumbnail, partitions
 * printed pages into chapters, and updates the app curriculum files without
 * requiring manual TypeScript edits or an LLM.
 *
 * Run `npm run book:import -- --help` for options and examples.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import {
  SUBJECT_DEFAULTS,
  buildTocTemplate,
  inferMetaFromPdfPath,
  parseBookId,
  parseTocText,
  summarizeExistingBookChange,
  upsertBookIdTypeSource,
  upsertBooksTsSource,
  upsertExtractPagesSource,
  upsertShelfCoversSource,
  validateBookSpec,
} from './lib/bookImport.mjs'
import { assertPdfTools, countPdfPages, makeCoverWebp, renderPdfPages } from './lib/pdfRender.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)

const PATHS = {
  extractPages: join(root, 'scripts/extract-pages.mjs'),
  types: join(root, 'src/content/curriculum/types.ts'),
  shelf: join(root, 'src/content/curriculum/shelf.ts'),
  books: join(root, 'src/content/curriculum/books.ts'),
}

function printHelp() {
  console.log(`Usage:
  npm run book:import                       Interactive wizard
  npm run book:import -- [options]          Flag or config-driven import/update

Options:
  --id <bookId>          Canonical id, e.g. c5-bangla (c<1-5>-<subject>)
  --pdf <path>           Path to textbook PDF (relative to repo root or absolute)
  --extract-only         Render WebP pages + cover only (use first to inspect TOC & offsets)
  --scaffold-toc <file>  Write a starter TOC text template file and exit
  --toc <file>           Path to TOC file (.txt or .json)
  --offset <n>           pdfPageOffset = (PDF page of printed page 1) - 1
  --last-page <n>        Last printed page of the final lesson
  --title-bn <text>      Bangla book title (optional; defaults by subject)
  --title-en <text>      English book title (optional; defaults by subject)
  --lang <bn|en>         Teaching language for audio (optional; defaults by subject)
  --cover-page <n>       PDF page number for cover thumbnail (default: 1)
  --year <yyyy>          Edition year for doc comment (default: current year)
  --config <file.json>   Read all book fields from one JSON file
  --skip-render          Update TypeScript/extractor files using existing WebPs
  --force                Re-render all WebPs/cover and prune stale trailing pages
  --dry-run              Validate and print planned updates without modifying files
  -h, --help             Show this help

Recommended two-step workflow for a brand-new PDF (example: c5-bangla):
  1. Extract images first so you can inspect the printed TOC and page numbers:
     npm run book:import -- --id c5-bangla --pdf "books/class5/<book>.pdf" --extract-only
     npm run book:import -- --id c5-bangla --pdf "books/class5/<book>.pdf" --scaffold-toc toc-c5-bangla.txt
  2. Open public/books/c5-bangla/p001.webp..p010.webp and the end pages to note:
     - offset (PDF page containing printed page 1, minus 1)
     - last-page (last printed page number of the final chapter)
     - Edit toc-c5-bangla.txt lines as: <startPage> | <Bangla title> | <English title>
  3. Complete the import:
     npm run book:import -- --id c5-bangla --pdf "books/class5/<book>.pdf" \\
       --offset 9 --last-page 130 --toc toc-c5-bangla.txt --skip-render

Yearly edition update (existing book with a new PDF):
  npm run book:import -- --id c4-bangla --pdf "books/class4/<new-2027>.pdf" \\
    --offset 9 --last-page 126 --toc toc-c4-bangla.txt --force`)
}

function parseArgs(argv) {
  const opts = { flags: new Set() }
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith('-')) continue
    if (token === '-h' || token === '--help') {
      opts.help = true
      continue
    }
    const stripped = token.replace(/^--/, '')
    const eq = stripped.indexOf('=')
    if (eq !== -1) {
      opts[stripped.slice(0, eq)] = stripped.slice(eq + 1)
      continue
    }
    const boolFlags = new Set(['extract-only', 'force', 'dry-run', 'skip-render'])
    if (boolFlags.has(stripped)) {
      opts.flags.add(stripped)
      continue
    }
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('-')) {
      throw new Error(`Option --${stripped} requires a value.`)
    }
    opts[stripped] = next
    i++
  }
  return opts
}

function resolvePdfPaths(inputPath) {
  const abs = isAbsolute(inputPath) ? inputPath : join(root, inputPath)
  if (!existsSync(abs)) throw new Error(`PDF not found: ${inputPath}`)
  const rel = relative(root, abs).replace(/\\/g, '/')
  return { abs, rel }
}

function listWorkspacePdfs(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) listWorkspacePdfs(full, out)
    else if (entry.toLowerCase().endsWith('.pdf')) out.push(relative(root, full).replace(/\\/g, '/'))
  }
  return out.sort()
}

async function promptNonEmpty(rl, question, defaultValue) {
  const suffix = defaultValue !== undefined ? ` [${defaultValue}]` : ''
  while (true) {
    const answer = (await rl.question(`${question}${suffix}: `)).trim()
    if (answer) return answer
    if (defaultValue !== undefined && String(defaultValue).length > 0) return String(defaultValue)
    console.log('Please enter a value.')
  }
}

async function promptInt(rl, question, min, defaultValue) {
  while (true) {
    const raw = await promptNonEmpty(rl, question, defaultValue)
    const n = Number(raw)
    if (Number.isInteger(n) && n >= min) return n
    console.log(`Please enter an integer >= ${min}.`)
  }
}

async function promptTocInteractive(rl) {
  console.log('\nProvide chapters either by:')
  console.log('  1) Entering a path to a TOC file (.txt or .json)')
  console.log('  2) Typing chapters here one per line as: <startPage> | <Bangla title> | <English title>')
  const mode = (await rl.question('Path to TOC file (or press Enter to type chapters interactively): ')).trim()
  if (mode) {
    const full = isAbsolute(mode) ? mode : join(root, mode)
    if (!existsSync(full)) throw new Error(`TOC file not found: ${mode}`)
    return parseTocText(readFileSync(full, 'utf8'))
  }

  console.log('Enter each chapter on a line (empty line finishes). Optional unit header: @unit <bn> | <en>')
  const lines = []
  while (true) {
    const line = (await rl.question(`  chapter ${lines.length + 1}> `)).trim()
    if (!line) {
      if (!lines.length) {
        console.log('Enter at least one chapter before finishing.')
        continue
      }
      break
    }
    lines.push(line)
  }
  return parseTocText(lines.join('\n'))
}

function existingWebpCount(id) {
  const dir = join(root, 'public/books', id)
  if (!existsSync(dir)) return 0
  return readdirSync(dir).filter((f) => /^p\d{3,}\.webp$/.test(f)).length
}

function pageFileName(n) {
  return `p${String(n).padStart(3, '0')}.webp`
}

async function gatherInputs(opts) {
  if (opts.config) {
    const cfgPath = isAbsolute(opts.config) ? opts.config : join(root, opts.config)
    if (!existsSync(cfgPath)) throw new Error(`Config file not found: ${opts.config}`)
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'))
    const parsedToc = Array.isArray(cfg.toc) || cfg.units ? parseTocText(JSON.stringify(cfg.units ? { units: cfg.units } : cfg.toc)) : null
    if (!parsedToc) throw new Error('Config JSON must include `toc` or `units`.')
    return {
      id: cfg.id,
      pdfInput: cfg.pdfPath ?? cfg.pdf,
      offset: cfg.pdfPageOffset ?? cfg.offset,
      lastPage: cfg.lastPage,
      titleBn: cfg.title?.bn,
      titleEn: cfg.title?.en,
      lang: cfg.lang,
      coverPage: cfg.coverPage,
      editionYear: cfg.editionYear,
      parsedToc,
      fromInteractive: false,
    }
  }

  const extractOnly = opts.flags.has('extract-only')
  const force = opts.flags.has('force')
  const hasAllRequiredFlags = Boolean(
    opts.id && opts.pdf && (extractOnly || (opts.offset !== undefined && opts['last-page'] !== undefined && opts.toc)),
  )

  if (hasAllRequiredFlags || !stdin.isTTY) {
    if (!opts.id || !opts.pdf) {
      throw new Error('Missing required --id and --pdf (or run without flags in an interactive terminal).')
    }
    let parsedToc = null
    if (!extractOnly) {
      if (opts.offset === undefined || opts['last-page'] === undefined || !opts.toc) {
        throw new Error('Non-interactive import requires --offset, --last-page, and --toc (or use --extract-only).')
      }
      const tocPath = isAbsolute(opts.toc) ? opts.toc : join(root, opts.toc)
      if (!existsSync(tocPath)) throw new Error(`TOC file not found: ${opts.toc}`)
      parsedToc = parseTocText(readFileSync(tocPath, 'utf8'))
    }
    return {
      id: opts.id,
      pdfInput: opts.pdf,
      offset: opts.offset !== undefined ? Number(opts.offset) : undefined,
      lastPage: opts['last-page'] !== undefined ? Number(opts['last-page']) : undefined,
      titleBn: opts['title-bn'],
      titleEn: opts['title-en'],
      lang: opts.lang,
      coverPage: opts['cover-page'] !== undefined ? Number(opts['cover-page']) : undefined,
      editionYear: opts.year !== undefined ? Number(opts.year) : undefined,
      parsedToc,
      fromInteractive: false,
    }
  }

  // Interactive terminal wizard
  const rl = createInterface({ input: stdin, output: stdout })
  try {
    console.log('--- Textbook PDF Importer ---')
    let pdfInput = opts.pdf
    if (!pdfInput) {
      const pdfs = listWorkspacePdfs(join(root, 'books'))
      if (pdfs.length) {
        console.log('\nPDFs found in books/:')
        pdfs.forEach((p, idx) => console.log(`  [${idx + 1}] ${p}`))
        const choice = (await rl.question('Select a number or enter a PDF path: ')).trim()
        const num = Number(choice)
        pdfInput = Number.isInteger(num) && num >= 1 && num <= pdfs.length ? pdfs[num - 1] : choice
      } else {
        pdfInput = await promptNonEmpty(rl, 'PDF path (relative to repo root)')
      }
    }

    const { abs: pdfAbs, rel: pdfRel } = resolvePdfPaths(pdfInput)
    const hint = inferMetaFromPdfPath(pdfRel)
    const id = await promptNonEmpty(rl, 'Book id (e.g. c5-bangla)', opts.id ?? hint.suggestedId)
    const { subject } = parseBookId(id)
    const defaults = SUBJECT_DEFAULTS[subject]

    assertPdfTools()
    const totalPdfPages = countPdfPages(pdfAbs)
    console.log(`\nDetected ${totalPdfPages} PDF pages in ${pdfRel}.`)

    const currentPages = existingWebpCount(id)
    if (currentPages === 0 || force) {
      const ans = (await rl.question(`Extract WebP pages + cover to public/books/${id}/ now? [Y/n]: `)).trim().toLowerCase()
      if (!ans || ans === 'y' || ans === 'yes') {
        renderPdfPages({ id, pdfPath: pdfAbs, outDir: join(root, 'public/books', id), force })
        const coverPageNum = opts['cover-page'] ? Number(opts['cover-page']) : 1
        makeCoverWebp({
          pageWebpPath: join(root, 'public/books', id, pageFileName(coverPageNum)),
          coverOutPath: join(root, `public/covers/${id}.webp`),
          force,
        })
        console.log(`Cover ready: public/covers/${id}.webp`)
        console.log(`\nInspect public/books/${id}/p001.webp .. p010.webp and p${String(Math.max(1, totalPdfPages - 3)).padStart(3, '0')}.webp .. ${pageFileName(totalPdfPages)}`)
        console.log('to find: printed page 1 PDF number (offset = pdfPage - 1), last printed page, and chapters.')
        const cont = (await rl.question('Continue entering offset, lastPage & chapters now? [Y/n]: ')).trim().toLowerCase()
        if (cont === 'n' || cont === 'no') {
          console.log(`\nPaused after extraction. When ready, run:\n  npm run book:import -- --id ${id} --pdf "${pdfRel}" --offset <n> --last-page <n> --toc <toc.txt> --skip-render`)
          return { pausedAfterExtract: true }
        }
      }
    }

    const offset = opts.offset !== undefined
      ? Number(opts.offset)
      : await promptInt(rl, 'pdfPageOffset (PDF page showing printed page 1, minus 1)', 0)
    const lastPage = opts['last-page'] !== undefined
      ? Number(opts['last-page'])
      : await promptInt(rl, 'lastPage (final lesson printed page number)', 1)

    const titleBn = opts['title-bn'] ?? (await promptNonEmpty(rl, 'Bangla book title', defaults.titleBn))
    const titleEn = opts['title-en'] ?? (await promptNonEmpty(rl, 'English book title', defaults.titleEn))
    const lang = opts.lang ?? (await promptNonEmpty(rl, 'Audio language (bn or en)', defaults.lang))
    const coverPage = opts['cover-page'] !== undefined ? Number(opts['cover-page']) : 1

    const parsedToc = opts.toc
      ? parseTocText(readFileSync(isAbsolute(opts.toc) ? opts.toc : join(root, opts.toc), 'utf8'))
      : await promptTocInteractive(rl)

    return {
      id,
      pdfInput: pdfRel,
      offset,
      lastPage,
      titleBn,
      titleEn,
      lang,
      coverPage,
      editionYear: opts.year !== undefined ? Number(opts.year) : undefined,
      parsedToc,
      alreadyRendered: true,
      totalPdfPages,
      fromInteractive: true,
    }
  } finally {
    rl.close()
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    return
  }

  if (opts['scaffold-toc']) {
    if (!opts.id) throw new Error('--scaffold-toc requires --id (e.g. --id c5-bangla).')
    parseBookId(opts.id)
    let pageCount = 0
    if (opts.pdf) {
      assertPdfTools()
      const { abs } = resolvePdfPaths(opts.pdf)
      pageCount = countPdfPages(abs)
    }
    const outPath = isAbsolute(opts['scaffold-toc']) ? opts['scaffold-toc'] : join(root, opts['scaffold-toc'])
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, buildTocTemplate(opts.id, pageCount || '<unknown>'))
    console.log(`Wrote starter TOC template to ${relative(root, outPath)}`)
    return
  }

  const input = await gatherInputs(opts)
  if (input.pausedAfterExtract) return

  const extractOnly = opts.flags.has('extract-only')
  const force = opts.flags.has('force')
  const dryRun = opts.flags.has('dry-run')
  const skipRender = opts.flags.has('skip-render')

  const { id, classNo, subject } = parseBookId(input.id)
  const { abs: pdfAbs, rel: pdfRel } = resolvePdfPaths(input.pdfInput)
  const defaults = SUBJECT_DEFAULTS[subject]

  if (extractOnly) {
    if (dryRun) {
      assertPdfTools()
      const pages = countPdfPages(pdfAbs)
      console.log(`[dry-run] Would extract ${pages} WebP pages to public/books/${id}/ and cover to public/covers/${id}.webp`)
      return
    }
    assertPdfTools()
    const { pdfPages } = renderPdfPages({ id, pdfPath: pdfAbs, outDir: join(root, 'public/books', id), force })
    const coverPageNum = input.coverPage ?? 1
    makeCoverWebp({
      pageWebpPath: join(root, 'public/books', id, pageFileName(coverPageNum)),
      coverOutPath: join(root, `public/covers/${id}.webp`),
      force,
    })
    const endStart = String(Math.max(1, pdfPages - 3)).padStart(3, '0')
    console.log(`\nExtraction finished (${pdfPages} PDF pages).`)
    console.log(`Next steps:`)
    console.log(`  1. Open public/books/${id}/p001.webp..p010.webp and p${endStart}.webp..${pageFileName(pdfPages)}`)
    console.log(`  2. Note pdfPageOffset (PDF page of printed page 1, minus 1) and lastPage`)
    console.log(`  3. Create a TOC file (optional template: npm run book:import -- --id ${id} --pdf "${pdfRel}" --scaffold-toc toc-${id}.txt)`)
    console.log(`  4. Run: npm run book:import -- --id ${id} --pdf "${pdfRel}" --offset <n> --last-page <n> --toc <toc.txt> --skip-render`)
    return
  }

  let pdfPages = input.totalPdfPages
  if (!pdfPages) {
    if (dryRun && skipRender) {
      const count = existingWebpCount(id)
      if (count > 0) {
        pdfPages = count
      } else {
        assertPdfTools()
        pdfPages = countPdfPages(pdfAbs)
      }
    } else if (skipRender) {
      pdfPages = existingWebpCount(id)
      if (!pdfPages) {
        assertPdfTools()
        pdfPages = countPdfPages(pdfAbs)
      }
    } else {
      assertPdfTools()
      pdfPages = countPdfPages(pdfAbs)
    }
  }

  const spec = validateBookSpec({
    id,
    classNo,
    subject,
    lang: input.lang ?? defaults.lang,
    title: {
      bn: input.titleBn ?? defaults.titleBn,
      en: input.titleEn ?? defaults.titleEn,
    },
    pdfPath: pdfRel,
    pdfPageOffset: input.offset,
    pdfPages,
    lastPage: input.lastPage,
    coverPage: input.coverPage ?? 1,
    editionYear: input.editionYear,
    units: input.parsedToc.units,
    groups: input.parsedToc.groups,
    toc: input.parsedToc.toc,
  })

  if (!skipRender && !input.alreadyRendered && !dryRun) {
    assertPdfTools()
    const rendered = renderPdfPages({ id, pdfPath: pdfAbs, outDir: join(root, 'public/books', id), force })
    spec.pdfPages = rendered.pdfPages
    if (spec.lastPage + spec.pdfPageOffset > spec.pdfPages) {
      throw new Error(`Rendered page count (${spec.pdfPages}) is smaller than lastPage + pdfPageOffset (${spec.lastPage + spec.pdfPageOffset}).`)
    }
    makeCoverWebp({
      pageWebpPath: join(root, 'public/books', id, pageFileName(spec.coverPage)),
      coverOutPath: join(root, `public/covers/${id}.webp`),
      force,
    })
  } else if (!dryRun) {
    // Ensure cover exists even with --skip-render if p001.webp already exists
    const coverPath = join(root, `public/covers/${id}.webp`)
    if (!existsSync(coverPath) || force) {
      makeCoverWebp({
        pageWebpPath: join(root, 'public/books', id, pageFileName(spec.coverPage)),
        coverOutPath: coverPath,
        force: true,
      })
    }
  }

  const extractSrc = readFileSync(PATHS.extractPages, 'utf8')
  const typesSrc = readFileSync(PATHS.types, 'utf8')
  const shelfSrc = readFileSync(PATHS.shelf, 'utf8')
  const booksSrc = readFileSync(PATHS.books, 'utf8')

  const diffInfo = summarizeExistingBookChange(booksSrc, spec)
  const extractRes = upsertExtractPagesSource(extractSrc, spec.id, spec.pdfPath)
  const typesRes = upsertBookIdTypeSource(typesSrc, spec.id)
  const shelfRes = upsertShelfCoversSource(shelfSrc, spec.classNo, spec.subject, `covers/${spec.id}.webp`)
  const booksRes = upsertBooksTsSource(booksSrc, spec)

  const plan = [
    ['scripts/extract-pages.mjs', extractRes],
    ['src/content/curriculum/types.ts', typesRes],
    ['src/content/curriculum/shelf.ts', shelfRes],
    ['src/content/curriculum/books.ts', booksRes],
  ]

  if (dryRun) {
    console.log(`[dry-run] Validated ${spec.id} (${spec.toc.length} lessons, ${spec.pdfPages} PDF pages, offset ${spec.pdfPageOffset}, lastPage ${spec.lastPage}).`)
    for (const [file, res] of plan) console.log(`  - ${file}: ${res.action}`)
    return
  }

  const targets = [PATHS.extractPages, PATHS.types, PATHS.shelf, PATHS.books]
  plan.forEach(([, res], i) => {
    if (res.changed) writeFileSync(targets[i], res.content)
  })

  console.log(`\nImported ${spec.id} (${spec.toc.length} lessons, pages 1..${spec.lastPage}, PDF offset +${spec.pdfPageOffset} of ${spec.pdfPages} PDF pages).`)
  for (const [file, res] of plan) {
    console.log(`  ${res.action.padEnd(9)} ${file}`)
  }

  const lessonFile = join(root, `src/content/curriculum/lessons/${spec.id}.ts`)
  if (diffInfo.existed && diffInfo.boundaryChanged && existsSync(lessonFile)) {
    console.warn(`\nWARNING: Yearly TOC changed for ${spec.id} (lessons ${diffInfo.prevCount} -> ${diffInfo.nextCount}) and interactive lessons exist in:`)
    console.warn(`  src/content/curriculum/lessons/${spec.id}.ts`)
    console.warn('Review lesson numbers, draw page numbers, and crop coordinates in that file before publishing.')
  }

  console.log('\nNext: verify everything passes with:')
  console.log('  npm test && npm run lint && npm run build')
}

main().catch((err) => {
  console.error(`Error: ${err.message}`)
  process.exit(1)
})
