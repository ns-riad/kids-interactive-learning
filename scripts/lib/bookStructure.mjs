/**
 * Finds a textbook's structure from its OCR text: the page offset (PDF page of printed page 1, minus 1), the
 * last printed page, and the chapters with their start pages. Every function here is pure (no files, no
 * processes), so it is unit-tested, and checked against the eighteen hand-made books in books.ts.
 */

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

/** Bangla digits to ASCII digits; everything else unchanged. */
export const asciiDigits = (s) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
export const bnDigits = (s) => s.replace(/[0-9]/g, (d) => BN_DIGITS[d])

/** Characters OCR often reads in place of digits in page numbers. */
const DIGIT_LOOKALIKES = { O: '0', o: '0', l: '1', I: '1', '|': '1', S: '5', B: '8' }

/**
 * In Bangla books every printed digit is Bangla, and OCR reads some of them as Latin look-alikes: ৪ (four) as
 * 8, ৮ (eight) as b, ০ (zero) as o. A token made only of digits and these letters is read as a number.
 */
export const bookDigits = (text, lang) =>
  lang === 'bn'
    ? text.replace(/(^|[^A-Za-z0-9০-৯])([0-9০-৯boO]+)(?=$|[^A-Za-z0-9০-৯])/g, (m, pre, tok) =>
        /[0-9০-৯]/.test(tok) || /^[bo]{2,3}$/i.test(tok) ? pre + tok.replace(/8/g, '4').replace(/b/g, '8').replace(/[oO]/g, '0') : m,
      )
    : text

/** Whole-number tokens (1 to 3 digits, Bangla or ASCII) in a string, in order. */
export function numberTokens(text, lang) {
  const out = []
  for (const tok of asciiDigits(bookDigits(text, lang)).split(/[^0-9A-Za-z|]+/)) {
    if (/^[0-9]{1,3}$/.test(tok)) out.push(Number(tok))
    else if (/^[0-9OolISB|]{1,3}$/.test(tok) && /[0-9]/.test(tok)) out.push(Number([...tok].map((c) => DIGIT_LOOKALIKES[c] ?? c).join('')))
  }
  return out.filter((n) => n > 0)
}

/** Candidate printed page numbers of one OCR page: the numbers in its footer and header strips. */
export function pageNumberCandidates(page, lang) {
  const foot = numberTokens(page.footer ?? '', lang)
  const head = numberTokens(page.header ?? '', lang)
  // A footer usually ends with the page number; keep the last two footer tokens and the header's ends.
  return [...new Set([...foot.slice(-2), ...head.slice(0, 1), ...head.slice(-1)])]
}

/**
 * Vote on the offset: each page whose strip shows number n at PDF page i votes for offset i - n.
 * Returns the winning offset, its share of the readable pages, and the PDF pages that agreed.
 */
export function detectOffset(pages, lang, maxOffset = 30) {
  const votes = new Map()
  pages.forEach((page, idx) => {
    const pdfPage = idx + 1
    for (const n of pageNumberCandidates(page, lang)) {
      const off = pdfPage - n
      if (off < 0 || off > maxOffset) continue
      votes.set(off, (votes.get(off) ?? 0) + 1)
    }
  })
  let best = null
  for (const [off, n] of votes) if (!best || n > best.votes || (n === best.votes && off < best.offset)) best = { offset: off, votes: n }
  if (!best) return { offset: null, confidence: 0, agreeing: [] }
  const agreeing = pages.map((p, idx) => idx + 1).filter((pdfPage) => pageNumberCandidates(pages[pdfPage - 1], lang).includes(pdfPage - best.offset))
  return { offset: best.offset, confidence: best.votes / Math.max(1, pages.length), agreeing }
}

/** Lines of a page (needs `linesOf` from bookOcr). Kept separate so tests can pass plain line arrays. */
const CONTENTS_RE = /(সূচি\s*পত্র|সূচিপত্র|সূচী|সুচিপত্র|পাঠ্যসূচি|বিষয়বস্তু|\bcontents\b)/i
const GLOSSARY_RE = /(শব্দ\s?কোষ|শব্দ\s?ভা[ণন]্?ডা?র|শব্দার্থ|শব্দসংকেত|glossary|word\s*list)/i
/** Words that start a chapter line on a contents page or a chapter's first page. */
const CHAPTER_WORD_RE = /^(অধ্যায়|অধ্যায|অধ্যয়|অথ্যায়|অন্যায়|পাঠ|ইউনিট|পরিচ্ছেদ|chapter|unit|lesson)\b/i

/** PDF pages (1-based) that hold the table of contents: a page titled Contents, and the pages right after it that continue the list. */
export function findContentsPages(pageLines, searchFirst = 16) {
  const found = []
  for (let i = 0; i < Math.min(searchFirst, pageLines.length); i++) {
    const top = pageLines[i]
      .slice(0, 6)
      .map((l) => l.text)
      .join(' ')
    if (CONTENTS_RE.test(top)) found.push(i + 1)
  }
  if (found.length === 0) return []
  // A contents list that runs on: the next page has many lines ending in page numbers.
  const last = found[found.length - 1]
  for (let p = last + 1; p <= Math.min(last + 2, pageLines.length); p++) {
    const numbered = pageLines[p - 1].filter((l) => /[0-9০-৯]\s*$/.test(l.text.trim())).length
    if (numbered >= 5 && !found.includes(p)) found.push(p)
    else break
  }
  return found
}

/** Group words (from one or several OCR passes) into rows by their vertical centre. */
export function rowsOf(words) {
  const sorted = [...words].sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2))
  const rows = []
  for (const w of sorted) {
    const cy = w.y + w.h / 2
    const row = rows.find((r) => Math.abs(r.cy - cy) < Math.max(r.h, w.h) * 0.6)
    if (row) {
      row.words.push(w)
      row.cy = (row.cy * (row.words.length - 1) + cy) / row.words.length
      row.h = Math.max(row.h, w.h)
    } else rows.push({ cy, h: w.h, words: [w] })
  }
  for (const r of rows) r.words.sort((a, b) => a.x - b.x)
  return rows
}

/** Split a contents row into its title and page numbers: "অধ্যায়-৩: দুর্ঘটনা ও প্রাথমিক চিকিৎসা ২৬ - ৩৬". */
export function parseContentsRow(text, lang) {
  const tidy = (x) => x.replace(/[|]/g, ' ').replace(/\s+/g, ' ').trim()
  const raw = tidy(asciiDigits(text))
  const t = tidy(asciiDigits(bookDigits(text, lang)))
  // Page numbers at the end: "26 - 36", "26-36", "26".
  const m = /(\d{1,3})(?:\s*[-–‐to]+\s*(\d{1,3}))?\s*[.।]?$/.exec(t)
  if (!m) return { title: cleanTitle(t, lang), start: null, end: null }
  const start = Number(m[1])
  const end = m[2] ? Number(m[2]) : null
  // Read from Latin look-alikes ("bo" for ৮৯): a guess that the page headings may overrule.
  const guess = raw.length === t.length && /[boO]/.test(raw.slice(m.index, m.index + m[0].length))
  return { title: cleanTitle(t.slice(0, m.index), lang), start, end, ...(guess ? { guess: true } : {}) }
}

/** Drop a leading chapter label ("অধ্যায়-১:", "Chapter 2", "পাঠ ৩ :", "1.") and dot leaders from a title. */
export function cleanTitle(t, lang) {
  // In a Bangla book, Latin letters and symbols before the first Bangla word are OCR scraps ("vv সংখ্যা").
  if (lang === 'bn') {
    t = t.replace(/^[^\u0980-\u09FF]*/, '')
    // ...and after the last one ("সুখু আর দুখু oR": a page number that was not read as digits).
    t = t.replace(/(?<=[\u0980-\u09FF])[^\u0980-\u09FF]*$/, '')
    // A token that begins with a vowel sign is a broken fragment ("ে পাখির মতো").
    t = t.replace(/^[\u09BE-\u09CC\u09D7]\S*\s+/, '')
  }
  if (lang === 'en') {
    // "Unit 7 The Sundarbans", "Unit = At the Library": the label, its number, and scraps of the number column
    // ("WN", "S") before the title. "A" and "I" are words, so they stay.
    t = t.replace(/^\s*(chapter|unit|lesson)\b\s*(\d{1,2}\b)?\s*[:.)\-–=]?\s*/i, '')
    const toks = t.trim().split(/\s+/)
    while (toks.length > 2 && /^([^A-Za-z]+|[A-Z]{2,3}|[B-HJ-Z])$/.test(toks[0])) toks.shift()
    t = toks.join(' ')
  }
  // The chapter column's label ("প্রথম অধ্যায়") often lands in the same row.
  t = t.replace(/(প্রথম|দ্বিতীয়|তৃতীয়|চতুর্থ|পঞ্চম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ|ত্রয়োদশ|চতুর্দশ|পঞ্চদশ)\s*অধ্যায়/g, ' ')
  if (/\S\s+\S*ধ্যায়\s+\S/.test(t)) t = t.replace(/^\S*\s*\S*ধ্যায়\s+/, '')
  t = t.replace(/^\S*ধ্যায়\s+(?=\S)/, '')
  return asciiDigits(t)
    .replace(/\.{2,}|…+|_{2,}/g, ' ')
    .replace(/^\s*(অধ্যায়|অধ্যায|অধ্যয়|অথ্যায়|অন্যায়|পাঠ|ইউনিট|পরিচ্ছেদ|chapter|unit|lesson)?\s*[-–]?\s*\d{0,2}\s*[:：.)\-–]\s*/i, '')
    .replace(/^\s*(chapter|unit|lesson)\s*\d{1,2}\s+(?=\S)/i, '')
    .replace(/^\d{1,2}\s+(?=\D)/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Merge the rows of several passes over one contents page. Rows at the same height are one table row: the
 * title comes from the pass with the longest title, the page numbers from any pass that read them.
 */
/**
 * Split a page's words at a vertical gutter near the middle (a two-column contents list). Returns one or two
 * word lists, left column first.
 */
export function splitColumns(words) {
  if (words.length < 8) return [words]
  const x0 = Math.min(...words.map((w) => w.x))
  const span = Math.max(...words.map((w) => w.x + w.w)) - x0 || 1
  const bins = new Array(100).fill(0)
  for (const w of words) for (let b = Math.floor(((w.x - x0) / span) * 100); b <= Math.min(99, Math.floor(((w.x + w.w - x0) / span) * 100)); b++) bins[b]++
  let best = null
  for (let a = 30; a < 70; a++) {
    if (bins[a] > 2) continue
    let b = a
    while (b + 1 < 70 && bins[b + 1] <= 2) b++
    if (!best || b - a > best.b - best.a) best = { a, b }
    a = b
  }
  if (!best || best.b - best.a < 2) return [words]
  const cut = x0 + ((best.a + best.b) / 2 / 100) * span
  const left = words.filter((w) => w.x + w.w / 2 < cut)
  const right = words.filter((w) => w.x + w.w / 2 >= cut)
  // A real second column holds titles too, not only the page-number column of a one-column table.
  const titleWordsIn = (ws) => ws.filter((w) => (w.text.match(/[\p{L}\p{M}]/gu) ?? []).length >= 3).length
  return titleWordsIn(left) >= 5 && titleWordsIn(right) >= 5 ? [left, right] : [words]
}

export function mergeContentsPasses(passes, lang) {
  const rowsPerPass = passes.map((words) =>
    splitColumns(words).flatMap((col, c) => rowsOf(col).map((r) => ({ cy: r.cy + c * 100000, h: r.h, ...parseContentsRow(r.words.map((w) => w.text).join(' '), lang) }))),
  )
  // A thresholded pass sometimes fuses two printed rows into one tall row ("ভাষার শিক্ষাগুরুর খেলা মর্যাদা 107 112").
  // Drop a row when another pass holds two separate rows inside its height.
  const fused = (r, p) =>
    rowsPerPass.some((other, q) => {
      if (q === p) return false
      const inside = other.filter((o) => Math.abs(o.cy - r.cy) < r.h / 2 && o.h < r.h * 0.75)
      return inside.length >= 2 && Math.max(...inside.map((o) => o.cy)) - Math.min(...inside.map((o) => o.cy)) > Math.min(...inside.map((o) => o.h)) * 0.6
    })
  const merged = []
  for (const [p, all] of rowsPerPass.entries()) {
    const rows = all.filter((r) => !fused(r, p))
    for (const r of rows) {
      const same = merged.find((m) => Math.abs(m.cy - r.cy) < Math.min(m.h, r.h) * 0.6)
      if (!same) {
        merged.push({ ...r, titles: [r.title] })
        continue
      }
      same.titles.push(r.title)
      if (r.start != null && (same.start == null || (same.guess && !r.guess))) {
        same.start = r.start
        same.end = r.end
        same.guess = r.guess
      }
    }
  }
  // The longest title wins (a pass may drop a wrapped line), except where most passes agree on a title that the
  // longest one only adds scraps of the number column to ("দল রয়েল বেঙাল টাইগার", "Re My Home District").
  for (const m of merged) {
    const longest = [...m.titles].sort((a, b) => letters(b) - letters(a))[0]
    const votes = (t) => m.titles.filter((x) => x === t).length
    const inner = m.titles.find((t) => t !== longest && votes(t) >= 2 && votes(t) > votes(longest) && ` ${longest} `.includes(` ${t} `))
    m.title = inner || longest
    delete m.titles
  }
  return merged.sort((a, b) => a.cy - b.cy)
}

const words2 = (s) => (s.match(/[\p{L}\p{M}]+/gu) ?? []).length >= 2 || (s.match(/[\p{L}\p{M}]/gu) ?? []).length >= 6
const letters = (s) => (s.match(/[\p{L}\p{M}]/gu) ?? []).length

const HEADER_RE = /(প[ৃূ]ষ্[ঠট]া|শিরোনাম|বিষয়বস্[তধ]ু|অধ্যায়ের নাম|পাঠের নাম|\bpages?\b|\bcontents\b)/i
/** A row that is only column labels ("Unit Unit", "অধ্যায়", "Lesson No."). */
const LABEL_ONLY_RE = /^\s*((unit|lesson|chapter|no\.?|অধ্যায়|পাঠ|ক্রম|নং)\s*)+$/i
const EXERCISE_RE = /^(অনুশীলনী|অনুশীলন|মূল্যায়ন|পুনরালোচনা|exercise|review|revision|practice)(?=$|[\s\-–:.\d])/i

/**
 * Chapters from merged contents rows. Header and exercise rows are dropped; a glossary row is folded into the
 * chapter before it; a first chapter row with no number starts on page 1. When the list has two levels
 * (chapters in larger type with their lessons under them), the larger rows are the chapters.
 * Returns { entries: [{ title, start }], glossaryStart, lastPage, warnings }.
 */
export function chaptersFromRows(rows, { maxPage = Infinity } = {}) {
  const warnings = []
  let entries = []
  let glossaryStart = null
  let lastPage = null
  const titled = rows.filter((r) => letters(r.title) >= 2 && !CONTENTS_RE.test(r.title) && !HEADER_RE.test(r.title))
  // When most page numbers could not be read, rows without one stay as candidates: their start page is then
  // found from the page headings (see locateChapters).
  const keepUnnumbered = titled.filter((r) => r.start != null).length < titled.length * 0.6
  // Typical distance between rows: a row much closer than that to the one above is a wrapped title line.
  const gaps = titled
    .slice(1)
    .map((r, i) => r.cy - titled[i].cy)
    .filter((g) => g > 0 && g < 5000)
    .sort((a, b) => a - b)
  const rowGap = gaps[Math.floor(gaps.length / 2)] ?? Infinity
  let prevRow = null
  for (const r of rows) {
    const wrapped = prevRow && r.start == null && r.cy - prevRow.cy > 0 && r.cy - prevRow.cy < rowGap * 0.55 && entries.length && entries[entries.length - 1].row === prevRow
    if (wrapped && letters(r.title) >= 2) {
      entries[entries.length - 1].title += ` ${r.title}`
      continue
    }
    prevRow = r
    if (letters(r.title) < 2 || CONTENTS_RE.test(r.title) || HEADER_RE.test(r.title) || LABEL_ONLY_RE.test(r.title)) continue
    if (r.start == null) {
      // The first chapter's "1" is often lost in the table's border: a title row before any numbered row.
      if (keepUnnumbered && words2(r.title) && !GLOSSARY_RE.test(r.title) && !EXERCISE_RE.test(r.title)) entries.push({ title: r.title, start: null, h: r.h, row: r })
      else if (!entries.length && glossaryStart == null) entries.push({ title: r.title, start: null, h: r.h, row: r })
      // A row between numbered rows whose number was not read: placed later from the page headings.
      else if (entries.length && words2(r.title) && !GLOSSARY_RE.test(r.title) && !EXERCISE_RE.test(r.title)) entries.push({ title: r.title, start: null, h: r.h, row: r, between: true })
      continue
    }
    if (r.start < 1 || r.start > maxPage) continue
    if (GLOSSARY_RE.test(r.title)) {
      // The glossary closes the list: what follows on the page is notes, not chapters.
      glossaryStart = r.start
      lastPage = Math.max(lastPage ?? 0, r.end ?? r.start)
      break
    }
    if (r.end) lastPage = Math.max(lastPage ?? 0, r.end)
    if (EXERCISE_RE.test(r.title)) continue
    entries.push({ title: r.title, start: r.start, end: r.end, h: r.h, row: r, guess: r.guess })
  }
  // Rows without a number after the last numbered row are notes under the table, not chapters.
  if (!keepUnnumbered) {
    let lastNumbered = -1
    entries.forEach((e, i) => {
      if (e.start != null) lastNumbered = i
    })
    entries = entries.filter((e, i) => !e.between || i < lastNumbered)
  }
  if (!keepUnnumbered && entries.length && entries[0].start == null) {
    const firstNumbered = entries.find((e) => e.start != null)
    if (firstNumbered && firstNumbered.start > 1) {
      entries[0].start = 1
      entries[0].between = false
    } else entries.shift()
  }
  // Two levels: a chapter row's page range holds its lessons, and its first lesson starts on the same page
  // ("1-27" then "1-6"). Chapters cover the book without gaps, so a row starting right after a chapter's
  // last page opens the next chapter even when its own range was misread.
  const parents = entries.filter((e, i) => {
    const n = entries[i + 1]
    return e.end && n && n.start === e.start && (n.end ?? n.start) < e.end
  })
  if (parents.length >= 2) {
    const chapters = []
    let until = 0
    for (const e of entries) {
      if (parents.includes(e)) {
        chapters.push(e)
        until = e.end
      } else if (until && e.start > until) {
        // A chapter whose own row was misread: it runs until the next chapter row, or to the end.
        chapters.push(e)
        const nextParent = parents.find((p) => p.start > e.start)
        until = nextParent ? nextParent.start - 1 : Infinity
      }
    }
    warnings.push(`The contents list has ${chapters.length} chapters with lessons under them; the chapters are used.`)
    entries = chapters
  }
  // Mark rows whose page number breaks the page order (a misread number); locateChapters repairs them.
  const numbered = entries.filter((e) => e.start != null)
  const inOrder = new Set(longestIncreasing(numbered))
  const out = entries.map(({ title, start, guess }, i) => ({
    title,
    start: start != null && !inOrder.has(entries[i]) ? null : start,
    misread: start != null && !inOrder.has(entries[i]),
    ...(guess ? { guess } : {}),
  }))
  const misread = out.filter((e) => e.misread).length
  if (misread) warnings.push(`${misread} contents page number${misread > 1 ? 's were' : ' was'} out of page order; the start page was looked up from the page headings.`)
  return { entries: out, glossaryStart, lastPage, warnings }
}

function longestIncreasing(entries) {
  const n = entries.length
  const len = new Array(n).fill(1)
  const prev = new Array(n).fill(-1)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++)
      if (entries[j].start < entries[i].start && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1
        prev[i] = j
      }
  let best = 0
  for (let i = 1; i < n; i++) if (len[i] > len[best]) best = i
  const out = []
  for (let i = n ? best : -1; i !== -1; i = prev[i]) out.unshift(entries[i])
  return out
}

/**
 * Fallback when there is no readable contents page: chapter openings found in the body. A page opens a chapter
 * when one of its top lines is a chapter label ("অধ্যায় ১", "Unit 3", "Lesson 2"), and its title is the
 * largest text near the top.
 */
export function chaptersFromHeadings(pageLines, offset, lastPage) {
  const entries = []
  for (let printed = 1; printed <= lastPage; printed++) {
    const lines = pageLines[printed + offset - 1]
    if (!lines?.length) continue
    const top = lines.filter((l) => l.y < (lines[0].y ?? 0) + 400).slice(0, 5)
    const label = top.find((l) => CHAPTER_WORD_RE.test(l.text.trim()) && /[0-9০-৯]/.test(l.text))
    if (!label) continue
    const big = [...top].filter((l) => l !== label && letters(l.text) >= 3).sort((a, b) => b.wordHeight - a.wordHeight)[0]
    entries.push({ title: cleanTitle(big?.text ?? label.text), start: printed })
  }
  return entries
}

/** Find the glossary pages near the end of the book (for word-meaning questions). */
export function findGlossaryPages(pageLines, offset, lastPage) {
  const out = []
  for (let printed = Math.max(1, lastPage - 12); printed <= lastPage; printed++) {
    const lines = pageLines[printed + offset - 1] ?? []
    if (lines.slice(0, 4).some((l) => GLOSSARY_RE.test(l.text))) out.push(printed)
    else if (out.length && printed === out[out.length - 1] + 1) out.push(printed)
  }
  return out
}

const titleWords = (s) => (s.toLowerCase().match(/[\p{L}\p{M}]{2,}/gu) ?? []).filter((w) => !['and', 'the', 'of', 'to', 'a', 'ও', 'এবং'].includes(w))

/** How much of a title appears in a text (share of its words). */
export function titleMatch(title, text) {
  const tw = titleWords(title)
  if (!tw.length) return 0
  const have = new Set(titleWords(text))
  return tw.filter((w) => have.has(w)).length / tw.length
}

/**
 * Settle every chapter's start page. A row with a page number in order is kept; a row without one (or with a
 * misread one) gets the first page after the previous chapter, and before the next known start, whose header
 * strip or top lines show the title. Rows that cannot be placed are left out.
 * `topText(printed)` gives a page's header and first lines.
 */
export function locateChapters(entries, { topText, lastPage }) {
  const out = []
  const opens = (title, p) => titleMatch(title, topText(p)) >= 0.6 && (p === 1 || titleMatch(title, topText(p - 1)) < 0.6)
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]
    const lo = (out.length ? out[out.length - 1].start : 0) + 1
    const nextKnown = entries.slice(i + 1).find((x) => x.start != null)
    const hi = nextKnown ? nextKnown.start - 1 : lastPage
    // The page where the chapter's heading first shows, between the chapter before and the next known start.
    let found = null
    if (titleWords(e.title).length >= 1) for (let p = lo; p <= hi && found == null; p++) if (opens(e.title, p) || (p === lo && e.start == null && titleMatch(e.title, topText(p)) >= 0.6)) found = p
    if (e.start != null) {
      // A number read wrongly can still be in order: trust the heading when it is elsewhere and not on that page.
      const start = e.guess && found != null && found !== e.start && !opens(e.title, e.start) ? found : e.start
      if (!out.length || start > out[out.length - 1].start) out.push({ title: e.title, start })
      continue
    }
    if (found != null) out.push({ title: e.title, start: found })
  }
  return out
}

/** A title line without page numbers, bars and stray symbols. */
const tidyTitle = (t) =>
  asciiDigits(t)
    .replace(/[|©®¢¥@*_~<>{}\[\]]/g, ' ')
    .replace(/^[\s\d.:)\-–]+|[\s\d.:(\-–]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * The cleanest spelling of a chapter title: the contents title, or a line from the chapter's first pages
 * (running header, opening heading) that says the same thing in a tidier way.
 */
export function betterTitle(title, lines) {
  let best = tidyTitle(title)
  let bestScore = 0
  // English contents are read cleanly, so a heading that drops one of their words ("Time Together" for
  // "Quality Time Together") is a worse spelling, not a better one.
  const latin = !/[\u0980-\u09FF]/.test(title)
  for (const raw of lines) {
    const line = tidyTitle(raw)
    if (!line || line.length > 80) continue
    if (latin && titleMatch(title, line) < 1) continue
    const score = Math.min(titleMatch(title, line), titleMatch(line, title))
    if (score >= 0.5 && score > bestScore) {
      best = line
      bestScore = score
    }
  }
  // Trim OCR scraps at either end: words the contents title does not have.
  const own = new Set(title.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [])
  // A single Latin letter the title does not have ("L At the Library", "W W A Field Trip") is a scrap too.
  const keep = (w) => (w.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? []).every((part) => own.has(part)) || !w.match(latin ? /\p{L}/u : /[\p{L}\p{M}]{2,}/u)
  // In a Bangla title, Latin words are OCR scraps.
  if (/[\u0980-\u09FF]/.test(best))
    best = best
      .replace(/(^|\s)[A-Za-z]+(?=\s|$)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const ws = best.split(' ')
  while (ws.length > 1 && !keep(ws[0]) && own.size) ws.shift()
  while (ws.length > 1 && !keep(ws[ws.length - 1]) && own.size) ws.pop()
  return ws.join(' ').replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M})]+$/gu, '')
}

/**
 * Pages after the last numbered page that still carry the book's content (a closing page, a glossary page
 * whose number was not read): kept until the back cover.
 */
export function extendLastPage(lastPage, { offset, pages, confidence = 1 }) {
  // From the back: skip the back cover (the last PDF page, or pages marked for free distribution) and blank
  // pages; the page before them is the last page of the book. Trusted when it is close to the numbered pages.
  const backCover = (p) => /বিনামূল্যে বিতরণ|free distribution|not for sale/i.test(`${p.footer ?? ''} ${p.header ?? ''} ${p.words.map((w) => w.text).join(' ')}`)
  let pdf = pages.length - 1
  while (pdf > 0 && (backCover(pages[pdf - 1]) || pages[pdf - 1].words.length < 15)) pdf--
  const fromEnd = pdf - offset
  return fromEnd > lastPage && fromEnd - lastPage <= (confidence < 0.3 ? 12 : 6) ? fromEnd : lastPage
}

/**
 * The last printed page: the highest page number that agrees with the offset, capped by the contents list's
 * last page when there is one.
 */
export function detectLastPage({ agreeing, offset, pdfPages, contentsLast }) {
  const fromNumbers = agreeing.length ? Math.max(...agreeing) - offset : null
  const candidates = [fromNumbers, contentsLast].filter((n) => n != null && n + offset <= pdfPages)
  if (candidates.length === 0) return Math.max(1, pdfPages - offset - 1)
  return Math.max(...candidates)
}

/**
 * The whole structure of a book from its OCR pages.
 * `pages`: OCR pages (with footer/header strips); `pageLines`: their lines; `contents`: Map of PDF page to the
 * merged-pass words of each contents page (from ocrContentsPage).
 * Returns { pdfPageOffset, lastPage, toc: [{ no, title, start }], glossaryPages, confidence, warnings, method }.
 */
export function detectBookStructure({ pages, pageLines, contents, lang }) {
  const warnings = []
  const pdfPages = pages.length
  const off = detectOffset(pages, lang)
  if (off.offset == null) throw new Error('No printed page numbers could be read, so the first printed page is unknown. Pass --offset.')
  if (off.confidence < 0.3) warnings.push(`Only ${Math.round(off.confidence * 100)}% of pages showed a readable page number; check the offset (${off.offset}).`)

  // Contents pages: front-matter pages whose rows read as a table of titles with page numbers.
  const maxPage = pdfPages - off.offset
  const usedContents = []
  let rows = []
  for (const [pdfPage, passes] of contents) {
    if (pdfPage > off.offset) continue
    const merged = mergeContentsPasses(passes, lang)
    const numbered = new Set(merged.filter((r) => r.start != null && r.start <= maxPage && letters(r.title) >= 2).map((r) => r.start)).size
    const titled = merged.slice(0, 4).some((r) => CONTENTS_RE.test(r.title))
    if (numbered >= 3 && (titled || numbered >= 5)) {
      usedContents.push(pdfPage)
      rows.push(...merged)
    }
  }
  const fromContents = chaptersFromRows(rows, { maxPage })
  warnings.push(...fromContents.warnings)
  const lastPage = extendLastPage(detectLastPage({ agreeing: off.agreeing, offset: off.offset, pdfPages, contentsLast: fromContents.lastPage }), {
    offset: off.offset,
    pages,
    confidence: off.confidence,
  })
  const topText = (printed) => {
    const page = pages[printed + off.offset - 1]
    const lines = pageLines[printed + off.offset - 1] ?? []
    return `${page?.header ?? ''} ${lines
      .slice(0, 6)
      .map((l) => l.text)
      .join(' ')}`
  }

  let entries = locateChapters(fromContents.entries, { topText, lastPage })
  let method = 'contents'
  const headings = chaptersFromHeadings(pageLines, off.offset, lastPage)
  if (entries.length < 2) {
    method = 'headings'
    entries = headings
    warnings.push(
      usedContents.length
        ? 'The contents page could not be read; chapters were found from chapter headings instead.'
        : 'No contents page was found; chapters were found from chapter headings instead.',
    )
  } else if (headings.length >= 2) {
    // Cross-check: how many contents starts also open with a chapter heading in the body.
    const hs = new Set(headings.map((h) => h.start))
    const matched = entries.filter((e) => hs.has(e.start)).length
    if (matched < entries.length / 2) warnings.push(`Only ${matched} of ${entries.length} chapter starts matched a chapter heading in the body; check the start pages.`)
  }
  if (entries.length && entries[0].start !== 1 && entries[0].start <= 3) entries[0] = { ...entries[0], start: 1 }
  entries = entries.filter((e) => e.start <= lastPage)
  const glossaryPages = findGlossaryPages(pageLines, off.offset, lastPage)
  const confidence = Math.min(1, off.confidence * 2) * (method === 'contents' ? 1 : 0.6) * (entries.length ? 1 : 0)
  const linesNear = (printed) => {
    const out = []
    for (const p of [printed, printed + 1]) {
      const page = pages[p + off.offset - 1]
      if (page?.header) out.push(page.header)
    }
    for (const l of (pageLines[printed + off.offset - 1] ?? []).slice(0, 6)) out.push(l.text)
    return out
  }
  return {
    pdfPageOffset: off.offset,
    pdfPages,
    lastPage,
    // Bangla titles keep the book's own digits ("সংখ্যা (১ থেকে ১০)"); digits are read as ASCII only to parse them.
    toc: entries.map((e, i) => ({ no: i + 1, title: lang === 'bn' ? bnDigits(betterTitle(e.title, linesNear(e.start))) : betterTitle(e.title, linesNear(e.start)), start: e.start })),
    glossaryPages,
    confidence: Math.round(confidence * 100) / 100,
    contentsPages: usedContents,
    warnings,
    method,
  }
}

/** Letter groups Bangla OCR often swaps: [read as, meant]. */
const OCR_CONFUSIONS = [
  ['ত্ত', 'ক্ত'],
  ['ক্ত', 'ত্ত'],
  ['ঞ্চ', 'ঙ্ক'],
  ['ঞ্জ', 'ঙ্ক'],
  ['ন্ন', 'ন্ম'],
  ['ব', 'র'],
  ['র', 'ব'],
  ['ড়', 'ঢ়'],
  ['ু', 'ূ'],
  ['ূ', 'ু'],
]

/** Count every word of the book's OCR text (to fix titles from the body's usual spelling). */
export function vocabularyOf(pageLines) {
  const v = new Map()
  for (const lines of pageLines) for (const l of lines) for (const w of l.text.split(/[\s,।?!.;:'"()\-–]+/)) if (w) v.set(w, (v.get(w) ?? 0) + 1)
  return v
}

/** Replace each word of a title with a one-swap spelling that the book uses at least 3 times as often. */
export function fixWithVocabulary(text, vocab) {
  return text
    .split(' ')
    .map((w) => {
      const own = vocab.get(w) ?? 0
      let best = w
      let bestCount = own
      for (const [a, b] of OCR_CONFUSIONS) {
        let i = w.indexOf(a)
        while (i !== -1) {
          const alt = w.slice(0, i) + b + w.slice(i + a.length)
          const n = vocab.get(alt) ?? 0
          if (n >= Math.max(2, bestCount * 3)) {
            best = alt
            bestCount = n
          }
          i = w.indexOf(a, i + 1)
        }
      }
      return best
    })
    .join(' ')
}
