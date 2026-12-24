/**
 * Story books pipeline, the parts without files or network (docs/plans/storybooks.md):
 * the rights rule, word counts, the story text format (text.md), splitting text into pages, and turning a
 * Bangla Wikisource page into text.md. Used by scripts/story-build.mjs and scripts/story-check.mjs.
 */

import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const CLASSES = [0, 1, 2, 3, 4, 5]
export const CATEGORIES = [
  'rhymes', 'aesop', 'bedtime', 'folk', 'fairy', 'russian', 'funny', 'values', 'nature', 'fantasy', 'adventure',
  'mythology', 'travel', 'mystery', 'scifi', 'ghost', 'biography', 'banglaStory', 'banglaNovel',
]
export const MOTIFS = ['lion', 'rabbit', 'bird', 'moon', 'star', 'crown', 'castle', 'tree', 'ship', 'map', 'globe', 'search', 'rocket', 'ghost', 'feather', 'book', 'flower', 'fish', 'house', 'sun']
export const RIGHTS = ['public-domain', 'cc-by', 'cc-by-sa', 'own', 'ia-embed', 'link']
/** Rights that let a book be copied into the site (our reader, every tool, offline). */
export const COPIED = ['public-domain', 'cc-by', 'cc-by-sa', 'own']
export const SOURCE_KINDS = ['wikisource', 'ebanglalibrary', 'ia', 'storyweaver', 'pdf', 'text', 'ia-embed', 'link']

/**
 * Bangladesh: copyright lasts for the author's life and 60 years after the year of death, so a work is in the
 * public domain when everyone who made it died in this year or earlier.
 */
export function publicDomainYear(now = new Date()) {
  return now.getFullYear() - 61
}

/** Words per page by reading level: a line or two for picture books, a full page for chapter books. */
export const PAGE_WORDS = [35, 60, 100, 135, 165]

const isWord = (t) => /[\p{L}\p{N}]/u.test(t)

/** Words in a piece of text, in any script. */
export function countWords(text) {
  return String(text ?? '')
    .split(/\s+/)
    .filter(isWord).length
}

/**
 * Checks a book.json. Returns a list of problems (empty when it is fine). `now` sets the public-domain year.
 */
export function checkBookJson(b, { now = new Date() } = {}) {
  const errs = []
  const need = (cond, msg) => {
    if (!cond) errs.push(msg)
  }
  const bi = (v) => v && typeof v.bn === 'string' && v.bn.trim() && typeof v.en === 'string' && v.en.trim()
  need(typeof b.id === 'string' && /^[a-z0-9][a-z0-9-]{2,60}$/.test(b.id), 'id: lower-case letters, digits and dashes')
  need(bi(b.title), 'title: needs bn and en')
  need(bi(b.author), 'author: needs bn and en')
  need(typeof b.category === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9-]{1,40}$/.test(b.category), 'category: letters, digits or dashes (e.g. aesop, funny, comics)')
  need(Array.isArray(b.classes) && b.classes.length > 0 && b.classes.every((c) => CLASSES.includes(c)), 'classes: a list of 0 to 5')
  need(b.lang === 'bn' || b.lang === 'en', 'lang: bn or en')
  need(MOTIFS.includes(b.motif), `motif: one of ${MOTIFS.join(', ')}`)
  need([0, 1, 2, 3, 4].includes(b.level), 'level: 0 to 4')
  need(RIGHTS.includes(b.rights), `rights: one of ${RIGHTS.join(', ')}`)
  need(typeof b.licence === 'string' && b.licence.trim(), 'licence: the licence as readers should see it')
  need(b.from && SOURCE_KINDS.includes(b.from.kind), `from.kind: one of ${SOURCE_KINDS.join(', ')}`)
  need(typeof b.evidence === 'string' && b.evidence.trim().length >= 10, 'evidence: why the rights are what they say (death year, licence line, the page that says so)')

  if (b.rights === 'public-domain') {
    const last = publicDomainYear(now)
    const people = [
      ['authorDied', b.authorDied, true],
      ['illustratorDied', b.illustratorDied, !!b.illustrator],
      ['translatorDied', b.translatorDied, !!b.translator],
    ]
    for (const [key, year, needed] of people) {
      if (!needed) continue
      if (year === 'traditional' && key === 'authorDied') continue
      need(Number.isInteger(year), `${key}: the year of death (or "traditional" for a folk tale) is needed for public-domain`)
      if (Number.isInteger(year)) need(year <= last, `${key}: ${year} is after ${last}, so this is not yet public domain in Bangladesh (life + 60)`)
    }
  }
  if (b.rights === 'ia-embed') need(b.from?.kind === 'ia-embed', 'rights ia-embed: from.kind must be ia-embed')
  if (b.rights === 'link') need(b.from?.kind === 'link', 'rights link: from.kind must be link')
  if (COPIED.includes(b.rights)) need(!['ia-embed', 'link'].includes(b.from?.kind), `rights ${b.rights}: the book is copied in, so from.kind cannot be ${b.from?.kind}`)
  if (['ia-embed', 'link'].includes(b.from?.kind)) need(b.rights === b.from.kind, `from.kind ${b.from?.kind} needs rights ${b.from?.kind}`)
  if (b.from?.kind === 'wikisource') need((typeof b.from.page === 'string' && b.from.page) || (Array.isArray(b.from.page) && b.from.page.length > 0 && b.from.page.every((t) => typeof t === 'string' && t)), 'from.page: the Wikisource page title, or a list of them (chapters, poems)')
  if (b.from?.kind === 'ia' || b.from?.kind === 'ia-embed') need(typeof b.from.id === 'string' && b.from.id, 'from.id: the Internet Archive identifier')
  if (b.from?.kind === 'ia') need(typeof b.from.file === 'string' && b.from.file.endsWith('.pdf'), 'from.file: the PDF file name in the Internet Archive item')
  const validPages = (p) => {
    if (!Array.isArray(p) || p.length === 0) return false
    if (Array.isArray(p[0])) return p.every((r) => Array.isArray(r) && r.length === 2 && Number.isInteger(r[0]) && Number.isInteger(r[1]) && r[0] >= 1 && r[1] >= r[0])
    return p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 1 && p[1] >= p[0]
  }
  if (b.from?.kind === 'ia' && b.from.pages) need(validPages(b.from.pages), 'from.pages: [first, last] or [[first, last], ...] PDF page')
  if (b.from?.kind === 'storyweaver') need(typeof b.from.slug === 'string' && b.from.slug, 'from.slug: the StoryWeaver story slug, for example 323-aamaar-baadi')
  if (b.from?.kind === 'pdf') need(typeof b.from.file === 'string' && b.from.file.endsWith('.pdf'), 'from.file: path to the PDF file')
  if (b.from?.kind === 'pdf' && b.from.pages) need(validPages(b.from.pages), 'from.pages: [first, last] or [[first, last], ...] PDF page')
  if (b.from?.kind === 'ebanglalibrary') need(/^https:\/\/www\.ebanglalibrary\.com\/books\//.test(b.from.url ?? ''), 'from.url: the book page on www.ebanglalibrary.com/books/')
  if (b.from?.kind === 'link') need(/^https?:\/\//.test(b.from.url ?? ''), 'from.url: the page to open')
  if (b.from?.kind === 'text') need(typeof b.source?.url === 'string' && /^https?:\/\//.test(b.source.url), 'source.url: where the text was copied from')
  return errs
}

/** The source site and address a book names in its credit. */
export function sourceOf(b) {
  if (b.source?.url) return { site: b.source.site ?? new URL(b.source.url).hostname, url: b.source.url }
  const f = b.from ?? {}
  if (f.kind === 'wikisource') {
    // Several pages (chapters, poems): the book's own page, the parent of the first one.
    const page = Array.isArray(f.page) ? (f.index ?? f.page[0].split('/').slice(0, -1).join('/')) : f.page
    return { site: f.lang === 'en' ? 'Wikisource' : 'Bangla Wikisource', url: `https://${f.lang ?? 'bn'}.wikisource.org/wiki/${encodeURI(page.replace(/ /g, '_'))}` }
  }
  if (f.kind === 'ebanglalibrary') return { site: 'eBanglaLibrary', url: f.url }
  if (f.kind === 'ia' || f.kind === 'ia-embed') return { site: 'Internet Archive', url: `https://archive.org/details/${f.id}` }
  if (f.kind === 'storyweaver') return { site: 'StoryWeaver (Pratham Books)', url: `https://storyweaver.org.in/en/stories/${f.slug}` }
  if (f.kind === 'link') return { site: new URL(f.url).hostname.replace(/^www\./, ''), url: f.url }
  return { site: '', url: '' }
}

// ---------------------------------------------------------------- text.md

/**
 * The story text format, written by hand or by the Wikisource import:
 *   # Heading            a chapter or poem title, starts a new page
 *   ![alt](address)      a picture, on its own line; the address is a web address or a file next to text.md
 *   ---                  a page break
 *   other lines          paragraphs, separated by a blank line; single line breaks are kept (poems)
 */
/** The site never shows the long dash (house style): the old books' long dashes become short ones. */
export const shortDashes = (s) => String(s).replace(/\u2014/g, '\u2013')

/** Old picture captions point to a page of the printed book ("[ পৃষ্ঠা ৬", "[Page 6]"): meaningless here, so dropped. */
export const dropPageRefs = (s) => String(s).replace(/[ \t]*\[\s*(?:পৃষ্ঠা|পৃঃ|পৃ\.|[Pp]age|p\.)\s*[০-৯0-9]+\s*\]?/g, '')

export function parseStoryText(md) {
  const blocks = []
  const paras = dropPageRefs(shortDashes(md)).replace(/\r\n/g, '\n').split(/\n\s*\n/)
  for (const raw of paras) {
    const lines = raw.split('\n')
    let buf = []
    const flush = () => {
      const text = buf.join('\n').trim()
      if (text) blocks.push({ type: 'p', text })
      buf = []
    }
    for (const line of lines) {
      const t = line.trim()
      const img = t.match(/^!\[([^\]]*)\]\((\S+)\)$/)
      if (img) {
        flush()
        blocks.push({ type: 'img', alt: img[1], src: img[2] })
      } else if (/^-{3,}$/.test(t)) {
        flush()
        blocks.push({ type: 'break' })
      } else if (/^#{1,3}\s+/.test(t)) {
        flush()
        blocks.push({ type: 'heading', text: t.replace(/^#{1,3}\s+/, '') })
      } else buf.push(line.replace(/\s+$/, ''))
    }
    flush()
  }
  return blocks
}

const norm = (t) => String(t).replace(/[\s\u200c\u200d]+/g, ' ').replace(/[।.:,!?'"‘’“”-]/g, '').trim()

/**
 * Removes what the cover and headings already say: the book title at the very start, and a line that only
 * repeats the heading just above it (Wikisource prints both a chapter link and the chapter title).
 */
export function tidyBlocks(blocks, title) {
  const out = []
  let lastHeading = null
  let textSince = false
  for (const b of blocks) {
    if (b.type === 'heading') {
      if (!out.some((x) => x.type === 'p') && norm(b.text) === norm(title)) {
        lastHeading = b.text
        textSince = false
        continue
      }
      lastHeading = b.text
      textSince = false
      out.push(b)
    } else if (b.type === 'p') {
      const n = norm(b.text)
      const repeats = !textSince && ((lastHeading && n === norm(lastHeading)) || (!out.some((x) => x.type === 'p') && n === norm(title)))
      if (repeats) continue
      textSince = true
      out.push(b)
    } else out.push(b)
  }
  return out
}

/** Cuts a paragraph that is longer than a page at sentence ends (Bangla দাঁড়ি or . ! ?). */
export function splitParagraph(text, budget) {
  if (countWords(text) <= budget) return [text]
  // A poem (lines kept with line breaks) is cut between lines; prose at sentence ends.
  const sentences = text.includes('\n') ? text.split(/(?<=\n)/) : (text.match(/[^।.!?]+[।.!?]+['’”"]*\s*|[^।.!?]+$/gu) ?? [text])
  const out = []
  let cur = ''
  for (const s of sentences) {
    if (cur && countWords(cur + s) > budget) {
      out.push(cur.trim())
      cur = ''
    }
    cur += s
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

/**
 * Lays the blocks out in pages. A picture starts a page and leaves room for about half a page of text; a heading
 * starts a page; text fills a page up to the level's word budget.
 */
export function paginate(blocks, level) {
  const budget = PAGE_WORDS[level] ?? PAGE_WORDS[2]
  const pages = []
  let page = null
  const words = (p) => p.text.reduce((n, t) => n + countWords(t), 0)
  const room = (p) => (p.img ? Math.round(budget * 0.55) : budget)
  const flush = () => {
    if (page && (page.img || page.text.length || page.heading)) pages.push(page)
    page = null
  }
  const open = () => (page ??= { text: [] })
  for (const b of blocks) {
    if (b.type === 'break') flush()
    else if (b.type === 'heading') {
      flush()
      open().heading = b.text
    } else if (b.type === 'img') {
      if (page && (page.img || words(page) > room({ img: true }))) flush()
      // A heading alone on its page keeps the picture under it.
      open().img = b.src
      if (b.alt) page.alt = b.alt
    } else {
      for (const part of splitParagraph(b.text, room(open()))) {
        if (page && page.text.length && words(page) + countWords(part) > room(page)) {
          flush()
        }
        open().text.push(part)
      }
    }
  }
  flush()
  return pages.map((p) => ({ ...p, words: words(p) + (p.heading ? countWords(p.heading) : 0) }))
}

// ---------------------------------------------------------------- Wikisource

const VOID = new Set(['img', 'br', 'hr', 'link', 'meta', 'input', 'wbr', 'source', 'col', 'area', 'base'])
const SKIP_CLASS = /\b(licenseContainer|licenseBanner|wst-license|PDlicense|ws-noexport|wikisource-header-template|mw-editsection|reference|references|pagenum|ws-pagenum|noprint|mw-empty-elt)\b/
const SKIP_TAG = new Set(['style', 'script', 'sup', 'table'])

export function decodeEntities(s) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', zwj: '‍', zwnj: '‌' }
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return code === 160 ? ' ' : String.fromCodePoint(code)
    }
    return named[e.toLowerCase()] ?? m
  })
}

const attr = (attrs, name) => attrs.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`))?.[1]

/**
 * Turns the HTML of a Wikisource page (action=parse) into text.md: paragraphs, poems with their line breaks,
 * centred bold lines as headings, and pictures as `![](wikisource-file:<name>)` (fetched later at full size).
 * The page header, page numbers and edit links are left out.
 */
export function wikisourceToText(html) {
  const out = []
  let para = null
  const stack = [] // { tag, skip }
  const skipping = () => stack.some((s) => s.skip)
  const startPara = () => (para ??= { text: '', bold: false, center: stack.some((s) => s.center) })
  const endPara = () => {
    if (!para) return
    const text = para.text
      .replace(/[​﻿]/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .trim()
    if (text) out.push(para.center && para.bold && !text.includes('\n') && countWords(text) <= 10 ? `# ${text}` : text)
    para = null
  }
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>|([^<]+)/g
  let m
  while ((m = re.exec(html))) {
    const [, close, rawTag, attrs = '', selfClose, text] = m
    if (text !== undefined) {
      if (skipping()) continue
      const t = decodeEntities(text).replace(/\n/g, ' ')
      if (!para && !t.trim()) continue
      startPara().text += t
      continue
    }
    if (!rawTag) continue
    const tag = rawTag.toLowerCase()
    if (close) {
      // Pop to the matching tag.
      for (let i = stack.length - 1; i >= 0; i--)
        if (stack[i].tag === tag) {
          stack.length = i
          break
        }
      if (!skipping() && (tag === 'p' || tag === 'div' || /^h[1-6]$/.test(tag) || tag === 'li')) {
        if (/^h[1-6]$/.test(tag) && para) {
          para.center = true
          para.bold = true
        }
        endPara()
      }
      continue
    }
    const cls = attr(attrs, 'class') ?? ''
    const style = attr(attrs, 'style') ?? ''
    const skip = SKIP_TAG.has(tag) || SKIP_CLASS.test(cls) || /display\s*:\s*none/.test(style)
    if (tag === 'img') {
      if (skipping() || skip) continue
      const w = Number(attr(attrs, 'data-file-width') ?? 0)
      const src = attr(attrs, 'src') ?? ''
      if (w < 120 || /\.svg/i.test(src)) continue
      const name = decodeURIComponent(src.split('/').filter((s) => /\.(jpe?g|png|gif|tiff?|webp)$/i.test(s))[0] ?? '').replace(/^\d+px-/, '')
      if (!name) continue
      endPara()
      out.push(`![](wikisource-file:${name.replace(/ /g, '_')})`)
      continue
    }
    if (tag === 'br') {
      if (!skipping() && para) para.text += '\n'
      continue
    }
    if (VOID.has(tag) || selfClose) continue
    if (!skipping() && (tag === 'p' || /^h[1-6]$/.test(tag) || tag === 'li')) endPara()
    if (!skipping() && (tag === 'b' || tag === 'strong')) {
      if (para) para.bold = true
      else startPara().bold = true
    }
    const center = /\b(wst-center|center|tiInherit)\b/.test(cls) || /text-align\s*:\s*center/.test(style)
    stack.push({ tag, skip, center })
    if (center && !skipping() && para && !para.text.trim()) para.center = true
  }
  endPara()
  return out.join('\n\n') + '\n'
}

// ---------------------------------------------------------------- eBanglaLibrary

/**
 * The chapter list of an eBanglaLibrary book page (or the parts of one chapter): links to lessons/ or topics/ in
 * page order, with their titles.
 */
export function eblSteps(html) {
  const out = []
  const seen = new Set()
  const re = /<a[^>]+href="(https:\/\/www\.ebanglalibrary\.com\/(?:lessons|topics)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g
  for (const m of html.matchAll(re)) {
    if (seen.has(m[1])) continue
    const title = decodeEntities(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    // Previous / next buttons repeat links with words like "Next"; real items have a title of their own.
    if (!title || /^(Back to Book|Previous|Next|Mark Complete)/i.test(title)) continue
    seen.add(m[1])
    out.push({ url: m[1], title })
  }
  return out
}

/** The text of one eBanglaLibrary chapter page as text.md paragraphs (each <br> or </p> ends one). */
export function eblText(html, { lines = false } = {}) {
  const start = html.indexOf('ld-tab-content')
  if (start < 0) return ''
  const open = html.indexOf('>', start) + 1
  // The block ends at its matching </div>.
  let depth = 1
  let i = open
  const tag = /<(\/?)div\b[^>]*>/g
  tag.lastIndex = open
  let m
  while ((m = tag.exec(html))) {
    depth += m[1] ? -1 : 1
    if (depth === 0) {
      i = m.index
      break
    }
  }
  let body = html.slice(open, i)
  body = body
    .replace(/<(script|style|button|ins|noscript)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<div[^>]*class="[^"]*(?:ebang-|code-block|sharedaddy|ld-)[^"]*"[\s\S]*?<\/div>/gi, '')
  const brk = lines ? '\n' : '\n\n'
  body = body
    .replace(/<br\s*\/?>/gi, brk)
    .replace(/<\/(p|h\d|blockquote|li)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
  return decodeEntities(body)
    .split(/\n{2,}/)
    .map((p) =>
      p
        .split('\n')
        .map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim())
        .filter(Boolean)
        .join('\n'),
    )
    .filter(Boolean)
    .join('\n\n')
}

/**
 * A chapter title without its number and the book title: "০১. চাঁদের পাহাড় – প্রথম পরিচ্ছেদ" is "প্রথম পরিচ্ছেদ". The
 * site's titles are "<book> – <chapter>", so the part after the last dash is the chapter.
 */
export function eblChapterTitle(title, bookTitle) {
  const t = title.normalize('NFC').replace(/^[০-৯0-9]+[.)]\s*/, '').replace(/\s*\((?:শেষ|সমাপ্ত)\)\s*$/, '').trim()
  const parts = t.split(/\s+[–-]\s+/)
  if (parts.length > 1) return parts.at(-1)
  const b = (bookTitle ?? '').normalize('NFC')
  return b && t.startsWith(b) && t.length > b.length ? t.slice(b.length).trim() : t
}

const NUMBER_WORDS = ['এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো', 'চোদ্দো', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'কুড়ি']

/**
 * Chapter breaks written as plain paragraphs become "# " headings: a contents list at the start (সূচিপত্র) is
 * dropped and its entries mark the chapters below it, and a paragraph that is only a chapter number (এক, দুই,
 * ১, ২) is a chapter too, or, inside a book of several stories (parts: 'break'), a page break.
 */
export function eblTidy(text, { parts = 'heading' } = {}) {
  let paras = text.split(/\n{2,}/)
  const toc = []
  if (paras[0]?.trim() === 'সূচিপত্র') {
    let i = 1
    while (i < paras.length && paras[i].length < 80 && !toc.includes(paras[i].trim())) toc.push(paras[i++].trim())
    paras = paras.slice(i)
  }
  const plain = (t) => t.normalize('NFC').replace(/\s+/g, ' ').trim()
  const tocSet = new Set(toc.map(plain))
  return paras
    .map((p) => {
      const t = plain(p)
      if (tocSet.has(t)) return `# ${eblChapterTitle(t)}`
      if (NUMBER_WORDS.includes(t) || /^[০-৯]{1,2}$/.test(t)) return parts === 'break' ? '---' : `# ${t}`
      return p
    })
    .join('\n\n')
}
