/**
 * Questions from a spreadsheet (CSV or Excel). One row per question, with a header row:
 *   Type | Question | Option 1..6 | Correct | Time | Points | Accepted | Explanation | Hint | Min | Max | Step | Answer | Margin
 *   | Option 7 | Option 8 | Text | Unit | Groups | Say | Say language | Picture | Pin X | Pin Y | Pin size
 * Type: quiz, multi, truefalse, type, slider, order, poll, wordcloud, blanks, number, match, classify, pin, audio,
 * open, expr, truth, numline, code.
 * Correct: option numbers from 1, e.g. "2" or "1;3"; for truefalse "true" or "false".
 * Order questions: list the options in the right order.
 * blanks: Text holds the sentence with [missing words] (or the Question itself, if it has brackets).
 * number: Answer and Margin (the allowed difference), optional Unit.
 * match: each option is "left = right".
 * classify: Groups is "Fruit;Vegetable"; each option is "item = group name or number".
 * pin: Picture is an emoji; Pin X and Pin Y are percentages of the width and height, Pin size likewise.
 * audio: Say is read aloud (Say language bn or en); options and Correct as for quiz.
 * expr: Accepted is the right expression; Unit "algebra" for algebra (Boolean otherwise).
 * truth: Accepted is the expression the table comes from; Unit "write" has players write an expression for the
 * table (otherwise they fill in the output column).
 * numline: Min, Max, Step, Answer and Margin (fractions such as 1/4 are fine); Unit may list "free" (place
 * anywhere, not only on a mark), "ends" (label only the two ends) and "fractions" (fraction labels).
 * code: Text is the program, Unit its language (python, c, java, javascript, verilog or text). With a line number
 * (from 1) in Answer, players write that left-out line and Accepted may list other lines that count, split by |;
 * otherwise Accepted is what the program prints.
 * slide (or info, story, example, discussion): the title in Question, the text in Text, the kind in Unit (info,
 * story, example or discussion); a worked example lists its steps in Option 1..8. No answers, no time.
 * rating: Max is the top of the scale (3 to 10, 5 if empty); Option 1 and Option 2 are the words at the two ends.
 * likert (agree or disagree): the statement in Question. brainstorm: the question; players send up to 3 ideas.
 * Notes (any type): speaker notes for the presenter, never shown to players.
 */
import { importOrReload } from '../../lib/newVersion'
import { blankQuestion, TRUE_FALSE, validate } from './questions'
import { CODE_LANGS, type CodeLang } from './code'
import { readLineValue } from './numline'
import { SLIDE_KINDS, type PointsMode, type QType, type Question, type SlideKind } from './types'

export const TEMPLATE_HEADERS = [
  'Type',
  'Question',
  'Option 1',
  'Option 2',
  'Option 3',
  'Option 4',
  'Option 5',
  'Option 6',
  'Correct',
  'Time',
  'Points',
  'Accepted',
  'Explanation',
  'Hint',
  'Min',
  'Max',
  'Step',
  'Answer',
  'Margin',
  'Option 7',
  'Option 8',
  'Text',
  'Unit',
  'Groups',
  'Say',
  'Say language',
  'Picture',
  'Pin X',
  'Pin Y',
  'Pin size',
  'Guide',
  'Notes',
]

export const TEMPLATE_ROWS: string[][] = [
  ['quiz', 'কোনটি ফল?', 'আম', 'ইট', 'কলম', 'জুতা', '', '', '1', '20', 'standard', '', 'আম একটি ফল।', '', '', '', '', '', ''],
  ['multi', 'Which are even numbers?', '2', '3', '4', '5', '', '', '1;3', '30', 'double', '', '', 'Even numbers can be split in two.', '', '', '', '', ''],
  ['truefalse', 'The sun is a star.', '', '', '', '', '', '', 'true', '15', 'standard', '', '', '', '', '', '', '', ''],
  ['type', 'বাংলাদেশের রাজধানী কোনটি?', '', '', '', '', '', '', '', '30', 'standard', 'ঢাকা;Dhaka', '', '', '', '', '', '', ''],
  ['slider', 'How many legs does a spider have?', '', '', '', '', '', '', '', '20', 'standard', '', '', '', '0', '12', '1', '8', '0'],
  ['order', 'Put the numbers in order', '১', '২', '৩', '৪', '', '', '', '30', 'standard', '', '', '', '', '', '', '', ''],
  ['poll', 'Which game do you like best?', 'Football', 'Cricket', 'Chess', '', '', '', '', '20', 'none', '', '', '', '', '', '', '', ''],
  ['blanks', 'শূন্যস্থান পূরণ করো', '', '', '', '', '', '', '', '30', 'standard', '', '', '', '', '', '', '', '', '', '', 'সূর্য [পূর্ব] দিকে ওঠে আর [পশ্চিম] দিকে অস্ত যায়।'],
  ['number', 'How many days are in a week?', '', '', '', '', '', '', '', '20', 'standard', '', '', '', '', '', '', '7', '0', '', '', '', 'days'],
  ['match', 'Match the animal to its baby', 'Cat = Kitten', 'Dog = Puppy', 'Cow = Calf', '', '', '', '', '30', 'standard'],
  ['classify', 'ফল না সবজি?', 'আম = ফল', 'আলু = সবজি', 'কলা = ফল', 'বেগুন = সবজি', '', '', '', '40', 'standard', '', '', '', '', '', '', '', '', '', '', '', '', 'ফল;সবজি'],
  ['pin', "Tap the elephant's trunk", '', '', '', '', '', '', '', '20', 'standard', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '🐘', '30', '60', '12'],
  ['audio', 'Which word did you hear?', 'আম', 'জাম', 'কলা', '', '', '', '1', '20', 'standard', '', '', '', '', '', '', '', '', '', '', '', '', '', 'আম', 'bn'],
  ['open', 'বর্ষাকাল তোমার কেমন লাগে? কেন?', '', '', '', '', '', '', '', '120', 'standard', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'একটি মত আর অন্তত একটি কারণ'],
  ['expr', 'Write A XOR B using AND, OR and NOT', '', '', '', '', '', '', '', '30', 'standard', "A'B + AB'", '', '', '', '', '', '', '', '', '', '', 'boolean'],
  ['truth', 'Fill in the output column', '', '', '', '', '', '', '', '60', 'standard', 'AB + C', '', '', '', '', '', '', '', '', '', '', 'fill'],
  ['truth', 'Write an expression for this table', '', '', '', '', '', '', '', '60', 'standard', 'A xor B', '', '', '', '', '', '', '', '', '', '', 'write'],
  ['numline', 'Place 1/2 on the number line', '', '', '', '', '', '', '', '30', 'standard', '', '', '', '0', '2', '1/4', '1/2', '0', '', '', '', 'fractions'],
  ['code', 'What does this program print?', '', '', '', '', '', '', '', '60', 'standard', '6', '', '', '', '', '', '', '', '', '', 'x = 2\nprint(x * 3)', 'python'],
  [
    'slide',
    'Why do we round numbers?',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    'none',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    'Rounding makes numbers easier to say, compare and work with in your head.',
    'info',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    'Ask for an everyday example first.',
  ],
  ['slide', 'Worked example: 25% of 80', 'Write 25% as a fraction: 1/4', 'Divide 80 by 4', 'The answer is 20', '', '', '', '', '', 'none', '', '', '', '', '', '', '', '', '', '', '', 'example'],
  ['rating', 'How confident do you feel about fractions?', 'Not at all', 'Very', '', '', '', '', '', '20', 'none', '', '', '', '', '5'],
  ['likert', 'Homework helps me understand the lesson.', '', '', '', '', '', '', '', '20', 'none'],
  ['brainstorm', 'Ways to save water at school', '', '', '', '', '', '', '', '90', 'none'],
  [
    'code',
    'Write the missing line',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '60',
    'standard',
    'assign y = b & a;',
    '',
    '',
    '',
    '',
    '',
    '2',
    '',
    '',
    '',
    'module and2(input a, b, output y);\n  assign y = a & b;\nendmodule',
    'verilog',
  ],
]

/** Reads CSV text (quotes, commas and new lines inside quotes, and a byte-order mark). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const s = text.replace(/^﻿/, '')
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(cell)
      cell = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += c
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim()))
}

const TYPES: Record<string, QType> = {
  quiz: 'quiz',
  mcq: 'quiz',
  choice: 'quiz',
  multi: 'multi',
  'multi-select': 'multi',
  multiselect: 'multi',
  truefalse: 'truefalse',
  'true/false': 'truefalse',
  tf: 'truefalse',
  type: 'type',
  'type answer': 'type',
  expr: 'expr',
  expression: 'expr',
  'maths answer': 'expr',
  'math answer': 'expr',
  boolean: 'expr',
  truth: 'truth',
  'truth table': 'truth',
  truthtable: 'truth',
  numline: 'numline',
  'number line': 'numline',
  numberline: 'numline',
  code: 'code',
  program: 'code',
  'code output': 'code',
  'missing line': 'code',
  text: 'type',
  short: 'type',
  slider: 'slider',
  number: 'number',
  order: 'order',
  puzzle: 'order',
  sequence: 'order',
  poll: 'poll',
  wordcloud: 'wordcloud',
  'word cloud': 'wordcloud',
  blanks: 'blanks',
  'fill in the blanks': 'blanks',
  fill: 'blanks',
  cloze: 'blanks',
  sentence: 'blanks',
  numeric: 'number',
  'number answer': 'number',
  numerical: 'number',
  match: 'match',
  matching: 'match',
  pairs: 'match',
  classify: 'classify',
  sort: 'classify',
  groups: 'classify',
  classification: 'classify',
  pin: 'pin',
  'pin on picture': 'pin',
  hotspot: 'pin',
  audio: 'audio',
  listen: 'audio',
  open: 'open',
  long: 'open',
  'long answer': 'open',
  essay: 'open',
  reflection: 'open',
  slide: 'slide',
  info: 'slide',
  information: 'slide',
  story: 'slide',
  example: 'slide',
  'worked example': 'slide',
  discussion: 'slide',
  rating: 'rating',
  stars: 'rating',
  scale: 'rating',
  likert: 'likert',
  agree: 'likert',
  'agree or disagree': 'likert',
  brainstorm: 'brainstorm',
  brainstorming: 'brainstorm',
  ideas: 'brainstorm',
}
const SLIDE_WORDS: Record<string, SlideKind> = { info: 'info', information: 'info', story: 'story', example: 'example', 'worked example': 'example', discussion: 'discussion', discuss: 'discussion' }
const POINTS: Record<string, PointsMode> = { standard: 'standard', double: 'double', none: 'none', '0': 'none', '2x': 'double' }

const digits = (s: string) => s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))

export type ImportResult = { questions: Question[]; problems: { row: number; message: string }[] }

/** Turns spreadsheet rows (first row = headers) into questions. Rows with problems are reported, not dropped silently. */
export function rowsToQuestions(rows: string[][], defaultTime: number): ImportResult {
  const problems: ImportResult['problems'] = []
  if (!rows.length) return { questions: [], problems: [{ row: 0, message: 'The file is empty.' }] }
  const head = rows[0].map((h) => h.trim().toLowerCase())
  const col = (name: string) => head.indexOf(name.toLowerCase())
  if (col('question') < 0) return { questions: [], problems: [{ row: 1, message: 'No "Question" column. Use the template.' }] }
  const get = (r: string[], name: string) => (col(name) >= 0 ? (r[col(name)] ?? '').trim() : '')
  const num = (r: string[], name: string) => {
    const v = digits(get(r, name))
    return v === '' ? undefined : Number(v)
  }

  const questions: Question[] = []
  rows.slice(1).forEach((r, i) => {
    const rowNo = i + 2
    const type = TYPES[get(r, 'type').toLowerCase() || 'quiz']
    if (!type) {
      problems.push({ row: rowNo, message: `Unknown type "${get(r, 'type')}".` })
      return
    }
    const timeRaw = get(r, 'time').toLowerCase()
    const time = timeRaw === 'none' || timeRaw === 'unlimited' || timeRaw === '0' ? null : (num(r, 'time') ?? defaultTime)
    const q: Question = { ...blankQuestion(type, time), prompt: get(r, 'question') }
    const options = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => get(r, `option ${n}`)).filter(Boolean)
    if (type === 'quiz' || type === 'multi' || type === 'order' || type === 'poll' || type === 'audio') q.options = options.map((text) => ({ text }))
    const split = (cell: string) => {
      const at = cell.indexOf('=')
      return at < 0 ? [cell.trim(), ''] : [cell.slice(0, at).trim(), cell.slice(at + 1).trim()]
    }
    if (type === 'match') {
      const pairs = options.map(split)
      q.options = pairs.map(([l]) => ({ text: l }))
      q.pairs = pairs.map(([, rr]) => ({ text: rr }))
    }
    if (type === 'classify') {
      q.groups = get(r, 'groups')
        .split(/[;|]/)
        .map((g) => g.trim())
        .filter(Boolean)
      const items = options.map(split)
      q.options = items.map(([l]) => ({ text: l }))
      q.correct = items.map(([, g]) => {
        const byName = q.groups!.findIndex((x) => x.toLowerCase() === g.toLowerCase())
        const byNo = Number(digits(g)) - 1
        return byName >= 0 ? byName : Number.isInteger(byNo) ? byNo : -1
      })
    }
    if (type === 'blanks') {
      const text = get(r, 'text')
      if (text) q.cloze = text
      else {
        q.cloze = q.prompt
        q.prompt = ''
      }
    }
    if (type === 'number') q.number = { answer: num(r, 'answer') ?? NaN, tolerance: num(r, 'margin') ?? 0, ...(get(r, 'unit') ? { unit: get(r, 'unit') } : {}) }
    if (type === 'pin') {
      const pic = get(r, 'picture')
      if (pic) q.show = { pic: { emoji: pic } }
      q.target = { x: num(r, 'pin x') ?? NaN, y: num(r, 'pin y') ?? NaN, r: num(r, 'pin size') ?? 12 }
    }
    if (type === 'audio') {
      const lang = get(r, 'say language').toLowerCase()
      q.say = { text: get(r, 'say'), lang: lang === 'en' || lang === 'english' ? 'en' : 'bn' }
    }
    if (type === 'truefalse') {
      q.options = TRUE_FALSE
      const c = get(r, 'correct').toLowerCase()
      q.correct = ['false', 'f', '2', 'মিথ্যা', 'no'].includes(c) ? [1] : [0]
    } else if (type === 'quiz' || type === 'multi' || type === 'audio') {
      q.correct = get(r, 'correct')
        .split(/[;,| ]+/)
        .filter(Boolean)
        .map((x) => Number(x.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))) - 1)
        .filter((x) => Number.isInteger(x))
    }
    if (type === 'open') q.guide = get(r, 'guide')
    // Maths answer: the accepted expression in "accepted"; the "unit" column may say "algebra" (logic is the default).
    if (type === 'expr') {
      q.exprMode = get(r, 'unit').toLowerCase() === 'algebra' ? 'algebra' : 'boolean'
      q.accepted = [get(r, 'accepted').trim()].filter(Boolean)
    }
    // Truth table: the expression in "accepted"; "write" in the "unit" column has players write the expression instead.
    if (type === 'truth') {
      q.truth = { mode: get(r, 'unit').toLowerCase() === 'write' ? 'write' : 'fill' }
      q.accepted = [get(r, 'accepted').trim()].filter(Boolean)
    }
    if (type === 'numline') {
      const v = (name: string, d: number) => {
        const raw = get(r, name)
        return raw === '' ? d : (readLineValue(raw) ?? NaN)
      }
      const flags = get(r, 'unit').toLowerCase()
      q.line = {
        min: v('min', 0),
        max: v('max', 10),
        step: v('step', 1),
        answer: v('answer', NaN),
        margin: v('margin', 0),
        ...(/free|any/.test(flags) ? { free: true } : {}),
        ...(/ends/.test(flags) ? { ends: true } : {}),
        ...(/frac/.test(flags) ? { frac: true } : {}),
      }
    }
    // Code: the program in "text", the language in "unit"; a line number in "answer" makes it a missing-line question.
    if (type === 'code') {
      const name = get(r, 'unit').toLowerCase().replace('c++', 'c').replace(/^js$/, 'javascript')
      const lang: CodeLang = (CODE_LANGS as string[]).includes(name) ? (name as CodeLang) : 'text'
      const lineNo = num(r, 'answer')
      const src = (col('text') >= 0 ? (r[col('text')] ?? '') : '').replace(/\s+$/, '')
      if (lineNo !== undefined) {
        q.code = { lang, src, mode: 'line', line: lineNo - 1 }
        q.accepted = get(r, 'accepted')
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean)
      } else {
        q.code = { lang, src, mode: 'output' }
        q.accepted = [col('accepted') >= 0 ? (r[col('accepted')] ?? '') : ''].filter((s) => s.trim())
      }
    }
    if (type === 'slide') {
      const word = get(r, 'unit').toLowerCase() || get(r, 'type').toLowerCase()
      const kind: SlideKind = SLIDE_WORDS[word] ?? (SLIDE_KINDS.includes(word as SlideKind) ? (word as SlideKind) : 'info')
      q.slide = { kind, body: col('text') >= 0 ? (r[col('text')] ?? '').trim() : '', ...(options.length ? { steps: options } : {}) }
      q.time = null
    }
    if (type === 'rating') q.scale = { max: num(r, 'max') ?? 5, ...(options[0] ? { low: options[0] } : {}), ...(options[1] ? { high: options[1] } : {}) }
    if (get(r, 'notes')) q.notes = get(r, 'notes')
    if (type === 'type')
      q.accepted = get(r, 'accepted')
        .split(/[;|]/)
        .map((s) => s.trim())
        .filter(Boolean)
    if (type === 'slider') q.slider = { min: num(r, 'min') ?? 0, max: num(r, 'max') ?? 10, step: num(r, 'step') ?? 1, answer: num(r, 'answer') ?? 0, margin: num(r, 'margin') ?? 0 }
    const pts = get(r, 'points').toLowerCase()
    if (pts) {
      if (POINTS[pts]) q.points = POINTS[pts]
      else if (Number.isFinite(Number(pts))) {
        q.points = 'custom'
        q.customPoints = Number(pts)
      }
    }
    if (get(r, 'explanation')) q.explanation = get(r, 'explanation')
    if (get(r, 'hint')) q.hint = get(r, 'hint')
    const issues = validate(q)
    if (issues.length) problems.push({ row: rowNo, message: issues.join(' ') })
    questions.push(q)
  })
  return { questions, problems }
}

export function templateCsv(): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  return '﻿' + [TEMPLATE_HEADERS, ...TEMPLATE_ROWS].map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n'
}

/** Rows of the first sheet of an Excel file, as text. */
export async function xlsxRows(data: ArrayBuffer): Promise<string[][]> {
  const ExcelJS = (await importOrReload(() => import('exceljs'))).default
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(data)
  const ws = wb.worksheets[0]
  if (!ws) return []
  const out: string[][] = []
  ws.eachRow({ includeEmpty: false }, (row) => {
    const cells: string[] = []
    row.eachCell({ includeEmpty: true }, (c, n) => {
      const v = c.value
      cells[n - 1] =
        v === null || v === undefined
          ? ''
          : typeof v === 'object' && 'text' in v
            ? String((v as { text: string }).text)
            : typeof v === 'object' && 'result' in v
              ? String((v as { result: unknown }).result ?? '')
              : String(v)
    })
    out.push(Array.from(cells, (c) => c ?? ''))
  })
  return out
}
