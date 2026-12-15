/**
 * Question makers for the math books (both are in Bangla, with Bangla digits like the book).
 * Each takes the lesson prefix ("c1-math:4") and fixed numbers, so the same call always makes
 * the same question with the same id.
 */
import { toBnDigits as B } from '../numbers'
import { Q, say } from './build'
import type { QuizItem } from './types'

/** Number words 0 to 100, spelled as in the NCTB Class 2 math book. */
export const bnNumberWords = [
  'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ',
  'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ',
  'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'ঊনত্রিশ', 'ত্রিশ',
  'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'ঊনচল্লিশ', 'চল্লিশ',
  'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ', 'পঞ্চাশ',
  'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট', 'ষাট',
  'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর', 'সত্তর',
  'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি', 'আশি',
  'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উননব্বই', 'নব্বই',
  'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই', 'একশত',
]
export const W = (n: number) => bnNumberWords[n]
export { B }

/** Three other numbers near n (within lo..hi), always the same for the same n. */
export function near(n: number, lo = 0, hi = 100, steps = [1, -1, 2, -2, 10, -10, 3]): number[] {
  const out: number[] = []
  for (const s of steps) {
    const x = n + s
    if (x >= lo && x <= hi && x !== n && !out.includes(x)) out.push(x)
    if (out.length === 3) break
  }
  return out
}

const nums = (right: number, wrong: number[]) => [right, ...wrong].map(B)
/** Objects in groups of five, so bigger numbers stay easy to count. */
export const group = (e: string, n: number) =>
  Array.from({ length: Math.ceil(n / 5) }, (_, i) => e.repeat(Math.min(5, n - i * 5))).join(' ')

// ---- counting and numbers ----
export const count = (p: string, e: string, n: number) =>
  Q(p, `count-${n}-${e.codePointAt(0)}`, { bn: 'কয়টি আছে? গুনে দেখো', en: 'How many are there? Count them' }, nums(n, near(n, 1, 100, [1, -1, 2, -2])), {
    show: { text: group(e, n) },
  })

export const wordOf = (p: string, n: number) =>
  Q(p, `word-${n}`, { bn: 'সংখ্যাটি কথায় কী?', en: 'How is this number written in words?' }, [W(n), ...near(n, 0, 100).map(W)], { show: { text: B(n) } })

export const digitOf = (p: string, n: number) =>
  Q(p, `digit-${n}`, { bn: 'কথায় লেখা সংখ্যাটি অঙ্কে কত?', en: 'Which number is written here in words?' }, nums(n, near(n, 0, 100, [10, 1, -1, -10, 2])), {
    show: { text: W(n) },
    say: say(`${W(n)}। অঙ্কে কোনটি?`),
  })

export const after = (p: string, n: number) =>
  Q(p, `after-${n}`, { bn: 'ঠিক পরের সংখ্যা কোনটি?', en: 'Which number comes just after?' }, nums(n + 1, [n - 1, n + 2, n + 10].filter((x) => x >= 0)), {
    show: { text: `${B(n)}, ☐` },
  })

export const before = (p: string, n: number) =>
  Q(p, `before-${n}`, { bn: 'ঠিক আগের সংখ্যা কোনটি?', en: 'Which number comes just before?' }, nums(n - 1, [n + 1, n - 2, n + 10]), { show: { text: `☐, ${B(n)}` } })

export const between = (p: string, n: number) =>
  Q(p, `between-${n}`, { bn: 'মাঝের সংখ্যাটি কত?', en: 'Which number goes in the middle?' }, nums(n, [n + 1, n - 1, n + 2].filter((x) => x >= 0)), {
    show: { text: `${B(n - 1)}, ☐, ${B(n + 1)}` },
  })

export const biggest = (p: string, list: number[]) => {
  const top = Math.max(...list)
  return Q(p, `big-${list.join('-')}`, { bn: 'সবচেয়ে বড় সংখ্যা কোনটি?', en: 'Which is the biggest number?' }, nums(top, list.filter((x) => x !== top)))
}

export const smallest = (p: string, list: number[]) => {
  const low = Math.min(...list)
  return Q(p, `small-${list.join('-')}`, { bn: 'সবচেয়ে ছোট সংখ্যা কোনটি?', en: 'Which is the smallest number?' }, nums(low, list.filter((x) => x !== low)))
}

export const sign = (p: string, a: number, b: number) =>
  Q(p, `sign-${a}-${b}`, { bn: 'খালি ঘরে কোন চিহ্ন বসবে?', en: 'Which sign goes in the box?' }, a > b ? ['>', '<', '='] : a < b ? ['<', '>', '='] : ['=', '<', '>'], {
    show: { text: `${B(a)} ☐ ${B(b)}` },
  })

export const more = (p: string, e1: string, n1: number, e2: string, n2: number) =>
  Q(p, `more-${n1}-${n2}-${e1.codePointAt(0)}`, { bn: 'কোন দলে বেশি আছে?', en: 'Which group has more?' }, n1 > n2 ? [group(e1, n1), group(e2, n2)] : [group(e2, n2), group(e1, n1)])

export const fewer = (p: string, e1: string, n1: number, e2: string, n2: number) =>
  Q(p, `fewer-${n1}-${n2}-${e1.codePointAt(0)}`, { bn: 'কোন দলে কম আছে?', en: 'Which group has fewer?' }, n1 < n2 ? [group(e1, n1), group(e2, n2)] : [group(e2, n2), group(e1, n1)])

/** Which picture is bigger / taller / heavier...: right answer first. */
export const compareThings = (p: string, key: string, prompt: { bn: string; en: string }, right: string, wrong: string[]) =>
  Q(p, `cmp-${key}`, prompt, [{ pic: { emoji: right } }, ...wrong.map((e) => ({ pic: { emoji: e } }))])

export const seq = (p: string, list: number[], gap: number) => {
  const answer = list[gap]
  const step = list[1] - list[0]
  return Q(
    p,
    `seq-${list.join('-')}-${gap}`,
    { bn: 'খালি ঘরে কোন সংখ্যা বসবে?', en: 'Which number goes in the box?' },
    nums(answer, [answer + 1, answer - 1, answer + step + 1].filter((x) => x >= 0 && x !== answer)),
    { show: { text: list.map((x, i) => (i === gap ? '☐' : B(x))).join(', ') } },
  )
}

// ---- adding and taking away ----
export const add = (p: string, a: number, b: number, e?: string) =>
  Q(p, `add-${a}-${b}${e ? '-pic' : ''}`, { bn: 'যোগফল কত?', en: 'What is the sum?' }, nums(a + b, near(a + b, 0, 2000, [1, -1, 2, 10, -2])), {
    show: { text: e ? `${group(e, a)}  +  ${group(e, b)}` : `${B(a)} + ${B(b)} = ?` },
  })

export const sub = (p: string, a: number, b: number, e?: string) =>
  Q(p, `sub-${a}-${b}${e ? '-pic' : ''}`, { bn: 'বিয়োগফল কত?', en: 'What is left?' }, nums(a - b, near(a - b, 0, 2000, [1, -1, 2, 10, -2])), {
    show: { text: e ? `${group(e, a)}  থেকে ${B(b)}টি নিলে` : `${B(a)} − ${B(b)} = ?` },
  })

export const missingAdd = (p: string, a: number, b: number) =>
  Q(p, `madd-${a}-${b}`, { bn: 'খালি ঘরে কত বসবে?', en: 'What goes in the box?' }, nums(b, near(b, 0, 100, [1, -1, 2, -2])), {
    show: { text: `${B(a)} + ☐ = ${B(a + b)}` },
  })

/** A story sum: the text is read aloud and shown. */
export const story = (p: string, key: string, text: string, answer: number, unit = '') => {
  const fmt = (x: number) => `${B(x)}${unit}`
  return Q(p, `story-${key}`, { bn: 'উত্তর কত?', en: 'What is the answer?' }, [fmt(answer), ...near(answer, 0, 1000, [1, -1, 2, 10]).map(fmt)], {
    show: { text },
    say: say(text),
  })
}

// ---- place value ----
export const tens = (p: string, n: number) =>
  Q(p, `tens-${n}`, { bn: 'এই সংখ্যায় কয়টি দশক?', en: 'How many tens are in this number?' }, nums(Math.floor(n / 10), [n % 10, Math.floor(n / 10) + 1, n].filter((x) => x !== Math.floor(n / 10))), {
    show: { text: B(n) },
  })

export const ones = (p: string, n: number) =>
  Q(p, `ones-${n}`, { bn: 'এই সংখ্যায় কয়টি একক?', en: 'How many ones are in this number?' }, nums(n % 10, [Math.floor(n / 10), (n % 10) + 1, n].filter((x) => x !== n % 10)), {
    show: { text: B(n) },
  })

export const compose = (p: string, t: number, o: number) =>
  Q(p, `compose-${t}-${o}`, { bn: 'সংখ্যাটি কত?', en: 'Which number is it?' }, nums(t * 10 + o, [o * 10 + t, t + o, t * 10 + o + 10].filter((x) => x !== t * 10 + o)), {
    show: { text: `${B(t)} দশক ${B(o)} একক` },
    say: say(`${W(t)} দশক ${W(o)} একক। সংখ্যাটি কত?`),
  })

export const evenOdd = (p: string, even: boolean, right: number, wrong: number[]) =>
  Q(p, `${even ? 'even' : 'odd'}-${right}`, even ? { bn: 'কোনটি জোড় সংখ্যা?', en: 'Which number is even?' } : { bn: 'কোনটি বিজোড় সংখ্যা?', en: 'Which number is odd?' }, nums(right, wrong))

const ordinals = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম']
const ordinalsEn = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']
export const ordinal = (p: string, line: string[], k: number) =>
  Q(p, `ord-${k}-${line.length}-${line[0].codePointAt(0)}`, { bn: `বাম দিক থেকে ${ordinals[k]} কে?`, en: `Which one is ${ordinalsEn[k]} from the left?` }, [line[k], ...line.filter((_, i) => i !== k)].map((e) => ({ pic: { emoji: e } })), {
    show: { text: line.join(' ') },
  })

export const ordinalWord = (p: string, n: number) =>
  Q(p, `ordw-${n}`, { bn: 'ক্রমবাচক সংখ্যাটি কী?', en: 'Which ordinal number is it?' }, [ordinals[n - 1], ...near(n, 1, 10, [1, -1, 2, 3]).map((x) => ordinals[x - 1])], { show: { text: `${B(n)}` } })

// ---- multiplying ----
export const timesGroups = (p: string, each: number, groups: number, e: string) =>
  Q(p, `tg-${each}-${groups}`, { bn: 'মোট কয়টি? (গুণ করে বের করো)', en: 'How many in all? (multiply)' }, nums(each * groups, near(each * groups, 0, 100, [each, -each, 1, -1])), {
    show: { text: Array.from({ length: groups }, () => e.repeat(each)).join('  ') },
  })

export const times = (p: string, a: number, b: number) =>
  Q(p, `mul-${a}-${b}`, { bn: 'গুণফল কত?', en: 'What is the product?' }, nums(a * b, near(a * b, 0, 100, [a, -a, b, 1, -1])), { show: { text: `${B(a)} × ${B(b)} = ?` } })

export const repeatedAdd = (p: string, a: number, b: number) =>
  Q(p, `radd-${a}-${b}`, { bn: 'এই যোগটি গুণ দিয়ে লিখলে কোনটি?', en: 'Which multiplication is the same as this sum?' }, [`${B(a)} × ${B(b)}`, `${B(a)} + ${B(b)}`, `${B(a + 1)} × ${B(b)}`, `${B(a)} × ${B(b + 1)}`], {
    show: { text: Array.from({ length: b }, () => B(a)).join(' + ') },
  })

// ---- shapes and patterns ----
const shapes = { tri: ['▲', 'ত্রিভুজ', 'triangle'], sq: ['■', 'চতুর্ভুজ (বর্গ)', 'square'], circle: ['●', 'বৃত্ত', 'circle'], rect: ['▬', 'আয়ত', 'rectangle'] } as const
export type ShapeId = keyof typeof shapes
export const whichShape = (p: string, s: ShapeId) => {
  const [glyph, bn, en] = shapes[s]
  const others = (Object.keys(shapes) as ShapeId[]).filter((x) => x !== s).map((x) => shapes[x][0])
  return Q(p, `shape-${s}`, { bn: `কোনটি ${bn}?`, en: `Which one is a ${en}?` }, [glyph, ...others])
}
export const nameShape = (p: string, s: ShapeId, thing?: string) => {
  const [glyph, bn] = shapes[s]
  const others = (Object.keys(shapes) as ShapeId[]).filter((x) => x !== s).map((x) => shapes[x][1])
  return Q(p, `shapename-${s}${thing ? '-' + thing.codePointAt(0) : ''}`, { bn: 'এটি কোন আকৃতি?', en: 'What shape is this?' }, [bn, ...others], { show: thing ? { pic: { emoji: thing } } : { text: glyph } })
}
export const sides = (p: string, s: 'tri' | 'sq' | 'rect', n: number) =>
  Q(p, `sides-${s}`, { bn: 'এর কয়টি বাহু?', en: 'How many sides does it have?' }, nums(n, [n + 1, n - 1, 0]), { show: { text: shapes[s][0] } })

/** What comes next in a picture or number pattern. */
export const pattern = (p: string, key: string, shown: string[], right: string, wrong: string[]) =>
  Q(p, `pat-${key}`, { bn: 'এরপর কোনটি আসবে?', en: 'What comes next?' }, [right, ...wrong], { show: { text: `${shown.join(' ')} ☐` } })

// ---- money, measuring, time, data ----
export const money = (p: string, parts: number[]) => {
  const total = parts.reduce((a, b) => a + b, 0)
  return Q(p, `taka-${parts.join('-')}`, { bn: 'মোট কত টাকা?', en: 'How many taka in all?' }, [total, ...near(total, 1, 1000, [1, -1, 5, 10, -5])].map((x) => `${B(x)} টাকা`), {
    show: { text: parts.map((x) => `${B(x)} টাকা`).join(' + ') },
  })
}

const clockFace = (h: number, half: boolean) => String.fromCodePoint((half ? 0x1f55c : 0x1f550) + ((h + 11) % 12))
const timeName = (h: number, half: boolean) => (half ? (h === 1 ? 'দেড়টা' : h === 2 ? 'আড়াইটা' : `সাড়ে ${B(h)}টা`) : `${B(h)}টা`)
export const clock = (p: string, h: number, half = false) =>
  Q(p, `clock-${h}${half ? 'h' : ''}`, { bn: 'ঘড়িতে কয়টা বাজে?', en: 'What time is it?' }, [timeName(h, half), timeName((h % 12) + 1, half), timeName(h, !half), timeName(h === 1 ? 12 : h - 1, half)], {
    show: { pic: { emoji: clockFace(h, half) } },
  })

/** A plain question with text answers (right first); `show` is optional. */
export const fact = (p: string, key: string, prompt: { bn: string; en: string }, right: string, wrong: string[], show?: string) =>
  Q(p, `f-${key}`, prompt, [right, ...wrong], show ? { show: { text: show } } : {})

export const tally = (p: string, items: string[], ask: string) => {
  const n = items.filter((x) => x === ask).length
  return Q(p, `tally-${items.join('').length}-${ask.codePointAt(0)}-${n}`, { bn: 'ছবির এটি কয়টি আছে?', en: 'How many of this are there?' }, nums(n, near(n, 0, 30, [1, -1, 2, -2])), {
    show: { text: `${items.join(' ')}   ➜ ${ask}` },
  })
}

export const mostOf = (p: string, items: string[]) => {
  const counts = new Map<string, number>()
  items.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1))
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  return Q(p, `most-${items.join('').length}-${sorted[0][0].codePointAt(0)}`, { bn: 'কোনটি সবচেয়ে বেশি আছে?', en: 'Which is there most of?' }, sorted.map(([e]) => ({ pic: { emoji: e } })), {
    show: { text: items.join(' ') },
  })
}

export type { QuizItem }
