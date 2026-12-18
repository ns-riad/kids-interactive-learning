/**
 * Pure helpers for importing or updating textbook PDFs in the curriculum
 * without manual code edits or LLM intervention.
 */

export const VALID_SUBJECTS = ['bangla', 'english', 'math', 'science', 'bgs', 'religion']

export const SUBJECT_DEFAULTS = {
  bangla: { titleBn: 'আমার বাংলা বই', titleEn: 'My Bangla Book', lang: 'bn' },
  english: { titleBn: 'English for Today', titleEn: 'English for Today', lang: 'en' },
  math: { titleBn: 'প্রাথমিক গণিত', titleEn: 'Primary Mathematics', lang: 'bn' },
  science: { titleBn: 'প্রাথমিক বিজ্ঞান', titleEn: 'Elementary Science', lang: 'bn' },
  bgs: { titleBn: 'বাংলাদেশ ও বিশ্বপরিচয়', titleEn: 'Bangladesh and Global Studies', lang: 'bn' },
  religion: { titleBn: 'ইসলাম শিক্ষা', titleEn: 'Islam Education', lang: 'bn' },
}

const EM_DASH = '\u2014'
const BOOK_ID_RE = /^c([1-5])-(bangla|english|math|science|bgs|religion)$/

/** Validate and decompose a canonical book id like `c5-bangla`. */
export function parseBookId(id) {
  const clean = String(id ?? '').trim()
  const match = BOOK_ID_RE.exec(clean)
  if (!match) {
    throw new Error(`Invalid book id "${clean}". Expected c<1-5>-<subject> where subject is one of: ${VALID_SUBJECTS.join(', ')}.`)
  }
  return { id: clean, classNo: Number(match[1]), subject: match[2] }
}

/** Convert `c5-bangla` -> `c5Bangla`. */
export function idToVarName(id) {
  const { classNo, subject } = parseBookId(id)
  return `c${classNo}${subject[0].toUpperCase()}${subject.slice(1)}`
}

/** Best-effort hint from a PDF path like `books/class5/NCTB_Class_05_Bangla.pdf`. */
export function inferMetaFromPdfPath(relPath) {
  const tokenized = String(relPath ?? '')
    .replace(/\\/g, '/')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
  const classMatch = /\bclass\s*0*([1-5])\b/.exec(tokenized)
  const classNo = classMatch ? Number(classMatch[1]) : undefined

  // Bangla last: Bangla-medium prints of other subjects say "bangla" too ("Math_G4_Bangla").
  const patterns = [
    ['bgs', /\b(?:bgs|global)\b/],
    ['math', /\bmath(?:ematics)?\b/],
    ['science', /\bscience\b/],
    ['english', /\benglish\b/],
    ['religion', /\b(?:religion|islam|hindu|christian|buddhist)\b/],
    ['bangla', /\bbangla\b/],
  ]
  const found = patterns.find(([, re]) => re.test(tokenized))
  const subject = found ? found[0] : undefined
  const suggestedId = classNo && subject ? `c${classNo}-${subject}` : undefined
  return { classNo, subject, suggestedId }
}

/** Escape a string for single-quoted TypeScript/JS literals. */
export function escapeSingleQuoted(text) {
  return String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ')
}

/** Escape a file path for PostScript `(...)` string literals passed to Ghostscript. */
export function escapePostScriptString(text) {
  return String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function assertNoEmDash(value, context) {
  if (String(value ?? '').includes(EM_DASH)) {
    throw new Error(`${context} contains a long em dash character, which is disallowed by project rules.`)
  }
}

function toPositiveInt(value, label) {
  const n = Number(value)
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`${label} must be a positive integer (got "${value}").`)
  }
  return n
}

/**
 * Parse a TOC definition from plain text or JSON.
 *
 * Text format (lines starting with `#` and blank lines are ignored):
 *   1 | পাঠের বাংলা শিরোনাম | English title
 *   12 | দ্বিতীয় পাঠ | Second Lesson
 *
 * Optional unit markers (for unit-based books like English):
 *   @unit ইউনিট ১ | Unit 1
 *   1 | Lesson 1 | Lesson 1
 *
 * Also accepts JSON:
 *   - [[start, bn, en], ...]
 *   - [{ start, bn, en }, ...]
 *   - { units: [{ title: [bn, en], rows: [[start, bn, en], ...] }] }
 */
export function parseTocText(rawText) {
  const trimmed = String(rawText ?? '').trim()
  if (!trimmed) throw new Error('TOC input is empty.')

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    return parseJsonToc(JSON.parse(trimmed))
  }

  const lines = trimmed.split(/\r?\n/)
  const groups = []
  let currentGroup = null

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1
    const line = lines[i].trim()
    if (!line || line.startsWith('#')) continue

    if (line.toLowerCase().startsWith('@unit')) {
      const rest = line.slice(5).trim()
      const parts = splitTocColumns(rest)
      if (!parts[0]) throw new Error(`Line ${lineNo}: expected "@unit <Bangla title> | <English title>".`)
      const bn = parts[0]
      const en = parts[1] || bn
      assertNoEmDash(bn, `Unit title on line ${lineNo}`)
      assertNoEmDash(en, `Unit title on line ${lineNo}`)
      currentGroup = { title: [bn, en], rows: [] }
      groups.push(currentGroup)
      continue
    }

    const parts = splitTocColumns(line)
    if (parts.length < 2) {
      throw new Error(`Line ${lineNo}: expected "<startPage> | <Bangla title> | <English title>".`)
    }
    const start = toPositiveInt(parts[0], `Line ${lineNo} start page`)
    const bn = parts[1]
    const en = parts[2] || bn
    if (!bn) throw new Error(`Line ${lineNo}: lesson title cannot be empty.`)
    assertNoEmDash(bn, `Lesson title on line ${lineNo}`)
    assertNoEmDash(en, `Lesson title on line ${lineNo}`)

    if (!currentGroup) {
      currentGroup = { title: null, rows: [] }
      groups.push(currentGroup)
    }
    currentGroup.rows.push([start, bn, en])
  }

  return buildTocFromGroups(groups)
}

function splitTocColumns(line) {
  const delimiter = line.includes('|') ? '|' : '\t'
  return line.split(delimiter).map((part) => part.trim())
}

function parseJsonToc(data) {
  if (Array.isArray(data)) {
    const rows = data.map((entry, idx) => normalizeRow(entry, `TOC item ${idx + 1}`))
    return buildTocFromGroups([{ title: null, rows }])
  }
  if (data && typeof data === 'object' && Array.isArray(data.units)) {
    const groups = data.units.map((u, idx) => {
      const [bn, en] = Array.isArray(u.title)
        ? [String(u.title[0] ?? '').trim(), String(u.title[1] ?? u.title[0] ?? '').trim()]
        : [String(u.bn ?? u.title?.bn ?? '').trim(), String(u.en ?? u.title?.en ?? u.bn ?? '').trim()]
      if (!bn) throw new Error(`Unit ${idx + 1} has an empty title.`)
      const rows = (u.rows ?? []).map((r, rIdx) => normalizeRow(r, `Unit ${idx + 1} row ${rIdx + 1}`))
      return { title: [bn, en || bn], rows }
    })
    return buildTocFromGroups(groups)
  }
  if (data && typeof data === 'object' && Array.isArray(data.toc)) {
    const rows = data.toc.map((entry, idx) => normalizeRow(entry, `TOC item ${idx + 1}`))
    return buildTocFromGroups([{ title: null, rows }])
  }
  throw new Error('Unsupported JSON TOC format.')
}

function normalizeRow(entry, label) {
  if (Array.isArray(entry)) {
    const start = toPositiveInt(entry[0], `${label} start`)
    const bn = String(entry[1] ?? '').trim()
    const en = String(entry[2] ?? bn).trim()
    if (!bn) throw new Error(`${label} has an empty title.`)
    return [start, bn, en || bn]
  }
  if (entry && typeof entry === 'object') {
    const start = toPositiveInt(entry.start, `${label} start`)
    const bn = String(entry.bn ?? entry.title?.bn ?? '').trim()
    const en = String(entry.en ?? entry.title?.en ?? bn).trim()
    if (!bn) throw new Error(`${label} has an empty title.`)
    return [start, bn, en || bn]
  }
  throw new Error(`Invalid row at ${label}.`)
}

function buildTocFromGroups(groups) {
  const nonEmpty = groups.filter((g) => g.rows.length > 0)
  if (!nonEmpty.length) throw new Error('TOC has no lessons.')
  const hasUnits = nonEmpty.some((g) => g.title !== null)
  if (hasUnits && nonEmpty.some((g) => g.title === null)) {
    throw new Error('When using @unit headers, every lesson must belong to a @unit section.')
  }

  if (!hasUnits) {
    const rows = nonEmpty.flatMap((g) => g.rows)
    return {
      units: undefined,
      groups: undefined,
      toc: rows.map(([start, bn, en], i) => ({ no: i + 1, start, title: { bn, en } })),
    }
  }

  const units = []
  const toc = []
  nonEmpty.forEach((group, uIdx) => {
    const [bn, en] = group.title
    units.push({ no: uIdx + 1, title: { bn, en } })
    group.rows.forEach(([start, rbn, ren], lIdx) => {
      toc.push({
        no: toc.length + 1,
        start,
        unit: uIdx + 1,
        unitLesson: lIdx + 1,
        title: { bn: rbn, en: ren },
      })
    })
  })
  return { units, groups: nonEmpty, toc }
}

/**
 * Validate and normalize a full book import specification against all curriculum invariants.
 */
export function validateBookSpec(rawSpec) {
  const { id, classNo, subject } = parseBookId(rawSpec.id)
  if (rawSpec.classNo !== undefined && Number(rawSpec.classNo) !== classNo) {
    throw new Error(`classNo ${rawSpec.classNo} does not match book id "${id}".`)
  }
  if (rawSpec.subject !== undefined && rawSpec.subject !== subject) {
    throw new Error(`subject "${rawSpec.subject}" does not match book id "${id}".`)
  }

  const defaults = SUBJECT_DEFAULTS[subject]
  const lang = rawSpec.lang ?? defaults.lang
  if (lang !== 'bn' && lang !== 'en') {
    throw new Error(`lang must be "bn" or "en" (got "${lang}").`)
  }

  const titleBn = String(rawSpec.title?.bn ?? defaults.titleBn).trim()
  const titleEn = String(rawSpec.title?.en ?? defaults.titleEn).trim()
  if (!titleBn || !titleEn) throw new Error('Book titles (bn and en) must not be empty.')
  assertNoEmDash(titleBn, 'title.bn')
  assertNoEmDash(titleEn, 'title.en')

  const pdfPath = String(rawSpec.pdfPath ?? '')
    .replace(/\\/g, '/')
    .trim()
  if (!pdfPath) throw new Error('pdfPath is required.')

  const pdfPageOffset = Number(rawSpec.pdfPageOffset)
  if (!Number.isInteger(pdfPageOffset) || pdfPageOffset < 0) {
    throw new Error(`pdfPageOffset must be an integer >= 0 (got "${rawSpec.pdfPageOffset}").`)
  }

  const pdfPages = toPositiveInt(rawSpec.pdfPages, 'pdfPages')
  const lastPage = toPositiveInt(rawSpec.lastPage, 'lastPage')

  if (lastPage + pdfPageOffset > pdfPages) {
    throw new Error(`lastPage (${lastPage}) + pdfPageOffset (${pdfPageOffset}) = ${lastPage + pdfPageOffset} exceeds pdfPages (${pdfPages}).`)
  }

  const toc = Array.isArray(rawSpec.toc) ? rawSpec.toc : []
  if (!toc.length) throw new Error('Book TOC must contain at least one lesson.')

  for (let i = 0; i < toc.length; i++) {
    const entry = toc[i]
    toPositiveInt(entry.start, `TOC entry ${i + 1} start`)
    assertNoEmDash(entry.title?.bn, `TOC entry ${i + 1} bn`)
    assertNoEmDash(entry.title?.en, `TOC entry ${i + 1} en`)
    if (!entry.title?.bn || !entry.title?.en) {
      throw new Error(`TOC entry ${i + 1} requires both bn and en titles.`)
    }
    if (i > 0 && entry.start < toc[i - 1].start) {
      throw new Error(`TOC start pages must be non-decreasing: lesson ${i + 1} starts at ${entry.start} after ${toc[i - 1].start}.`)
    }
  }

  const lastTocStart = toc[toc.length - 1].start
  if (lastTocStart > lastPage) {
    throw new Error(`Last lesson starts on printed page ${lastTocStart}, which is past lastPage (${lastPage}).`)
  }

  const editionYear = rawSpec.editionYear ? Number(rawSpec.editionYear) : new Date().getFullYear()
  const coverPage = rawSpec.coverPage ? toPositiveInt(rawSpec.coverPage, 'coverPage') : 1
  if (coverPage > pdfPages) {
    throw new Error(`coverPage (${coverPage}) exceeds pdfPages (${pdfPages}).`)
  }

  return {
    id,
    varName: idToVarName(id),
    classNo,
    subject,
    lang,
    title: { bn: titleBn, en: titleEn },
    pdfPath,
    pdfPageOffset,
    pdfPages,
    lastPage,
    coverPage,
    editionYear,
    units: rawSpec.units,
    groups: rawSpec.groups,
    toc,
  }
}

/** Return filenames like `p121.webp` beyond the new `pdfPages` count so stale pages get pruned. */
export function staleTrailingPageFiles(files, pdfPages) {
  const stale = []
  for (const name of files) {
    const match = /^p(\d{3,})\.webp$/.exec(name)
    if (match && Number(match[1]) > pdfPages) stale.push(name)
  }
  return stale.sort()
}

/** Format a TypeScript `const <var>: Book = { ... }` declaration matching `src/content/curriculum/books.ts`. */
export function formatBookBlock(spec) {
  const lines = []
  const unitNote = spec.units?.length ? ` across ${spec.units.length} units and ${spec.toc.length} lessons` : ` across ${spec.toc.length} lessons`
  const comment = `/** Class ${spec.classNo} ${spec.title.en} (${spec.title.bn}), ${spec.editionYear}: ${spec.pdfPageOffset} front-matter pages and ${spec.lastPage} teaching pages${unitNote}. */`
  assertNoEmDash(comment, 'Generated comment')

  lines.push(comment)
  lines.push(`const ${spec.varName}: Book = {`)
  lines.push(`  id: '${spec.id}',`)
  lines.push(`  classNo: ${spec.classNo},`)
  lines.push(`  subject: '${spec.subject}',`)
  lines.push(`  lang: '${spec.lang}',`)
  lines.push(`  title: { bn: '${escapeSingleQuoted(spec.title.bn)}', en: '${escapeSingleQuoted(spec.title.en)}' },`)
  lines.push(`  pdfPageOffset: ${spec.pdfPageOffset},`)
  lines.push(`  pdfPages: ${spec.pdfPages},`)
  lines.push(`  lastPage: ${spec.lastPage},`)

  if (spec.units?.length) {
    lines.push('  ...unitLessons([')
    for (let u = 0; u < spec.units.length; u++) {
      const unit = spec.units[u]
      const rows = spec.toc.filter((item) => item.unit === unit.no)
      lines.push('    [')
      lines.push(`      ['${escapeSingleQuoted(unit.title.bn)}', '${escapeSingleQuoted(unit.title.en)}'],`)
      lines.push('      [')
      for (const row of rows) {
        lines.push(`        [${row.start}, '${escapeSingleQuoted(row.title.bn)}', '${escapeSingleQuoted(row.title.en)}'],`)
      }
      lines.push('      ],')
      lines.push('    ],')
    }
    lines.push('  ]),')
  } else {
    lines.push('  toc: lessons([')
    for (const row of spec.toc) {
      lines.push(`    [${row.start}, '${escapeSingleQuoted(row.title.bn)}', '${escapeSingleQuoted(row.title.en)}'],`)
    }
    lines.push('  ]),')
  }
  lines.push('}')
  return lines.join('\n')
}

function findMatchingBraceEnd(src, openBraceIndex) {
  let depth = 0
  let quote = null
  let escaped = false
  let inLineComment = false
  let inBlockComment = false

  for (let i = openBraceIndex; i < src.length; i++) {
    const ch = src[i]
    const next = src[i + 1]

    if (inLineComment) {
      if (ch === '\n') inLineComment = false
      continue
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false
        i++
      }
      continue
    }
    if (quote) {
      if (escaped) {
        escaped = false
      } else if (ch === '\\') {
        escaped = true
      } else if (ch === quote) {
        quote = null
      }
      continue
    }
    if (ch === '/' && next === '/') {
      inLineComment = true
      i++
      continue
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true
      i++
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      continue
    }
    if (ch === '{') {
      depth++
    } else if (ch === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  throw new Error('Could not find matching closing brace in target file.')
}

function upsertObjectMapEntry(src, blockStartRegex, key, value, indent = '  ') {
  const startMatch = blockStartRegex.exec(src)
  if (!startMatch) throw new Error(`Could not find declaration matching ${blockStartRegex}.`)
  const openBrace = startMatch.index + startMatch[0].length - 1
  const closeBrace = findMatchingBraceEnd(src, openBrace)
  const body = src.slice(openBrace + 1, closeBrace)
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const lineRe = new RegExp(`^([ \\t]*'${escapedKey}'\\s*:\\s*)'[^']*'(\\s*,?.*)$`, 'm')
  const match = lineRe.exec(body)

  let nextBody
  let action
  if (match) {
    const replacement = `${match[1]}'${escapeSingleQuoted(value)}'${match[2]}`
    if (match[0] === replacement) return { content: src, changed: false, action: 'unchanged' }
    nextBody = body.slice(0, match.index) + replacement + body.slice(match.index + match[0].length)
    action = 'updated'
  } else {
    const insertion = `${indent}'${key}': '${escapeSingleQuoted(value)}',\n`
    const suffix = body.endsWith('\n') ? '' : '\n'
    nextBody = `${body}${suffix}${insertion}`
    action = 'added'
  }

  return {
    content: src.slice(0, openBrace + 1) + nextBody + src.slice(closeBrace),
    changed: true,
    action,
  }
}

/** Add or update a PDF mapping in `scripts/extract-pages.mjs`. */
export function upsertExtractPagesSource(src, id, relPdfPath) {
  return upsertObjectMapEntry(src, /^const books\s*=\s*\{/m, id, relPdfPath)
}

/** Add `| '<id>'` to `export type HandBookId = ...` (or the older `BookId = ...`) in `src/content/curriculum/types.ts` if missing. */
export function upsertBookIdTypeSource(src, id) {
  const lineRe = /^(export type HandBookId = .+)$/m.exec(src) ? /^(export type HandBookId = .+)$/m : /^(export type BookId = '.+)$/m
  const match = lineRe.exec(src)
  if (!match) throw new Error('Could not find `export type HandBookId = ...` in types.ts.')
  if (match[1].includes(`'${id}'`)) {
    return { content: src, changed: false, action: 'unchanged' }
  }
  const updatedLine = `${match[1]} | '${id}'`
  return {
    content: src.slice(0, match.index) + updatedLine + src.slice(match.index + match[0].length),
    changed: true,
    action: 'added',
  }
}

/** Add or update `'<classNo>-<subject>': 'covers/<id>.webp'` in `src/content/curriculum/shelf.ts`. */
export function upsertShelfCoversSource(src, classNo, subject, coverRelPath) {
  return upsertObjectMapEntry(src, /^const covers\b[^=]*=\s*\{/m, `${classNo}-${subject}`, coverRelPath)
}

function findBookBlockRange(src, varName) {
  const declRe = new RegExp(`^const ${varName}: Book = \\{`, 'm')
  const match = declRe.exec(src)
  if (!match) return null

  const openBrace = src.indexOf('{', match.index)
  const closeBrace = findMatchingBraceEnd(src, openBrace)

  let start = match.index
  const before = src.slice(0, start)
  const jsdocMatch = /\n?(\/\*\*[^\n]*\*\/\n)$/.exec(before)
  if (jsdocMatch) {
    start -= jsdocMatch[1].length
  }
  return { start, end: closeBrace + 1 }
}

/** Inspect an existing `const <var>: Book` block to warn if yearly TOC boundaries changed. */
export function summarizeExistingBookChange(src, spec) {
  const range = findBookBlockRange(src, spec.varName)
  if (!range) return { existed: false, prevCount: 0, nextCount: spec.toc.length, boundaryChanged: false }

  const block = src.slice(range.start, range.end)
  const prevStarts = [...block.matchAll(/\[\s*(\d+)\s*,/g)].map((m) => Number(m[1]))
  const nextStarts = spec.toc.map((t) => t.start)
  const boundaryChanged = prevStarts.length !== nextStarts.length || prevStarts.some((s, i) => s !== nextStarts[i])
  return {
    existed: true,
    prevCount: prevStarts.length,
    nextCount: nextStarts.length,
    boundaryChanged,
  }
}

/** Add or replace a `const <varName>: Book = { ... }` entry and `books` export list in `books.ts`. */
export function upsertBooksTsSource(src, spec) {
  const formatted = formatBookBlock(spec)
  const existing = findBookBlockRange(src, spec.varName)

  if (existing) {
    const current = src.slice(existing.start, existing.end)
    if (current === formatted) {
      return { content: src, changed: false, action: 'unchanged' }
    }
    let nextSrc = src.slice(0, existing.start) + formatted + src.slice(existing.end)
    nextSrc = ensureBookInExportList(nextSrc, spec.varName)
    return { content: nextSrc, changed: true, action: 'updated' }
  }

  const exportAnchor = 'export const books: Book[] = ['
  const exportIdx = src.indexOf(exportAnchor)
  if (exportIdx === -1) throw new Error('Could not find `export const books: Book[] = [` in books.ts.')

  const prefix = src.slice(0, exportIdx).replace(/\s+$/, '\n\n')
  let nextSrc = `${prefix}${formatted}\n\n${src.slice(exportIdx)}`
  nextSrc = ensureBookInExportList(nextSrc, spec.varName)
  return { content: nextSrc, changed: true, action: 'added' }
}

function ensureBookInExportList(src, varName) {
  const listRe = /^(export const books: Book\[\] = \[)([^\]]*)(\])/m
  const match = listRe.exec(src)
  if (!match) throw new Error('Could not find `export const books: Book[] = [...]` in books.ts.')
  const items = match[2]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (items.includes(varName)) return src
  items.push(varName)
  return `${src.slice(0, match.index)}${match[1]}${items.join(', ')}${match[3]}${src.slice(match.index + match[0].length)}`
}

/** Generate a commented starter TOC template file so users can edit and pass `--toc <file>`. */
export function buildTocTemplate(id, pdfPages) {
  const { classNo, subject } = parseBookId(id)
  const defaults = SUBJECT_DEFAULTS[subject]
  const lines = [
    `# Table of Contents template for ${id} (Class ${classNo} ${defaults.titleEn})`,
    `# Total PDF pages detected: ${pdfPages}`,
    '# Format: <printedStartPage> | <Bangla title> | <English title (optional)>',
    '# For unit-grouped books (like English), add "@unit <Bangla title> | <English title>" headers.',
    '# Open public/books/' + id + '/p001.webp .. p010.webp to read the printed TOC.',
    '#',
    '1 | প্রথম অধ্যায় | Chapter 1',
    '',
  ]
  return lines.join('\n')
}
