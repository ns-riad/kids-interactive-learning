/**
 * Reads the text of textbook page images with Tesseract (Bangla + English), word by word with positions.
 * NCTB PDFs are outlined (no embedded text), so OCR is the only reliable source. Results are cached per page
 * image hash in `.book-cache/ocr/`, so a second run, or a new edition with unchanged pages, costs nothing.
 */
import { execFile, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { magickCmd } from './pdfRender.mjs'

const run = promisify(execFile)

/** Bumped when the stored shape changes, so old cache files are ignored. */
const OCR_VERSION = 2
const MODEL_URL = 'https://github.com/tesseract-ocr/tessdata_best/raw/main'
const LANGS = ['ben', 'eng', 'osd']

/** Check that Tesseract is installed. */
export function assertTesseract() {
  try {
    execFileSync('tesseract', ['--version'], { stdio: 'ignore' })
  } catch {
    throw new Error('Tesseract is required. macOS: brew install tesseract   Ubuntu: sudo apt-get install tesseract-ocr')
  }
}

/**
 * Make sure the Bangla and English models are in `<cacheDir>/tessdata` (downloaded once, about 37 MB).
 * A project-local folder means no system language packs are needed, on a Mac or on a CI runner.
 */
export async function ensureModels(cacheDir) {
  const dir = join(cacheDir, 'tessdata')
  mkdirSync(dir, { recursive: true })
  for (const lang of LANGS) {
    const file = join(dir, `${lang}.traineddata`)
    if (existsSync(file)) continue
    console.log(`Downloading the ${lang} OCR model...`)
    const res = await fetch(`${MODEL_URL}/${lang}.traineddata`)
    if (!res.ok) throw new Error(`Could not download the ${lang} OCR model (HTTP ${res.status}).`)
    writeFileSync(`${file}.part`, Buffer.from(await res.arrayBuffer()))
    renameSync(`${file}.part`, file)
  }
  return dir
}

/** Parse Tesseract TSV output into words grouped by line. */
export function parseTsv(tsv) {
  const words = []
  let width = 0
  let height = 0
  for (const row of tsv.split('\n').slice(1)) {
    const c = row.split('\t')
    if (c.length < 12) continue
    const level = Number(c[0])
    if (level === 1) {
      width = Number(c[8])
      height = Number(c[9])
      continue
    }
    if (level !== 5) continue
    const text = c.slice(11).join('\t').trim()
    if (!text) continue
    words.push({
      text,
      conf: Math.round(Number(c[10])),
      line: `${c[2]}.${c[3]}.${c[4]}`,
      x: Number(c[6]),
      y: Number(c[7]),
      w: Number(c[8]),
      h: Number(c[9]),
    })
  }
  return { width, height, words }
}

/** Group words into lines (in reading order) with their box and median word height. */
export function linesOf(page) {
  const byLine = new Map()
  for (const w of page.words) {
    if (!byLine.has(w.line)) byLine.set(w.line, [])
    byLine.get(w.line).push(w)
  }
  const lines = []
  for (const ws of byLine.values()) {
    ws.sort((a, b) => a.x - b.x)
    const x = Math.min(...ws.map((w) => w.x))
    const y = Math.min(...ws.map((w) => w.y))
    const right = Math.max(...ws.map((w) => w.x + w.w))
    const bottom = Math.max(...ws.map((w) => w.y + w.h))
    const hs = ws.map((w) => w.h).sort((a, b) => a - b)
    lines.push({
      text: ws.map((w) => w.text).join(' '),
      words: ws,
      x,
      y,
      w: right - x,
      h: bottom - y,
      wordHeight: hs[Math.floor(hs.length / 2)],
      conf: Math.round(ws.reduce((s, w) => s + w.conf, 0) / ws.length),
    })
  }
  return lines
}

async function tesseract(imagePath, tessdata, psm, langs = 'ben+eng') {
  const { stdout } = await run('tesseract', [imagePath, 'stdout', '--tessdata-dir', tessdata, '-l', langs, '--psm', String(psm), '-c', 'tessedit_create_tsv=1'], {
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, OMP_THREAD_LIMIT: '1' },
  })
  return parseTsv(stdout)
}

/** Run ImageMagick on a page image into a temporary PNG, OCR it, and remove the PNG. */
async function ocrVariant(imagePath, tmpDir, tag, magickArgs, tessdata, psm, langs) {
  mkdirSync(tmpDir, { recursive: true })
  const out = join(tmpDir, `${process.pid}-${Math.random().toString(36).slice(2)}-${tag}.png`)
  try {
    await run(magickCmd(), [imagePath, ...magickArgs, out])
    return await tesseract(out, tessdata, psm, langs)
  } finally {
    rmSync(out, { force: true })
  }
}

/** Text of a strip (a footer or header) as one string; strips are read 3x larger for small page numbers. */
const stripText = (page) =>
  linesOf(page)
    .map((l) => l.text)
    .join(' ')

/**
 * OCR one page image, using the cache when the image is unchanged. Returns the words of the whole page (read
 * from the original image, so coloured and highlighted text survives) and the text of the bottom and top
 * strips, where page numbers are printed.
 */
export async function ocrPage(imagePath, { cacheDir, tessdata }) {
  const bytes = readFileSync(imagePath)
  const hash = createHash('sha1').update(bytes).digest('hex')
  const ocrDir = join(cacheDir, 'ocr')
  const cacheFile = join(ocrDir, `${hash}.v${OCR_VERSION}.json`)
  if (existsSync(cacheFile)) return { ...JSON.parse(readFileSync(cacheFile, 'utf8')), hash, cached: true }
  const tmp = join(cacheDir, 'tmp')
  const strip = (gravity) => ['-gravity', gravity, '-crop', '100%x9%+0+0', '+repage', '-colorspace', 'Gray', '-resize', '300%', '-level', '10%,75%']
  const page = await tesseract(imagePath, tessdata, 3)
  const footer = stripText(await ocrVariant(imagePath, tmp, 'foot', strip('south'), tessdata, 6))
  const header = stripText(await ocrVariant(imagePath, tmp, 'head', strip('north'), tessdata, 6))
  const result = { ...page, footer, header }
  mkdirSync(ocrDir, { recursive: true })
  writeFileSync(cacheFile, JSON.stringify(result))
  return { ...result, hash, cached: false }
}

/**
 * Extra passes for a contents page, whose shaded table rows the plain pass often drops: a cleaned, enlarged
 * black-and-white copy read as a page (titles) and the original read as sparse text (page numbers). Words are
 * scaled back to the original image size, so they can be merged into rows by position.
 */
export async function ocrContentsPage(imagePath, { cacheDir, tessdata, lang = 'bn' }) {
  const bytes = readFileSync(imagePath)
  const hash = createHash('sha1').update(bytes).digest('hex')
  // English books are read with the English model alone: mixed with Bangla it turns "Unit 7" into scraps.
  const langs = lang === 'en' ? 'eng' : 'ben+eng'
  const cacheFile = join(cacheDir, 'ocr', `${hash}.toc${lang === 'en' ? '.eng' : ''}.v${OCR_VERSION}.json`)
  if (existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, 'utf8'))
  const tmp = join(cacheDir, 'tmp')
  const clean = await ocrVariant(imagePath, tmp, 'clean', ['-colorspace', 'Gray', '-resize', '200%', '-level', '10%,75%', '-threshold', '50%'], tessdata, 3, langs)
  const half = (w) => ({ ...w, x: w.x / 2, y: w.y / 2, w: w.w / 2, h: w.h / 2 })
  const passes = [clean.words.map(half), (await tesseract(imagePath, tessdata, 11, langs)).words, (await tesseract(imagePath, tessdata, 3, langs)).words]
  mkdirSync(join(cacheDir, 'ocr'), { recursive: true })
  writeFileSync(cacheFile, JSON.stringify(passes))
  return passes
}

/**
 * OCR many pages in parallel (one Tesseract per core). `onProgress(done, total)` is called after each page.
 * Returns pages in the same order as `imagePaths`.
 */
export async function ocrPages(imagePaths, { cacheDir, tessdata, onProgress, workers = Math.max(1, availableParallelism() - 1) }) {
  const out = new Array(imagePaths.length)
  let next = 0
  let done = 0
  async function worker() {
    while (next < imagePaths.length) {
      const i = next++
      out[i] = await ocrPage(imagePaths[i], { cacheDir, tessdata })
      done++
      onProgress?.(done, imagePaths.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(workers, imagePaths.length) }, worker))
  return out
}
