/** Checking, publishing and marking questions. Pure functions: no Firebase, no React. */
import type { AnswerValue, KeyEntry, Option, PublicQuestion, QType, Question, Spot } from './types'

import { equivalent, parseExpr } from './expr'
import { isTableAnswer, tableOf, truthSpec } from './truth'
import { CODE_ANSWER_LEN, CODE_LEN, CODE_LINES, codeLines, missingLine, publicCode, sameLine, sameOutput } from './code'
import { lineFraction, lineProblems, lineText } from './numline'
import { cleanIdeas, IDEA_LEN, IDEAS, LIKERT, NOTES_LEN, scaleProblems, slideProblems } from './audience'

export const TRUE_FALSE: Option[] = [{ text: 'সত্য / True' }, { text: 'মিথ্যা / False' }]

let idCounter = 0
export const newId = () => `q${Date.now().toString(36)}${(idCounter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function blankQuestion(type: QType, time: number | null = 20): Question {
  const base: Question = { id: newId(), type, prompt: '', options: [], correct: [], accepted: [], time, points: 'standard' }
  switch (type) {
    case 'quiz':
    case 'multi':
      return { ...base, options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }], correct: [0] }
    case 'truefalse':
      return { ...base, options: TRUE_FALSE, correct: [0] }
    case 'order':
      return { ...base, options: [{ text: '' }, { text: '' }, { text: '' }] }
    case 'poll':
      return { ...base, options: [{ text: '' }, { text: '' }], points: 'none' }
    case 'wordcloud':
      return { ...base, points: 'none' }
    case 'slider':
      return { ...base, slider: { min: 0, max: 10, step: 1, answer: 5, margin: 0 } }
    case 'type':
      return { ...base, accepted: [''] }
    case 'blanks':
      return { ...base, cloze: '' }
    case 'number':
      return { ...base, number: { answer: 0, tolerance: 0 } }
    case 'match':
      return { ...base, options: [{ text: '' }, { text: '' }, { text: '' }], pairs: [{ text: '' }, { text: '' }, { text: '' }] }
    case 'classify':
      return { ...base, groups: ['', ''], options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }], correct: [0, 0, 1, 1] }
    case 'pin':
      return { ...base, target: { x: 50, y: 50, r: 12 } }
    case 'audio':
      return { ...base, options: [{ text: '' }, { text: '' }, { text: '' }], correct: [0], say: { text: '', lang: 'bn' } }
    case 'expr':
      return { ...base, accepted: [''], exprMode: 'boolean' }
    case 'truth':
      return { ...base, accepted: [''], truth: { mode: 'fill' } }
    case 'numline':
      return { ...base, line: { min: 0, max: 10, step: 1, answer: 5, margin: 0 } }
    case 'code':
      return { ...base, accepted: [''], code: { lang: 'python', src: '', mode: 'output' }, time: time === null ? null : Math.max(time, CODE_TIME) }
    case 'open':
      // Writing a few sentences takes longer than tapping an answer.
      return { ...base, time: time === null ? null : Math.max(time, OPEN_TIME), guide: '' }
    case 'slide':
      return { ...base, time: null, points: 'none', slide: { kind: 'info', body: '' } }
    case 'rating':
      return { ...base, points: 'none', scale: { max: 5 } }
    case 'likert':
      return { ...base, points: 'none' }
    case 'brainstorm':
      // Thinking of ideas takes a while.
      return { ...base, points: 'none', time: time === null ? null : Math.max(time, BRAINSTORM_TIME) }
  }
}

/** Seconds a new brainstorming question gets at least. */
export const BRAINSTORM_TIME = 60

/** Longest long answer a player may write, in letters. */
export const OPEN_LEN = 500
/** Longest marking guide. */
export const GUIDE_LEN = 1000
/** Seconds a new long-answer question gets at least. */
export const OPEN_TIME = 120
/** Seconds a new code question gets at least: reading a program takes a while. */
export const CODE_TIME = 60

/** Most answers or items a question may have. Sorting questions may have more items. */
export const maxOptions = (type: QType) => (type === 'classify' ? 8 : 6)
export const MAX_BLANKS = 6
/** Longest word a player may type into one blank. */
export const BLANK_LEN = 40

/**
 * Reads a fill-in-the-blanks text. Each blank is in square brackets and may list several accepted
 * words: "The [sun|Sun] rises in the [east]." gives segments ["The ", " rises in the ", "."].
 */
export function parseCloze(text: string): { segments: string[]; blanks: string[][]; error?: string } {
  const segments: string[] = []
  const blanks: string[][] = []
  let rest = text
  for (;;) {
    const open = rest.indexOf('[')
    const close = rest.indexOf(']')
    if (open < 0) {
      if (close >= 0) return { segments, blanks, error: 'A "]" has no "[" before it.' }
      segments.push(rest)
      return { segments, blanks }
    }
    const end = rest.indexOf(']', open)
    if (end < 0 || (close >= 0 && close < open)) return { segments, blanks, error: 'Every "[" needs a "]".' }
    if (rest.slice(open + 1, end).includes('[')) return { segments, blanks, error: 'Blanks cannot be inside each other.' }
    segments.push(rest.slice(0, open))
    blanks.push(
      rest
        .slice(open + 1, end)
        .split('|')
        .map((w) => w.trim())
        .filter(Boolean),
    )
    rest = rest.slice(end + 1)
  }
}

/** Reads a typed number: Bangla digits, a decimal comma and a minus sign are all fine. */
export function readNumber(s: string): number | null {
  const t = s
    .trim()
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(',', '.')
    .replace(/^[−–]/, '-')
  if (!/^-?\d*\.?\d+$|^-?\d+\.$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/** The pin board is 4 wide by 3 high; x and y are percentages of its width and height. */
export const BOARD_RATIO = 3 / 4

/** Distance from a pin to the target, in percent of the board's width. */
export function pinDistance(x: number, y: number, t: Spot): number {
  return Math.hypot(x - t.x, (y - t.y) * BOARD_RATIO)
}

const filled = (o: Option) => Boolean(o.text?.trim() || o.pic)

/** Problems that stop a question from being played. Empty list = fine. */
export function validate(q: Question): string[] {
  const p: string[] = []
  if (!q.prompt.trim() && !q.show && q.type !== 'blanks' && q.type !== 'pin') p.push('Write the question.')
  if (q.time !== null && (q.time < 5 || q.time > 600)) p.push('Time must be 5 to 600 seconds.')
  if (q.points === 'custom' && !(q.customPoints! >= 0 && q.customPoints! <= 10000)) p.push('Custom points must be 0 to 10000.')
  if ((q.notes ?? '').length > NOTES_LEN) p.push(`Speaker notes may be at most ${NOTES_LEN} letters.`)
  const opts = q.options.filter(filled).length
  switch (q.type) {
    case 'quiz':
    case 'multi':
      if (opts < 2) p.push('Give at least 2 answers.')
      if (q.options.some((o) => !filled(o))) p.push('Fill in or remove the empty answers.')
      if (!q.correct.length) p.push('Mark the right answer.')
      if (q.correct.some((i) => i < 0 || i >= q.options.length)) p.push('A marked answer is missing.')
      break
    case 'truefalse':
      if (q.correct.length !== 1 || q.correct[0] > 1) p.push('Choose true or false.')
      break
    case 'order':
      if (opts < 2) p.push('Give at least 2 items to put in order.')
      if (q.options.some((o) => !filled(o))) p.push('Fill in or remove the empty items.')
      break
    case 'poll':
      if (opts < 2) p.push('Give at least 2 options.')
      break
    case 'type':
      if (!q.accepted.some((a) => a.trim())) p.push('Write at least one accepted answer.')
      break
    case 'slider': {
      const s = q.slider
      if (!s || !(s.max > s.min) || !(s.step > 0)) p.push('Set a slider range with min below max.')
      else if (s.answer < s.min || s.answer > s.max) p.push('The right value must be inside the range.')
      break
    }
    case 'wordcloud':
      break
    case 'blanks': {
      const c = parseCloze(q.cloze ?? '')
      if (c.error) p.push(c.error)
      else if (!c.blanks.length) p.push('Put at least one missing word in [square brackets].')
      else if (c.blanks.length > MAX_BLANKS) p.push(`At most ${MAX_BLANKS} blanks.`)
      else if (c.blanks.some((b) => !b.length)) p.push('Write the right word inside every pair of brackets.')
      else if (c.blanks.some((b) => b.some((w) => w.length > BLANK_LEN))) p.push(`A missing word may be at most ${BLANK_LEN} letters.`)
      break
    }
    case 'number': {
      const n = q.number
      if (!n || !Number.isFinite(n.answer)) p.push('Write the right number.')
      else if (!Number.isFinite(n.tolerance) || n.tolerance < 0) p.push('The allowed difference must be 0 or more.')
      break
    }
    case 'match': {
      const pairs = q.pairs ?? []
      if (q.options.length < 2 || pairs.length !== q.options.length) p.push('Give at least 2 pairs.')
      if (q.options.some((o) => !filled(o)) || pairs.some((o) => !filled(o))) p.push('Fill in both sides of every pair.')
      const rights = pairs.map((o) => optionLabel(o, -1).trim().toLowerCase())
      if (new Set(rights).size !== rights.length) p.push('Every right-hand item must be different.')
      break
    }
    case 'classify': {
      const groups = q.groups ?? []
      if (groups.length < 2 || groups.length > 4) p.push('Make 2 to 4 groups.')
      if (groups.some((g) => !g.trim())) p.push('Name every group.')
      if (new Set(groups.map((g) => g.trim().toLowerCase())).size !== groups.length) p.push('Every group needs its own name.')
      if (opts < 2) p.push('Give at least 2 items to sort.')
      if (q.options.some((o) => !filled(o))) p.push('Fill in or remove the empty items.')
      if (q.correct.length !== q.options.length || q.correct.some((g) => !Number.isInteger(g) || g < 0 || g >= groups.length)) p.push('Choose a group for every item.')
      break
    }
    case 'pin': {
      const t = q.target
      if (!q.image && !q.show?.pic) p.push('Choose a picture.')
      if (!t || !(t.x >= 0 && t.x <= 100 && t.y >= 0 && t.y <= 100)) p.push('Tap the picture to mark the right spot.')
      else if (!(t.r >= 2 && t.r <= 50)) p.push('The spot size must be 2 to 50.')
      if (q.image && q.image.length > MAX_IMAGE) p.push('The picture is too large.')
      break
    }
    case 'expr': {
      const mode = q.exprMode ?? 'boolean'
      const given = q.accepted.filter((a) => a.trim())
      if (!given.length) p.push('Write the right expression.')
      for (const a of given) {
        const r = parseExpr(a, mode)
        if (!r.ok) p.push(`"${a}": ${r.error}`)
      }
      break
    }
    case 'truth': {
      const s = truthSpec(q.accepted[0] ?? '')
      if (!(q.accepted[0] ?? '').trim()) p.push('Write the expression the table comes from.')
      else if (!s.ok) p.push(s.error)
      if (q.truth?.mode === 'fill' && q.truth.hideExpr && !q.prompt.trim() && !q.show) p.push('With the expression hidden, say in the question or a picture what to work out.')
      break
    }
    case 'numline':
      p.push(...lineProblems(q.line))
      break
    case 'slide':
      p.push(...slideProblems(q.slide))
      if (q.image && q.image.length > MAX_IMAGE) p.push('The picture is too large.')
      break
    case 'rating':
      p.push(...scaleProblems(q.scale))
      break
    case 'likert':
    case 'brainstorm':
      break
    case 'code': {
      const c = q.code
      const src = c?.src ?? ''
      if (!src.trim()) p.push('Write the program.')
      else if (src.length > CODE_LEN) p.push(`The program may be at most ${CODE_LEN} characters.`)
      else if (codeLines(src).length > CODE_LINES) p.push(`The program may be at most ${CODE_LINES} lines.`)
      if (c?.mode === 'line') {
        const gone = missingLine(src, c.line)
        if (!gone) p.push('Choose the line players must write (not an empty one).')
        else if (gone.length > CODE_ANSWER_LEN) p.push(`The left-out line may be at most ${CODE_ANSWER_LEN} characters.`)
        if (q.accepted.some((a) => a.trim().length > CODE_ANSWER_LEN)) p.push(`Other accepted lines may be at most ${CODE_ANSWER_LEN} characters.`)
      } else {
        const out = q.accepted.filter((a) => a.trim())
        if (!out.length) p.push('Write what the program prints.')
        if (out.some((a) => a.length > CODE_ANSWER_LEN)) p.push(`The output may be at most ${CODE_ANSWER_LEN} characters (players type it).`)
      }
      break
    }
    case 'open':
      if ((q.guide ?? '').length > GUIDE_LEN) p.push(`The marking guide may be at most ${GUIDE_LEN} letters.`)
      break
    case 'audio':
      if (!q.say?.text.trim()) p.push('Write what is read aloud.')
      if (opts < 2) p.push('Give at least 2 answers.')
      if (q.options.some((o) => !filled(o))) p.push('Fill in or remove the empty answers.')
      if (!q.correct.length) p.push('Mark the right answer.')
      if (q.correct.some((i) => i < 0 || i >= q.options.length)) p.push('A marked answer is missing.')
      break
  }
  if (q.options.length > maxOptions(q.type)) p.push(`At most ${maxOptions(q.type)} answers.`)
  return p
}

/** Largest uploaded picture, as data URL characters (about 140 KB), so a quiz stays under Firestore's 1 MiB. */
export const MAX_IMAGE = 190_000
/** Largest total of uploaded pictures in one quiz. */
export const MAX_QUIZ_IMAGES = 650_000

/** A seeded shuffle, so every screen of one game shows the same order. */
export function seededOrder(n: number, seed: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i)
  let s = seed >>> 0 || 1
  for (let i = n - 1; i > 0; i--) {
    s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0
    const j = s % (i + 1)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
}

/**
 * Splits a question into what players see and the key only the host reads.
 * Options may be shuffled (always for ordering questions, so the right order is not given away).
 */
export function publish(q: Question, shuffleAnswers: boolean, seed: number): { pub: PublicQuestion; key: KeyEntry } {
  const shuffle = q.type === 'order' || (shuffleAnswers && (q.type === 'quiz' || q.type === 'multi' || q.type === 'audio' || q.type === 'classify'))
  let order = q.options.map((_, i) => i)
  if (shuffle) {
    order = seededOrder(q.options.length, seed)
    // An ordering question must never start in the right order.
    if (q.type === 'order' && order.every((v, i) => v === i) && order.length > 1) order = [...order.slice(1), order[0]]
  }
  const options = order.map((i) => q.options[i])
  // newIndex[old] = where the old option is now shown
  const newIndex: number[] = []
  order.forEach((old, now) => (newIndex[old] = now))
  // Matching: the right-hand side is always mixed up, and never starts lined up with the left.
  let rightOrder: number[] = []
  if (q.type === 'match') {
    const pairs = q.pairs ?? []
    rightOrder = seededOrder(pairs.length, seed + 7919)
    if (rightOrder.every((v, i) => v === i) && rightOrder.length > 1) rightOrder = [...rightOrder.slice(1), rightOrder[0]]
  }
  const rightIndex: number[] = []
  rightOrder.forEach((old, now) => (rightIndex[old] = now))
  const correct =
    q.type === 'order'
      ? q.options.map((_, old) => newIndex[old])
      : q.type === 'classify'
        ? order.map((old) => q.correct[old])
        : q.type === 'match'
          ? order.map((old) => rightIndex[old])
          : q.correct.map((old) => newIndex[old] ?? old)
  const cloze = q.type === 'blanks' ? parseCloze(q.cloze ?? '') : null
  const truth = q.type === 'truth' ? truthSpec(q.accepted[0] ?? '') : null
  const tMode = q.truth?.mode ?? 'fill'
  const code = q.type === 'code' ? q.code : undefined
  const pub: PublicQuestion = {
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    options,
    time: q.time,
    points: q.points,
    ...(q.customPoints !== undefined ? { customPoints: q.customPoints } : {}),
    ...(q.show ? { show: q.show } : {}),
    ...(q.say ? { say: q.say } : {}),
    ...(q.hint ? { hint: q.hint } : {}),
    ...(q.source ? { source: q.source } : {}),
    ...(q.slider && q.type === 'slider' ? { slider: { min: q.slider.min, max: q.slider.max, step: q.slider.step } } : {}),
    ...(cloze ? { segments: cloze.segments } : {}),
    ...(q.type === 'number' && q.number?.unit ? { unit: q.number.unit } : {}),
    ...(q.type === 'match' ? { right: rightOrder.map((i) => q.pairs![i]) } : {}),
    ...(q.type === 'classify' ? { groups: (q.groups ?? []).map((g) => g.trim()) } : {}),
    ...((q.type === 'pin' || q.type === 'slide') && q.image ? { image: q.image } : {}),
    ...(q.type === 'slide' && q.slide
      ? {
          slide: {
            kind: q.slide.kind,
            ...(q.slide.body?.trim() ? { body: q.slide.body.trim() } : {}),
            ...(q.slide.steps?.some((x) => x.trim()) ? { steps: q.slide.steps.map((x) => x.trim()).filter(Boolean) } : {}),
          },
        }
      : {}),
    ...(q.type === 'rating' && q.scale
      ? { scale: { max: q.scale.max, ...(q.scale.low?.trim() ? { low: q.scale.low.trim() } : {}), ...(q.scale.high?.trim() ? { high: q.scale.high.trim() } : {}) } }
      : {}),
    ...(q.type === 'expr' ? { exprMode: q.exprMode ?? 'boolean' } : {}),
    ...(truth?.ok
      ? {
          table: {
            mode: tMode,
            vars: truth.vars,
            ...(tMode === 'fill' && !q.truth?.hideExpr ? { expr: q.accepted[0].trim() } : {}),
            ...(tMode === 'write' ? { out: truth.table } : {}),
          },
        }
      : {}),
    ...(q.type === 'numline' && q.line
      ? { line: { min: q.line.min, max: q.line.max, step: q.line.step, ...(q.line.free ? { free: true } : {}), ...(q.line.ends ? { ends: true } : {}), ...(q.line.frac ? { frac: true } : {}) } }
      : {}),
    ...(code ? { code: { lang: code.lang, src: publicCode(code.src, code.mode, code.line), mode: code.mode, ...(code.mode === 'line' && code.line !== undefined ? { line: code.line } : {}) } } : {}),
  }
  // Code: an output keeps its line breaks; in line mode the left-out line itself is the first accepted answer.
  const accepted =
    code?.mode === 'line'
      ? [missingLine(code.src, code.line), ...q.accepted.map((a) => a.trim())].filter(Boolean)
      : code
        ? q.accepted.filter((a) => a.trim())
        : q.accepted.map((a) => a.trim()).filter(Boolean)
  const key: KeyEntry = {
    correct,
    accepted,
    ...(q.slider && q.type === 'slider' ? { slider: { answer: q.slider.answer, margin: q.slider.margin } } : {}),
    ...(cloze ? { blanks: cloze.blanks.map((a) => ({ a })) } : {}),
    ...(q.type === 'number' && q.number ? { number: { answer: q.number.answer, tolerance: q.number.tolerance } } : {}),
    ...(q.type === 'numline' && q.line ? { number: { answer: q.line.answer, tolerance: q.line.margin } } : {}),
    ...(q.type === 'pin' && q.target ? { target: q.target } : {}),
    ...(q.explanation ? { explanation: q.explanation } : {}),
    ...(q.type === 'open' && q.guide?.trim() ? { guide: q.guide.trim() } : {}),
    ...(q.notes?.trim() ? { notes: q.notes.trim() } : {}),
    ...(q.type === 'expr' ? { exprMode: q.exprMode ?? 'boolean' } : {}),
    ...(truth?.ok ? { table: truth.table } : {}),
  }
  return { pub, key }
}

/** Typed answers match whatever the case, spacing or Unicode form. */
export const normalizeText = (s: string) => s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ')

export type Mark = { correct: boolean; /** 0 to 1, for partial credit */ fraction: number }

/** The marks a teacher can give a long answer: right, partly right, not right. */
export const OPEN_MARKS = [1, 0.5, 0] as const

/** The teacher's mark for one player's long answer, or undefined while it is not marked yet. */
export function openMark(key: KeyEntry | undefined, uid: string): number | undefined {
  const m = key?.marks?.[uid]
  return typeof m === 'number' && (OPEN_MARKS as readonly number[]).includes(m) ? m : undefined
}

/**
 * Marks one answer. A missing or malformed answer is simply wrong. A long answer (open) takes the
 * teacher's mark for that player (uid), and counts as not right until it is marked.
 */
export function evaluate(q: PublicQuestion, key: KeyEntry, value: AnswerValue | undefined, partial: boolean, uid?: string): Mark {
  const wrong: Mark = { correct: false, fraction: 0 }
  if (value === undefined || value === null) return wrong
  switch (q.type) {
    case 'open': {
      const m = uid === undefined ? undefined : openMark(key, uid)
      return m === undefined || typeof value !== 'string' ? wrong : { correct: m >= 1, fraction: m }
    }
    case 'quiz':
    case 'truefalse':
    case 'audio':
      return typeof value === 'number' && key.correct.includes(value) ? { correct: true, fraction: 1 } : wrong
    case 'truth':
    case 'blanks':
    case 'match':
    case 'classify': {
      // A written expression is right when it gives the same table; a filled-in table is marked row by row.
      if (q.type === 'truth' && q.table?.mode === 'write') return typeof value === 'string' && !!key.table && tableOf(value, q.table.vars) === key.table ? { correct: true, fraction: 1 } : wrong
      const parts = partMarks(q, key, value)
      if (!parts || !parts.length) return wrong
      const right = parts.filter(Boolean).length
      if (right === parts.length) return { correct: true, fraction: 1 }
      return partial ? { correct: false, fraction: right / parts.length } : wrong
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value) || !key.number) return wrong
      const off = Math.abs(value - key.number.answer)
      const tol = key.number.tolerance
      if (off <= tol + 1e-9) return { correct: true, fraction: 1 }
      // Half credit up to twice the allowed difference (only when some difference is allowed).
      return partial && tol > 0 && off <= 2 * tol + 1e-9 ? { correct: false, fraction: 0.5 } : wrong
    }
    case 'pin': {
      if (!isPoint(value) || !key.target) return wrong
      const d = pinDistance(value[0], value[1], key.target)
      const r = key.target.r
      if (d <= r) return { correct: true, fraction: 1 }
      // Near misses: from half credit at the edge down to none at twice the distance.
      return partial && d < 2 * r ? { correct: false, fraction: Math.round(((2 * r - d) / r) * 50) / 100 } : wrong
    }
    case 'multi': {
      if (!isIntList(value)) return wrong
      const picked = new Set(value)
      const right = new Set(key.correct)
      const allRight = picked.size === right.size && [...picked].every((v) => right.has(v))
      if (allRight) return { correct: true, fraction: 1 }
      if (!partial) return wrong
      // One point per right pick, minus one per wrong pick, never below 0.
      let hits = 0
      for (const v of picked) hits += right.has(v) ? 1 : -1
      return { correct: false, fraction: Math.max(0, hits) / right.size }
    }
    case 'order': {
      if (!isIntList(value) || value.length !== key.correct.length) return wrong
      // value[i] = option shown at index value[i] was put in place i. key.correct[i] = the option that belongs in place i.
      const inPlace = value.filter((v, i) => v === key.correct[i]).length
      if (inPlace === key.correct.length) return { correct: true, fraction: 1 }
      return partial ? { correct: false, fraction: inPlace / key.correct.length } : wrong
    }
    case 'type':
      return typeof value === 'string' && key.accepted.some((a) => normalizeText(a) === normalizeText(value)) ? { correct: true, fraction: 1 } : wrong
    case 'expr':
      // Right when equivalent to an accepted answer (same truth table, or same values), however it is written.
      return typeof value === 'string' && key.accepted.some((a) => equivalent(value, a, key.exprMode ?? q.exprMode ?? 'boolean')) ? { correct: true, fraction: 1 } : wrong
    case 'numline': {
      if (typeof value !== 'number' || !Number.isFinite(value) || !key.number || !q.line) return wrong
      const f = lineFraction(q.line, key.number.answer, key.number.tolerance, value, partial)
      return f >= 1 ? { correct: true, fraction: 1 } : f > 0 ? { correct: false, fraction: f } : wrong
    }
    case 'code': {
      if (typeof value !== 'string') return wrong
      const same = q.code?.mode === 'line' ? sameLine : sameOutput
      return key.accepted.some((a) => same(value, a)) ? { correct: true, fraction: 1 } : wrong
    }
    case 'slider': {
      if (typeof value !== 'number' || !key.slider) return wrong
      const off = Math.abs(value - key.slider.answer)
      if (off <= key.slider.margin) return { correct: true, fraction: 1 }
      if (!partial || !q.slider) return wrong
      // Close answers get some credit, fading to none at a quarter of the range away.
      const span = (q.slider.max - q.slider.min) / 4
      return { correct: false, fraction: Math.max(0, 1 - (off - key.slider.margin) / span) * 0.5 }
    }
    case 'poll':
    case 'wordcloud':
    case 'slide':
    case 'rating':
    case 'likert':
    case 'brainstorm':
      return wrong
  }
}

const isIntList = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => Number.isInteger(x))

const isPoint = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100)

/**
 * Right or wrong for each part of a many-part answer: each blank, each pair, each sorted item.
 * Null for other types or a malformed answer.
 */
export function partMarks(q: PublicQuestion, key: KeyEntry, value: AnswerValue | undefined): boolean[] | null {
  if (q.type === 'truth') {
    if (q.table?.mode !== 'fill' || !key.table || !isTableAnswer(value, q.table.vars.length) || value.length !== key.table.length) return null
    return [...key.table].map((b, i) => value[i] === b)
  }
  if (!Array.isArray(value)) return null
  if (q.type === 'blanks') {
    const blanks = key.blanks ?? []
    if (value.length !== blanks.length) return null
    return blanks.map((b, i) => typeof value[i] === 'string' && b.a.some((a) => normalizeText(a) === normalizeText(value[i] as string)))
  }
  if (q.type === 'match' || q.type === 'classify') {
    if (value.length !== key.correct.length) return null
    return key.correct.map((c, i) => value[i] === c)
  }
  return null
}

/** Is this a well-formed answer for the question? Used before sending. */
export function isValidAnswer(q: PublicQuestion, v: AnswerValue): boolean {
  const ints = (a: unknown, n: number, below: number) => Array.isArray(a) && a.length === n && a.every((i) => Number.isInteger(i) && i >= 0 && i < below)
  switch (q.type) {
    case 'blanks': {
      const n = (q.segments?.length ?? 1) - 1
      return Array.isArray(v) && v.length === n && v.every((w) => typeof w === 'string' && w.length <= BLANK_LEN) && v.some((w) => (w as string).trim())
    }
    case 'number':
      return typeof v === 'number' && Number.isFinite(v)
    case 'match':
      return ints(v, q.options.length, q.right?.length ?? 0) && new Set(v as number[]).size === q.options.length
    case 'classify':
      return ints(v, q.options.length, q.groups?.length ?? 0)
    case 'pin':
      return isPoint(v)
    case 'quiz':
    case 'truefalse':
    case 'audio':
    case 'poll':
      return Number.isInteger(v) && (v as number) >= 0 && (v as number) < (q.type === 'truefalse' ? 2 : q.options.length)
    case 'multi':
      return isIntList(v) && v.length > 0 && v.every((i) => i >= 0 && i < q.options.length)
    case 'order':
      return isIntList(v) && v.length === q.options.length && v.every((i) => i >= 0 && i < q.options.length) && new Set(v).size === v.length
    case 'type':
    case 'wordcloud':
      return typeof v === 'string' && v.trim().length > 0 && v.length <= 60
    case 'open':
      return typeof v === 'string' && v.trim().length > 0 && v.length <= OPEN_LEN
    case 'expr':
      return typeof v === 'string' && parseExpr(v, q.exprMode ?? 'boolean').ok
    case 'truth':
      if (!q.table) return false
      return q.table.mode === 'fill' ? isTableAnswer(v, q.table.vars.length) : typeof v === 'string' && tableOf(v, q.table.vars) !== null
    case 'slider':
      return typeof v === 'number' && !!q.slider && v >= q.slider.min && v <= q.slider.max
    case 'numline':
      return typeof v === 'number' && Number.isFinite(v) && !!q.line && v >= q.line.min && v <= q.line.max
    case 'code':
      return typeof v === 'string' && v.trim().length > 0 && v.length <= CODE_ANSWER_LEN
    case 'slide':
      return false
    case 'rating':
      return Number.isInteger(v) && (v as number) >= 1 && (v as number) <= (q.scale?.max ?? 5)
    case 'likert':
      return Number.isInteger(v) && (v as number) >= 0 && (v as number) < LIKERT.length
    case 'brainstorm':
      return (
        Array.isArray(v) && v.length >= 1 && v.length <= IDEAS && v.every((x) => typeof x === 'string' && x.trim().length > 0 && x.length <= IDEA_LEN) && cleanIdeas(v as string[]).length === v.length
      )
  }
}

/** The question as text for reports: a fill-in question without its own wording shows its text with gaps. */
export const promptText = (q: Pick<PublicQuestion, 'prompt' | 'segments'>) => q.prompt || (q.segments ? q.segments.join('___') : '')

/** An option as text: its words, else its emoji, else its number. */
export function optionLabel(o: Option | undefined, i: number): string {
  if (o?.text) return o.text
  if (o?.pic && 'emoji' in o.pic) return o.pic.emoji
  return `#${i + 1}`
}

/** Answer as readable text, for reports. */
export function answerText(q: PublicQuestion, v: AnswerValue | undefined): string {
  if (v === undefined) return ''
  const opt = (i: number) => optionLabel(q.options[i], i)
  switch (q.type) {
    case 'quiz':
    case 'truefalse':
    case 'poll':
    case 'audio':
      return typeof v === 'number' ? (q.type === 'truefalse' ? (['True', 'False'][v] ?? '') : opt(v)) : ''
    case 'blanks':
      return Array.isArray(v) ? v.map((w) => (typeof w === 'string' && w.trim() ? w.trim() : '_')).join(' | ') : ''
    case 'number':
      return typeof v === 'number' ? `${v}${q.unit ? ` ${q.unit}` : ''}` : ''
    case 'numline':
      return typeof v === 'number' ? lineText(v, q.line?.frac, q.line?.step) : ''
    case 'match':
      return Array.isArray(v) ? v.map((r, i) => `${opt(i)} = ${typeof r === 'number' ? optionLabel(q.right?.[r], r) : '?'}`).join('; ') : ''
    case 'classify':
      return Array.isArray(v) ? v.map((g, i) => `${opt(i)}: ${typeof g === 'number' ? (q.groups?.[g] ?? '?') : '?'}`).join('; ') : ''
    case 'pin':
      return isPoint(v) ? `(${Math.round(v[0])}, ${Math.round(v[1])})` : ''
    case 'multi':
      return isIntList(v) ? v.map(opt).join(' | ') : ''
    case 'order':
      return isIntList(v) ? v.map(opt).join(' > ') : ''
    case 'rating':
      return typeof v === 'number' ? `${v} / ${q.scale?.max ?? 5}` : ''
    case 'likert':
      return typeof v === 'number' ? (LIKERT[v]?.[1] ?? '') : ''
    case 'brainstorm':
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string').join(' | ') : ''
    default:
      return String(v)
  }
}

/** The right answer as readable text, for reports. */
export function correctText(q: PublicQuestion, key: KeyEntry): string {
  switch (q.type) {
    case 'type':
    case 'expr':
      return key.accepted.join(' / ')
    case 'truth':
      return q.table?.mode === 'write' ? key.accepted.join(' / ') : (key.table ?? '')
    case 'slider':
      return key.slider ? `${key.slider.answer}${key.slider.margin ? ` ± ${key.slider.margin}` : ''}` : ''
    case 'order':
      return answerText(q, key.correct)
    case 'multi':
      return answerText(q, key.correct)
    case 'match':
    case 'classify':
      return answerText(q, key.correct)
    case 'blanks':
      return (key.blanks ?? []).map((b) => b.a.join(' / ')).join(' | ')
    case 'number':
      return key.number ? `${key.number.answer}${key.number.tolerance ? ` ± ${key.number.tolerance}` : ''}${q.unit ? ` ${q.unit}` : ''}` : ''
    case 'numline':
      return key.number ? `${lineText(key.number.answer, q.line?.frac, q.line?.step)}${key.number.tolerance ? ` ± ${lineText(key.number.tolerance)}` : ''}` : ''
    case 'code':
      return key.accepted.join(' / ')
    case 'pin':
      return key.target ? `(${Math.round(key.target.x)}, ${Math.round(key.target.y)}) ± ${Math.round(key.target.r)}` : ''
    case 'poll':
    case 'wordcloud':
    case 'slide':
    case 'rating':
    case 'likert':
    case 'brainstorm':
      return ''
    case 'open':
      return key.guide ?? ''
    default:
      return key.correct.map((c) => answerText(q, c)).join(' / ')
  }
}
