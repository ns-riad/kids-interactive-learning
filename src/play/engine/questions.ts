/** Checking, publishing and marking questions. Pure functions: no Firebase, no React. */
import type { AnswerValue, KeyEntry, Option, PublicQuestion, QType, Question } from './types'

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
  }
}

const filled = (o: Option) => Boolean(o.text?.trim() || o.pic)

/** Problems that stop a question from being played. Empty list = fine. */
export function validate(q: Question): string[] {
  const p: string[] = []
  if (!q.prompt.trim() && !q.show) p.push('Write the question.')
  if (q.time !== null && (q.time < 5 || q.time > 600)) p.push('Time must be 5 to 600 seconds.')
  if (q.points === 'custom' && !(q.customPoints! >= 0 && q.customPoints! <= 10000)) p.push('Custom points must be 0 to 10000.')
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
  }
  if (q.options.length > 6) p.push('At most 6 answers.')
  return p
}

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
  const shuffle = q.type === 'order' || (shuffleAnswers && (q.type === 'quiz' || q.type === 'multi'))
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
  const correct =
    q.type === 'order' ? q.options.map((_, old) => newIndex[old]) : q.correct.map((old) => newIndex[old] ?? old)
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
    ...(q.slider ? { slider: { min: q.slider.min, max: q.slider.max, step: q.slider.step } } : {}),
  }
  const key: KeyEntry = {
    correct,
    accepted: q.accepted.map((a) => a.trim()).filter(Boolean),
    ...(q.slider ? { slider: { answer: q.slider.answer, margin: q.slider.margin } } : {}),
    ...(q.explanation ? { explanation: q.explanation } : {}),
  }
  return { pub, key }
}

/** Typed answers match whatever the case, spacing or Unicode form. */
export const normalizeText = (s: string) => s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ')

export type Mark = { correct: boolean; /** 0 to 1, for partial credit */ fraction: number }

/** Marks one answer. A missing or malformed answer is simply wrong. */
export function evaluate(q: PublicQuestion, key: KeyEntry, value: AnswerValue | undefined, partial: boolean): Mark {
  const wrong: Mark = { correct: false, fraction: 0 }
  if (value === undefined || value === null) return wrong
  switch (q.type) {
    case 'quiz':
    case 'truefalse':
      return typeof value === 'number' && key.correct.includes(value) ? { correct: true, fraction: 1 } : wrong
    case 'multi': {
      if (!Array.isArray(value)) return wrong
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
      if (!Array.isArray(value) || value.length !== key.correct.length) return wrong
      // value[i] = option shown at index value[i] was put in place i. key.correct[i] = the option that belongs in place i.
      const inPlace = value.filter((v, i) => v === key.correct[i]).length
      if (inPlace === key.correct.length) return { correct: true, fraction: 1 }
      return partial ? { correct: false, fraction: inPlace / key.correct.length } : wrong
    }
    case 'type':
      return typeof value === 'string' && key.accepted.some((a) => normalizeText(a) === normalizeText(value))
        ? { correct: true, fraction: 1 }
        : wrong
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
      return wrong
  }
}

/** Is this a well-formed answer for the question? Used before sending. */
export function isValidAnswer(q: PublicQuestion, v: AnswerValue): boolean {
  switch (q.type) {
    case 'quiz':
    case 'truefalse':
    case 'poll':
      return Number.isInteger(v) && (v as number) >= 0 && (v as number) < (q.type === 'truefalse' ? 2 : q.options.length)
    case 'multi':
      return Array.isArray(v) && v.length > 0 && v.every((i) => Number.isInteger(i) && i >= 0 && i < q.options.length)
    case 'order':
      return Array.isArray(v) && v.length === q.options.length && new Set(v).size === v.length
    case 'type':
    case 'wordcloud':
      return typeof v === 'string' && v.trim().length > 0 && v.length <= 60
    case 'slider':
      return typeof v === 'number' && !!q.slider && v >= q.slider.min && v <= q.slider.max
  }
}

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
      return typeof v === 'number' ? (q.type === 'truefalse' ? ['True', 'False'][v] ?? '' : opt(v)) : ''
    case 'multi':
      return Array.isArray(v) ? v.map(opt).join(' | ') : ''
    case 'order':
      return Array.isArray(v) ? v.map(opt).join(' > ') : ''
    default:
      return String(v)
  }
}

/** The right answer as readable text, for reports. */
export function correctText(q: PublicQuestion, key: KeyEntry): string {
  switch (q.type) {
    case 'type':
      return key.accepted.join(' / ')
    case 'slider':
      return key.slider ? `${key.slider.answer}${key.slider.margin ? ` ± ${key.slider.margin}` : ''}` : ''
    case 'order':
      return answerText(q, key.correct)
    case 'multi':
      return answerText(q, key.correct)
    case 'poll':
    case 'wordcloud':
      return ''
    default:
      return key.correct.map((c) => answerText(q, c)).join(' / ')
  }
}
