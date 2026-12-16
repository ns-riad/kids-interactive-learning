/**
 * Mental maths: a round of 10 quick questions against the clock. Each class band has its own
 * topics, taken from the maths books (Pre-school counting up to Class 5 decimals and percentages).
 * Levels walk through the topics, mixing in the one before for practice, with less time as they go;
 * the champion level of a band mixes all of them.
 */
import type { Bi } from '../../lib/types'
import { BANDS, lerp, LEVELS, place, PER_BAND } from '../bands'
import type { Rng } from '../rng'

/** A number, a symbol, or a word in both languages (for LCM, average and so on). */
export type Part = number | string | Bi

export type MathQ = {
  /** Shown as written, with "?" in the place of the missing number. */
  parts: Part[]
  answer: number
  /** A stable key for the fact, to avoid repeats. */
  key: string
}

type Make = (rng: Rng) => MathQ
type Topic = { title: Bi; make: Make; decimals?: boolean }

const round2 = (x: number) => Math.round(x * 100) / 100
const keyOf = (parts: Part[]) => parts.map((p) => (typeof p === 'object' ? p.en : String(p))).join(' ')
const q = (parts: Part[], answer: number): MathQ => {
  const clean = parts.map((p) => (typeof p === 'number' ? round2(p) : p))
  return { parts: clean, answer: round2(answer), key: keyOf(clean) }
}
const add = (a: number, b: number) => q([a, '+', b, '=', '?'], a + b)
const sub = (a: number, b: number) => q([a, '−', b, '=', '?'], a - b)
const mul = (a: number, b: number) => q([a, '×', b, '=', '?'], a * b)
const div = (a: number, b: number) => q([a * b, '÷', b, '=', '?'], a)

const either = (...makers: Make[]): Make => (r) => r.pick(makers)(r)
const addWithin = (max: number): Make => (r) => {
  const a = r.int(0, max - 1)
  return add(a, r.int(1, max - a))
}
const subWithin = (max: number): Make => (r) => {
  const a = r.int(2, max)
  return sub(a, r.int(1, a))
}
const table = (...ns: number[]): Make => (r) => (r.chance(0.5) ? mul(r.pick(ns), r.int(1, 10)) : mul(r.int(1, 10), r.pick(ns)))
const makeTo = (total: number): Make => (r) => {
  const a = r.int(1, total - 1)
  return r.chance(0.5) ? q([a, '+', '?', '=', total], total - a) : q(['?', '+', a, '=', total], total - a)
}
/** A missing-number question from a normal one: a + ? = c or ? + b = c. */
const missing = (base: Make): Make => (r) => {
  const b = base(r)
  const [x, op, y] = b.parts as [number, string, number]
  return r.chance(0.5) ? q([x, op, '?', '=', b.answer], y) : q(['?', op, y, '=', b.answer], x)
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const LCM: Bi = { bn: 'ল.সা.গু.', en: 'LCM' }
const HCF: Bi = { bn: 'গ.সা.গু.', en: 'HCF' }
const AVG: Bi = { bn: 'গড়', en: 'Average of' }

const t = (bn: string, en: string, make: Make, decimals = false): Topic => ({ title: { bn, en }, make, decimals })

/** Topics per band, in teaching order. */
const TOPICS: Topic[][] = [
  // Pre-school: counting on and back, adding and taking away within 10.
  [
    t('এক বেশি', 'One more', (r) => add(r.int(0, 9), 1)),
    t('এক কম', 'One less', (r) => sub(r.int(1, 10), 1)),
    t('৫-এর মধ্যে যোগ', 'Adding within 5', addWithin(5)),
    t('৫-এর মধ্যে বিয়োগ', 'Taking away within 5', subWithin(5)),
    t('৫ বানাই', 'Make 5', makeTo(5)),
    t('১০-এর মধ্যে যোগ', 'Adding within 10', addWithin(10)),
    t('১০-এর মধ্যে বিয়োগ', 'Taking away within 10', subWithin(10)),
    t('১০ বানাই', 'Make 10', makeTo(10)),
  ],
  // Class 1: numbers to 20, then to 100 (Primary Mathematics, Class 1).
  [
    t('দ্রুত যোগ (১০-এর মধ্যে)', 'Quick adding within 10', addWithin(10)),
    t('১০ আর আরও কিছু', 'Ten and some more', (r) => (r.chance(0.5) ? add(10, r.int(1, 10)) : add(r.int(11, 15), r.int(1, 4)))),
    t('২০-এর মধ্যে বিয়োগ', 'Taking away within 20', (r) => { const a = r.int(11, 20); return sub(a, r.int(1, a - 10)) }),
    t('দশ পার করে যোগ', 'Adding across ten', (r) => { const a = r.int(5, 9); return add(a, r.int(11 - a, 9)) }),
    t('দশ পার করে বিয়োগ', 'Taking away across ten', (r) => { const a = r.int(11, 18); return sub(a, r.int(a - 9, 9)) }),
    t('দশকের যোগ-বিয়োগ', 'Adding and taking away tens', (r) => { const a = r.int(1, 8); return r.chance(0.5) ? add(a * 10, r.int(1, 9 - a) * 10) : sub((a + 1) * 10, r.int(1, a) * 10) }),
    t('দুই অঙ্ক + এক অঙ্ক', 'Two digits + one digit', (r) => { const a = r.int(2, 9) * 10 + r.int(0, 5); return add(a, r.int(1, 9 - (a % 10))) }),
    t('দুই অঙ্ক + দশক', 'Two digits + tens', (r) => { const a = r.int(11, 59); return add(a, r.int(1, Math.floor((99 - a) / 10)) * 10) }),
    t('হারানো সংখ্যা (২০-এর মধ্যে)', 'Missing number within 20', missing(either((r) => add(r.int(1, 10), r.int(1, 10)), (r) => { const a = r.int(5, 20); return sub(a, r.int(1, a)) }))),
  ],
  // Class 2: adding and taking away with carrying, the idea of multiplying.
  [
    t('দ্বিগুণ', 'Doubles', (r) => { const a = r.int(5, 25); return add(a, a) }),
    t('হাতে রেখে যোগ', 'Adding with carrying', (r) => { const a = r.int(2, 8) * 10 + r.int(5, 9); return add(a, r.int(10 - (a % 10), 9)) }),
    t('ধার করে বিয়োগ', 'Taking away with borrowing', (r) => { const a = r.int(2, 9) * 10 + r.int(0, 4); return sub(a, r.int((a % 10) + 1, 9)) }),
    t('দুই অঙ্কের যোগ', 'Two-digit adding', (r) => { const a = r.int(11, 60); return add(a, r.int(11, 99 - a)) }),
    t('দুই অঙ্কের বিয়োগ', 'Two-digit taking away', (r) => { const a = r.int(30, 99); return sub(a, r.int(11, a - 5)) }),
    t('২, ৫, ১০-এর নামতা', 'Tables of 2, 5 and 10', table(2, 5, 10)),
    t('৩ ও ৪-এর নামতা', 'Tables of 3 and 4', table(3, 4)),
    t('হারানো সংখ্যা (১০০-এর মধ্যে)', 'Missing number within 100', missing(either((r) => { const a = r.int(11, 60); return add(a, r.int(5, 99 - a)) }, (r) => { const a = r.int(30, 99); return sub(a, r.int(5, a - 5)) }))),
  ],
  // Class 3: all tables, division, three-digit numbers.
  [
    t('৬ ও ৭-এর নামতা', 'Tables of 6 and 7', table(6, 7)),
    t('৮ ও ৯-এর নামতা', 'Tables of 8 and 9', table(8, 9)),
    t('সব নামতা', 'All the tables', table(2, 3, 4, 5, 6, 7, 8, 9, 10)),
    t('ভাগ', 'Division facts', (r) => div(r.int(1, 10), r.int(2, 10))),
    t('শতক ও দশকের যোগ', 'Adding hundreds and tens', (r) => { const a = r.int(1, 7) * 100 + r.int(0, 5) * 10; return r.chance(0.5) ? add(a, r.int(1, 2) * 100) : add(a, r.int(1, 4) * 10) }),
    t('তিন অঙ্ক ± দুই অঙ্ক', 'Three digits ± two digits', (r) => { const a = r.int(120, 900); return r.chance(0.5) ? add(a, r.int(11, 99)) : sub(a, r.int(11, 99)) }),
    t('দুই অঙ্ক × এক অঙ্ক', 'Two digits × one digit', (r) => mul(r.int(11, 30), r.int(2, 5))),
    t('অর্ধেক ও চার ভাগের এক', 'Halves and quarters', (r) => { if (r.chance(0.5)) { const w = r.int(2, 30) * 2; return q(['½', '×', w, '=', '?'], w / 2) } const w = r.int(2, 15) * 4; return q(['¼', '×', w, '=', '?'], w / 4) }),
    t('হারানো গুণ', 'Missing multiplication', missing(table(3, 4, 6, 7, 8, 9))),
  ],
  // Class 4: place value, bigger products, fractions of amounts, factors and multiples.
  [
    t('১০ ও ১০০ দিয়ে গুণ-ভাগ', '×10, ×100 and ÷10', (r) => { const a = r.int(3, 99); return r.pick([mul(a, 10), mul(a, 100), div(a, 10)]) }),
    t('বড় গুণ', 'Bigger multiplying', (r) => mul(r.int(21, 99), r.int(3, 9))),
    t('দুই অঙ্ককে এক অঙ্ক দিয়ে ভাগ', 'Two digits ÷ one digit', (r) => div(r.int(11, 25), r.int(2, 4))),
    t('ভগ্নাংশের মান', 'Fractions of amounts', (r) => { const [f, n, d] = r.pick([['¾', 3, 4], ['⅔', 2, 3], ['⅖', 2, 5], ['⅜', 3, 8]] as const); const w = r.int(2, 10) * d; return q([f, '×', w, '=', '?'], (w / d) * n) }),
    t('১১ ও ২৫ দিয়ে গুণ', '×11 and ×25', (r) => (r.chance(0.5) ? mul(r.int(12, 45), 11) : mul(r.int(2, 16) * 2, 25))),
    t('বর্গ', 'Squares', (r) => { const a = r.int(2, 15); return q([`${a}²`, '=', '?'], a * a) }),
    t('আগে গুণ, পরে যোগ', 'Multiply first, then add', (r) => { const a = r.int(2, 20); const b = r.int(2, 9); const c = r.int(2, 9); return r.chance(0.5) ? q([a, '+', b, '×', c, '=', '?'], a + b * c) : q([b, '×', c, '−', Math.min(a, b * c), '=', '?'], b * c - Math.min(a, b * c)) }),
    t('ল.সা.গু.', 'Lowest common multiple', (r) => { const [a, b] = r.pick([[2, 3], [3, 4], [4, 6], [2, 5], [6, 8], [3, 5], [4, 10], [6, 9], [5, 6], [8, 12]]); return q([LCM, `(${a}, ${b})`, '=', '?'], (a * b) / gcd(a, b)) }),
    t('গ.সা.গু.', 'Highest common factor', (r) => { const g = r.int(2, 9); const [x, y] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); return q([HCF, `(${g * x}, ${g * y})`, '=', '?'], g) }),
  ],
  // Class 5: decimals, percentages, averages, brackets.
  [
    t('দশমিকের যোগ', 'Adding decimals', (r) => { const a = r.int(1, 49) / 10; const b = r.int(1, 49) / 10; return add(a, b) }, true),
    t('দশমিকের বিয়োগ', 'Taking away decimals', (r) => { const a = r.int(20, 99) / 10; return sub(a, r.int(1, a * 10 - 1) / 10) }, true),
    t('দশমিক × ১০, ÷ ১০', 'Decimals ×10 and ÷10', (r) => { const a = r.int(11, 99) / 10; return r.chance(0.5) ? mul(a, 10) : q([a * 10, '÷', 10, '=', '?'], a) }, true),
    t('শতকরা', 'Percentages', (r) => { const p = r.pick([10, 20, 25, 50, 75]); const w = r.int(1, 12) * (p === 25 || p === 75 ? 4 : p === 50 ? 2 : 10); return q([`${p}%`, '×', w, '=', '?'], (p * w) / 100) }),
    t('গড়', 'Averages', (r) => { const m = r.int(3, 20); const d = r.int(1, 3); return q([AVG, `(${m - d}, ${m}, ${m + d})`, '=', '?'], m) }),
    t('দুই অঙ্ক × দুই অঙ্ক', 'Two digits × two digits', (r) => mul(r.int(11, 25), r.pick([11, 12, 15, 20]))),
    t('তিন অঙ্ককে এক অঙ্ক দিয়ে ভাগ', 'Three digits ÷ one digit', (r) => div(r.int(20, 99), r.int(2, 9))),
    t('বর্গ ও ঘন', 'Squares and cubes', (r) => { const a = r.int(2, 6); return r.chance(0.5) ? q([`${a}³`, '=', '?'], a ** 3) : q([`${a + 9}²`, '=', '?'], (a + 9) ** 2) }),
    t('বন্ধনী', 'Brackets', (r) => { const a = r.int(2, 12); const b = r.int(2, 12); const c = r.int(2, 6); return r.chance(0.5) ? q(['(', a, '+', b, ')', '×', c, '=', '?'], (a + b) * c) : q([c, '×', '(', Math.max(a, b) + 3, '−', Math.min(a, b), ')', '=', '?'], c * (Math.max(a, b) + 3 - Math.min(a, b))) }),
  ],
]

/** Seconds per round, start and end of each band. */
const TIME: [number, number][] = [
  [120, 80],
  [100, 70],
  [100, 70],
  [100, 70],
  [120, 80],
  [120, 85],
]

export type MentalLevel = { make: Make; seconds: number; topic: Bi; decimals: boolean }

export function mentalLevel(level: number): MentalLevel {
  const { band, j, t: at, champion } = place(level)
  const topics = TOPICS[band]
  const [s0, s1] = TIME[band]
  if (champion)
    return {
      make: either(...topics.map((x) => x.make)),
      seconds: Math.round(s1 * 0.9),
      topic: { bn: `${BANDS[band].short.bn} চ্যাম্পিয়ন`, en: `${BANDS[band].short.en} champion` },
      decimals: topics.some((x) => x.decimals),
    }
  const k = Math.min(topics.length - 1, Math.floor((j * topics.length) / (PER_BAND - 1)))
  // Every third level mixes in the topic before, for practice.
  const mix = j % 3 === 2 && k > 0
  return {
    make: mix ? either(topics[k].make, topics[k - 1].make) : topics[k].make,
    seconds: Math.round(lerp(s0, s1, at)),
    topic: topics[k].title,
    decimals: Boolean(topics[k].decimals || (mix && topics[k - 1].decimals)),
  }
}

export const MENTAL_LEVELS: MentalLevel[] = Array.from({ length: LEVELS }, (_, i) => mentalLevel(i))

export const ROUND = 10

/** Ten different questions, avoiding the recently used facts while that is possible. */
export function makeRound(level: Pick<MentalLevel, 'make'>, rng: Rng, recent: Set<string> = new Set()): MathQ[] {
  const out: MathQ[] = []
  const used = new Set<string>()
  for (let tries = 0; out.length < ROUND && tries < 400; tries++) {
    const m = level.make(rng)
    if (used.has(m.key) || m.answer < 0) continue
    if (recent.has(m.key) && tries < 200) continue
    used.add(m.key)
    out.push(m)
  }
  // Very small topics (one more, one less) have few facts: allow repeats from earlier rounds.
  while (out.length < ROUND) out.push(level.make(rng))
  return out
}

/** Stars from right answers: 10 = 3, 8 or 9 = 2, 6 or 7 = 1, fewer = try again. */
export const mentalStars = (right: number) => (right >= 10 ? 3 : right >= 8 ? 2 : right >= 6 ? 1 : 0)
