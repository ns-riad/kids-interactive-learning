/**
 * Mental maths: a round of 10 quick questions against the clock. Levels climb from adding within
 * 5 to mixed operations up to 100. Facts used in recent rounds are kept out where possible.
 */
import type { Rng } from '../rng'

export type MathQ = {
  /** Shown as written, with "?" in the place of the missing number. */
  parts: (number | string)[]
  answer: number
  /** A stable key for the fact, to avoid repeats. */
  key: string
}

type Make = (rng: Rng) => MathQ

const q = (parts: (number | string)[], answer: number): MathQ => ({ parts, answer, key: parts.join(' ') })
const add = (a: number, b: number) => q([a, '+', b, '=', '?'], a + b)
const sub = (a: number, b: number) => q([a, '−', b, '=', '?'], a - b)
const mul = (a: number, b: number) => q([a, '×', b, '=', '?'], a * b)
const div = (a: number, b: number) => q([a * b, '÷', b, '=', '?'], a)

export type MentalLevel = { make: Make; seconds: number }

const addWithin = (max: number): Make => (r) => {
  const a = r.int(0, max - 1)
  return add(a, r.int(1, max - a))
}
const subWithin = (max: number): Make => (r) => {
  const a = r.int(2, max)
  return sub(a, r.int(1, a))
}
const either = (...makers: Make[]): Make => (r) => r.pick(makers)(r)
const table = (...ns: number[]): Make => (r) => (r.chance(0.5) ? mul(r.pick(ns), r.int(1, 10)) : mul(r.int(1, 10), r.pick(ns)))

/** A missing-number question built from a normal one: a + ? = c. */
const missing = (base: Make): Make => (r) => {
  const b = base(r)
  const [x, op, y] = b.parts as [number, string, number]
  if (r.chance(0.5)) return q([x, op, '?', '=', b.answer], y)
  return q(['?', op, y, '=', b.answer], x)
}

export const MENTAL_LEVELS: MentalLevel[] = [
  { make: addWithin(5), seconds: 90 },
  { make: addWithin(10), seconds: 90 },
  { make: subWithin(10), seconds: 90 },
  { make: either(addWithin(10), subWithin(10)), seconds: 75 },
  { make: (r) => { const a = r.int(1, 9); return r.chance(0.5) ? q([a, '+', '?', '=', 10], 10 - a) : q(['?', '+', a, '=', 10], 10 - a) }, seconds: 75 },
  { make: addWithin(20), seconds: 80 },
  { make: subWithin(20), seconds: 80 },
  { make: (r) => { const a = r.int(1, 10); return r.chance(0.5) ? add(a, a) : q(['½ ×', a * 2, '=', '?'], a) }, seconds: 70 },
  { make: (r) => { const a = r.int(1, 8) * 10; return r.chance(0.5) ? add(a, r.int(1, 10 - a / 10) * 10) : sub(a + 10, r.int(1, a / 10) * 10) }, seconds: 70 },
  { make: (r) => add(r.int(11, 89), r.int(1, 9)), seconds: 80 },
  { make: (r) => sub(r.int(11, 99), r.int(1, 9)), seconds: 80 },
  { make: (r) => { const a = r.int(11, 89); return r.chance(0.5) ? add(a, r.int(11, 99 - a < 11 ? 11 : 99 - a)) : sub(a, r.int(10, a)) }, seconds: 90 },
  { make: table(2, 5, 10), seconds: 60 },
  { make: table(3, 4), seconds: 60 },
  { make: table(6, 7, 8, 9), seconds: 70 },
  { make: (r) => div(r.int(1, 10), r.int(2, 10)), seconds: 70 },
  { make: missing(either(table(2, 3, 4, 5), addWithin(20), subWithin(20))), seconds: 80 },
  { make: (r) => { const a = r.int(2, 9); const b = r.int(2, 9); const c = r.int(1, a + b - 1); return q([a, '+', b, '−', c, '=', '?'], a + b - c) }, seconds: 80 },
  { make: either(addWithin(50), subWithin(50), table(2, 3, 4, 5, 6, 7, 8, 9), (r) => div(r.int(2, 10), r.int(2, 9))), seconds: 70 },
  { make: either(missing(table(3, 4, 6, 7, 8, 9)), (r) => add(r.int(21, 79), r.int(11, 20)), (r) => sub(r.int(40, 99), r.int(11, 39)), (r) => div(r.int(2, 10), r.int(3, 9))), seconds: 60 },
]

export const ROUND = 10

/** Ten different questions, avoiding the recently used facts while that is possible. */
export function makeRound(level: MentalLevel, rng: Rng, recent: Set<string> = new Set()): MathQ[] {
  const out: MathQ[] = []
  const used = new Set<string>()
  for (let tries = 0; out.length < ROUND && tries < 400; tries++) {
    const m = level.make(rng)
    if (used.has(m.key) || m.answer < 0) continue
    if (recent.has(m.key) && tries < 200) continue
    used.add(m.key)
    out.push(m)
  }
  // Very small levels (adding within 5) have few facts: allow repeats from earlier rounds.
  while (out.length < ROUND) out.push(level.make(rng))
  return out
}

/** Stars from right answers: 10 = 3, 8 or 9 = 2, 6 or 7 = 1, fewer = try again. */
export const mentalStars = (right: number) => (right >= 10 ? 3 : right >= 8 ? 2 : right >= 6 ? 1 : 0)
