/**
 * Shared Ghostscript + ImageMagick helpers for extracting textbook PDF pages
 * into WebP assets and cover thumbnails.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { escapePostScriptString, staleTrailingPageFiles } from './bookImport.mjs'

export const PAGE_DPI = 150
export const PAGE_WIDTH = 1100
export const PAGE_QUALITY = 72
export const COVER_WIDTH = 420
export const COVER_QUALITY = 80

let magickBin = null
/** ImageMagick's command: `magick` (version 7, macOS) or `convert` (version 6, Ubuntu runners). */
export function magickCmd() {
  if (magickBin) return magickBin
  for (const cmd of ['magick', 'convert']) {
    try {
      execFileSync(cmd, ['-version'], { stdio: 'ignore' })
      magickBin = cmd
      return cmd
    } catch {
      // try the next one
    }
  }
  throw new Error('ImageMagick is required. macOS: brew install imagemagick   Ubuntu: sudo apt-get install imagemagick')
}

/** Verify Ghostscript (`gs`) and ImageMagick are installed. */
export function assertPdfTools() {
  try {
    execFileSync('gs', ['--version'], { stdio: 'ignore' })
  } catch {
    throw new Error('Ghostscript (gs) is required. macOS: brew install ghostscript   Ubuntu: sudo apt-get install ghostscript')
  }
  magickCmd()
}

/** Count PDF pages quickly via Ghostscript without rendering images. */
export function countPdfPages(pdfPath) {
  const escaped = escapePostScriptString(pdfPath)
  const raw = execFileSync('gs', ['-q', '-dNODISPLAY', '-dNOSAFER', '-c', `(${escaped}) (r) file runpdfbegin pdfpagecount = quit`], { encoding: 'utf8' }).trim()
  const count = Number(raw.split(/\s+/).pop())
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`Could not determine page count for "${pdfPath}" (got "${raw}").`)
  }
  return count
}

/**
 * Render all PDF pages to `outDir/p001.webp ... pNNN.webp`.
 * When `force` is true, overwrites existing WebPs and removes stale trailing pages
 * left over from a longer previous edition.
 */
export function renderPdfPages({ id, pdfPath, outDir, force = false }) {
  mkdirSync(outDir, { recursive: true })
  const tmp = mkdtempSync(join(tmpdir(), `pages-${id}-`))
  try {
    console.log(`${id}: rendering with Ghostscript...`)
    execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=png16m', `-r${PAGE_DPI}`, '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4', `-sOutputFile=${join(tmp, 'p%03d.png')}`, pdfPath])
    const pngs = readdirSync(tmp)
      .filter((f) => f.endsWith('.png'))
      .sort()
    let made = 0
    for (const png of pngs) {
      const target = join(outDir, png.replace('.png', '.webp'))
      if (!force && existsSync(target)) continue
      execFileSync(magickCmd(), [join(tmp, png), '-resize', `${PAGE_WIDTH}x>`, '-quality', String(PAGE_QUALITY), '-define', 'webp:method=6', target])
      made++
    }
    let removed = 0
    if (force) {
      for (const stale of staleTrailingPageFiles(readdirSync(outDir), pngs.length)) {
        rmSync(join(outDir, stale), { force: true })
        removed++
      }
    }
    const suffix = removed > 0 ? `, ${removed} stale trailing pages removed` : ''
    console.log(`${id}: ${pngs.length} pages, ${made} written to ${outDir}${suffix}`)
    return { pdfPages: pngs.length, made, removed }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

/** Create or refresh a 420px-wide shelf cover WebP from an extracted page WebP. */
export function makeCoverWebp({ pageWebpPath, coverOutPath, force = false }) {
  if (!force && existsSync(coverOutPath)) return false
  if (!existsSync(pageWebpPath)) {
    throw new Error(`Cannot create cover: source page image "${pageWebpPath}" does not exist.`)
  }
  mkdirSync(dirname(coverOutPath), { recursive: true })
  execFileSync(magickCmd(), [pageWebpPath, '-resize', `${COVER_WIDTH}x>`, '-quality', String(COVER_QUALITY), '-define', 'webp:method=6', coverOutPath])
  return true
}
