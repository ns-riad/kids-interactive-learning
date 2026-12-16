/**
 * Helpers for the interactive math steps: their default titles and a check of their data
 * (used by content.test.ts, so a typo in a lesson file fails the tests, not the child).
 */
import type { Bi } from '../../lib/types'
import type { MathStep, MathStepKind, PatItem, Step } from './types'

export const mathStepLabels: Record<MathStepKind, Bi> = {
  count: { bn: 'গুনে দেখি', en: 'Count' },
  compare: { bn: 'তুলনা করি', en: 'Compare' },
  sign: { bn: 'বড়-ছোট চিহ্ন', en: 'Greater or less' },
  numberLine: { bn: 'সংখ্যারেখায় লাফ', en: 'Number line' },
  addTake: { bn: 'যোগ-বিয়োগ করি', en: 'Add and take away' },
  bond: { bn: 'সংখ্যার জোড়া', en: 'Number bonds' },
  placeValue: { bn: 'দশক ও একক', en: 'Tens and ones' },
  shapes: { bn: 'আকৃতি খুঁজি', en: 'Find the shapes' },
  pattern: { bn: 'খালি ঘর পূরণ করি', en: 'Fill the gaps' },
  money: { bn: 'টাকা দিয়ে কিনি', en: 'Pay with taka' },
  clock: { bn: 'ঘড়ি দেখি', en: 'Tell the time' },
  measure: { bn: 'মেপে দেখি', en: 'Measure' },
  groups: { bn: 'সমান ভাগে সাজাই', en: 'Equal groups' },
  pairs: { bn: 'জোড়ায় জোড়ায়', en: 'Make pairs' },
  ordinal: { bn: 'কে কোথায়?', en: 'Who is where?' },
  tally: { bn: 'গুনে সাজাই', en: 'Sort and tally' },
}

export const isMathStep = (s: Step): s is MathStep => s.kind in mathStepLabels

/** Taka coins and notes the money step can show. */
export const takaValues = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]

const same = (a: PatItem, b: PatItem) => JSON.stringify(a) === JSON.stringify(b)
const whole = (n: number) => Number.isInteger(n) && n >= 0

/** Problems in a math step's data; an empty list means it is fine. */
export function checkMathStep(s: MathStep): string[] {
  const bad: string[] = []
  const need = (ok: boolean, what: string) => {
    if (!ok) bad.push(`${s.kind}: ${what}`)
  }
  const rounds = 'rounds' in s ? (s.rounds as unknown[]) : []
  if ('rounds' in s) need(rounds.length >= 1 && rounds.length <= 8, 'has 1 to 8 rounds')
  switch (s.kind) {
    case 'count':
      for (const r of s.rounds) need(whole(r.n) && r.n >= 1 && r.n <= 20, `count ${r.n} is 1 to 20`)
      break
    case 'compare':
      for (const r of s.rounds) {
        need(r.items.length >= 2 && r.items.length <= 4, '2 to 4 pictures')
        need(r.answer >= 0 && r.answer < r.items.length, `answer ${r.answer} is a picture`)
        for (const it of r.items) need(!it.n || (it.n >= 1 && it.n <= 12), `${it.n} things fit a card`)
      }
      break
    case 'sign':
      for (const r of s.rounds) {
        need(whole(r.a) && whole(r.b) && r.a <= 999 && r.b <= 999, `${r.a}, ${r.b} are 0 to 999`)
        if (r.emoji && !r.blocks) need(r.a <= 12 && r.b <= 12, `objects only up to 12 (${r.a}, ${r.b})`)
      }
      break
    case 'numberLine':
      for (const r of s.rounds) {
        const end = r.start + r.move
        need(r.max > r.min && r.max - r.min <= 10, `line ${r.min}-${r.max} has at most 11 numbers`)
        need(r.move !== 0 && r.start >= r.min && r.start <= r.max && end >= r.min && end <= r.max, `hop ${r.start}${r.move > 0 ? '+' : ''}${r.move} stays on the line`)
      }
      break
    case 'addTake':
      for (const r of s.rounds) {
        need(whole(r.a) && whole(r.b) && r.b >= 1, `${r.a} ${r.op} ${r.b} uses whole numbers`)
        need(r.op === '+' ? r.a + r.b <= 999 : r.b <= r.a, `${r.a} ${r.op} ${r.b} is in range`)
      }
      break
    case 'bond':
      for (const r of s.rounds) need(r.parts[0] + r.parts[1] === r.whole && r.parts.every(whole), `${r.parts.join('+')} makes ${r.whole}`)
      break
    case 'placeValue':
      for (const r of s.rounds) need(whole(r.n) && r.n >= 1 && r.n <= (r.mode === 'bundle' ? 99 : 999), `${r.n} fits ${r.mode}`)
      break
    case 'shapes':
      for (const r of s.rounds) {
        const kinds = r.items.map((i) => (typeof i === 'string' ? i : i.shape))
        need(kinds.includes(r.target), `has a ${r.target} shape`)
        need(
          kinds.some((k) => k !== r.target),
          'has other shapes too',
        )
        need(r.items.length <= 12, 'at most 12 things')
      }
      break
    case 'pattern':
      for (const r of s.rounds) {
        need(r.hide.length >= 1 && r.hide.every((i) => i >= 0 && i < r.items.length), 'hides places in the row')
        need(new Set(r.hide).size === r.hide.length, 'hides each place once')
        for (const i of r.hide)
          need(
            r.choices.some((c) => same(c, r.items[i])),
            `choices include ${JSON.stringify(r.items[i])}`,
          )
        need(r.choices.length >= 2 && r.choices.length <= 6, '2 to 6 choices')
        need(r.items.length <= 12, 'at most 12 places')
      }
      break
    case 'money':
      for (const r of s.rounds) {
        need(r.use.length >= 1 && r.use.every((v) => takaValues.includes(v)), `${r.use.join(',')} are taka coins and notes`)
        // Can the target be paid exactly with these (any number of each)?
        const can = Array.from({ length: r.target + 1 }, (_, i) => i === 0)
        for (let t = 1; t <= r.target; t++) can[t] = r.use.some((v) => v <= t && can[t - v])
        need(r.target >= 1 && r.target <= 1000 && can[r.target], `${r.target} taka can be paid`)
      }
      break
    case 'clock':
      for (const r of s.rounds) {
        need(r.h >= 1 && r.h <= 12 && Number.isInteger(r.h), `hour ${r.h} is 1 to 12`)
        need(r.mode === 'read' || !r.m, 'setting the clock is on the hour')
      }
      break
    case 'measure':
      for (const r of s.rounds) {
        if (r.type === 'length') need(r.units >= 1 && r.units <= 10, `length ${r.units} is 1 to 10 units`)
        if (r.type === 'pour') need(r.cups >= 2 && r.cups <= 10, `jug of ${r.cups} cups is 2 to 10`)
        if (r.type === 'weigh') need(r.left !== r.right, 'weighs two different things')
      }
      break
    case 'groups':
      for (const r of s.rounds) need(r.groups >= 2 && r.groups <= 6 && r.each >= 1 && r.each <= 10, `${r.groups} plates of ${r.each}`)
      break
    case 'pairs':
      for (const r of s.rounds) need(r.n >= 2 && r.n <= 20, `${r.n} things to pair`)
      break
    case 'ordinal':
      need(s.line.length >= 3 && s.line.length <= 10 && new Set(s.line).size === s.line.length, 'line of 3 to 10 different things')
      for (const r of s.rounds) need(r.pos >= 1 && r.pos <= s.line.length, `position ${r.pos} is in the line`)
      break
    case 'tally': {
      const kinds = new Set(s.items)
      need(s.items.length >= 4 && s.items.length <= 20, '4 to 20 things')
      need(kinds.size >= 2 && kinds.size <= 4, '2 to 4 kinds')
      const counts = [...kinds].map((k) => s.items.filter((i) => i === k).length)
      const top = s.ask === 'fewest' ? Math.min(...counts) : Math.max(...counts)
      need(counts.filter((c) => c === top).length === 1, 'one kind is clearly the answer')
      break
    }
  }
  return bad
}
