/**
 * Questions from a spreadsheet (CSV or Excel). One row per question, with a header row:
 *   Type | Question | Option 1..6 | Correct | Time | Points | Accepted | Explanation | Hint | Min | Max | Step | Answer | Margin
 * Type: quiz, multi, truefalse, type, slider, order, poll, wordcloud.
 * Correct: option numbers from 1, e.g. "2" or "1;3"; for truefalse "true" or "false".
 * Order questions: list the options in the right order.
 */
import { blankQuestion, TRUE_FALSE, validate } from './questions'
import type { PointsMode, QType, Question } from './types'

export const TEMPLATE_HEADERS = ['Type', 'Question', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6', 'Correct', 'Time', 'Points', 'Accepted', 'Explanation', 'Hint', 'Min', 'Max', 'Step', 'Answer', 'Margin']

export const TEMPLATE_ROWS: string[][] = [
  ['quiz', 'কোনটি ফল?', 'আম', 'ইট', 'কলম', 'জুতা', '', '', '1', '20', 'standard', '', 'আম একটি ফল।', '', '', '', '', '', ''],
  ['multi', 'Which are even numbers?', '2', '3', '4', '5', '', '', '1;3', '30', 'double', '', '', 'Even numbers can be split in two.', '', '', '', '', ''],
  ['truefalse', 'The sun is a star.', '', '', '', '', '', '', 'true', '15', 'standard', '', '', '', '', '', '', '', ''],
  ['type', 'বাংলাদেশের রাজধানী কোনটি?', '', '', '', '', '', '', '', '30', 'standard', 'ঢাকা;Dhaka', '', '', '', '', '', '', ''],
  ['slider', 'How many legs does a spider have?', '', '', '', '', '', '', '', '20', 'standard', '', '', '', '0', '12', '1', '8', '0'],
  ['order', 'Put the numbers in order', '১', '২', '৩', '৪', '', '', '', '30', 'standard', '', '', '', '', '', '', '', ''],
  ['poll', 'Which game do you like best?', 'Football', 'Cricket', 'Chess', '', '', '', '', '20', 'none', '', '', '', '', '', '', '', ''],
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
  quiz: 'quiz', mcq: 'quiz', choice: 'quiz',
  multi: 'multi', 'multi-select': 'multi', multiselect: 'multi',
  truefalse: 'truefalse', 'true/false': 'truefalse', tf: 'truefalse',
  type: 'type', 'type answer': 'type', text: 'type', short: 'type',
  slider: 'slider', number: 'slider',
  order: 'order', puzzle: 'order', sequence: 'order',
  poll: 'poll', wordcloud: 'wordcloud', 'word cloud': 'wordcloud',
}
const POINTS: Record<string, PointsMode> = { standard: 'standard', double: 'double', none: 'none', '0': 'none', '2x': 'double' }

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
    const v = get(r, name).replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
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
    const options = [1, 2, 3, 4, 5, 6].map((n) => get(r, `option ${n}`)).filter(Boolean)
    if (type === 'quiz' || type === 'multi' || type === 'order' || type === 'poll') q.options = options.map((text) => ({ text }))
    if (type === 'truefalse') {
      q.options = TRUE_FALSE
      const c = get(r, 'correct').toLowerCase()
      q.correct = ['false', 'f', '2', 'মিথ্যা', 'no'].includes(c) ? [1] : [0]
    } else if (type === 'quiz' || type === 'multi') {
      q.correct = get(r, 'correct')
        .split(/[;,| ]+/)
        .filter(Boolean)
        .map((x) => Number(x.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))) - 1)
        .filter((x) => Number.isInteger(x))
    }
    if (type === 'type') q.accepted = get(r, 'accepted').split(/[;|]/).map((s) => s.trim()).filter(Boolean)
    if (type === 'slider')
      q.slider = { min: num(r, 'min') ?? 0, max: num(r, 'max') ?? 10, step: num(r, 'step') ?? 1, answer: num(r, 'answer') ?? 0, margin: num(r, 'margin') ?? 0 }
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
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(data)
  const ws = wb.worksheets[0]
  if (!ws) return []
  const out: string[][] = []
  ws.eachRow({ includeEmpty: false }, (row) => {
    const cells: string[] = []
    row.eachCell({ includeEmpty: true }, (c, n) => {
      const v = c.value
      cells[n - 1] = v === null || v === undefined ? '' : typeof v === 'object' && 'text' in v ? String((v as { text: string }).text) : typeof v === 'object' && 'result' in v ? String((v as { result: unknown }).result ?? '') : String(v)
    })
    out.push(Array.from(cells, (c) => c ?? ''))
  })
  return out
}
