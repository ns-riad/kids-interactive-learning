/**
 * Class 1 Math (প্রাথমিক গণিত, প্রথম শ্রেণি): a quiz for every chapter, following the book's
 * topics and number ranges. Numbers use Bangla digits, as in the book.
 */
import { Q } from '../build'
import {
  add,
  after,
  B,
  before,
  between,
  biggest,
  compareThings,
  compose,
  count,
  digitOf,
  fact,
  fewer,
  missingAdd,
  money,
  more,
  nameShape,
  ones,
  pattern,
  seq,
  sides,
  sign,
  smallest,
  story,
  sub,
  tens,
  whichShape,
  wordOf,
} from '../mathGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent, Pic, Step } from '../types'

const P = (no: number) => `c1-math:${no}`
const crop = (x: number, y: number, w: number, h: number): Pic => ({ crop: { page: 5, x, y, w, h } })

/** Pictures on page 5 of the book, for counting. */
const page5: [string, Pic, number][] = [
  ['flag', crop(10.4, 21.4, 39.4, 20.5), 1],
  ['jackfruit', crop(50, 21.4, 39.4, 20.5), 2],
  ['magpie', crop(10.4, 42.4, 39.4, 22.6), 3],
  ['lily', crop(50, 42.4, 39.4, 22.6), 4],
  ['tiger', crop(13, 67, 70, 21.5), 5],
]

const compareLesson: LessonContent = {
  steps: [],
  quiz: [
    more(P(1), '🍚', 6, '🍚', 3),
    fewer(P(1), '🥭', 2, '🥭', 5),
    more(P(1), '🐟', 4, '🐟', 7),
    fewer(P(1), '🌸', 8, '🌸', 3),
    compareThings(P(1), 'tall', { bn: 'কোনটি বেশি লম্বা?', en: 'Which one is taller?' }, '🦒', ['🐈']),
    compareThings(P(1), 'big', { bn: 'কোনটি বড়?', en: 'Which one is bigger?' }, '🐘', ['🐁']),
    compareThings(P(1), 'small', { bn: 'কোনটি ছোট?', en: 'Which one is smaller?' }, '🐜', ['🐄']),
    compareThings(P(1), 'heavy', { bn: 'কোনটি বেশি ভারী?', en: 'Which one is heavier?' }, '🍉', ['🍒']),
    compareThings(P(1), 'long', { bn: 'কোনটি বেশি লম্বা (দীর্ঘ)?', en: 'Which one is longer?' }, '🚆', ['🚗']),
    compareThings(P(1), 'short', { bn: 'কোনটি খাটো?', en: 'Which one is shorter?' }, '🐕', ['🦒']),
  ],
  teacherNotes: {
    bn: 'বাড়ির জিনিস দিয়ে কম-বেশি, বড়-ছোট, লম্বা-খাটো তুলনা করান। দুই গ্লাসে পানি ঢেলে দেখান কোনটিতে কম।',
    en: 'Compare things at home: more and less, big and small, tall and short. Pour water into two glasses and ask which has less.',
  },
}

const countingLesson: LessonContent = {
  steps: [],
  quiz: [
    ...page5.map(([key, pic, n]) =>
      Q(P(2), `book-${key}`, { bn: 'ছবিতে কয়টি আছে?', en: 'How many are in the picture?' }, [B(n), ...[n + 1, n + 2, n - 1].filter((x) => x > 0).map(B)], { show: { pic } }),
    ),
    count(P(2), '🍎', 3),
    count(P(2), '🐟', 6),
    count(P(2), '⭐', 7),
    count(P(2), '🦆', 8),
    count(P(2), '🎈', 9),
    count(P(2), '🌸', 10),
  ],
}

const numbers1to10: LessonContent = {
  steps: [{ kind: 'read', title: { bn: 'সংখ্যা ১ থেকে ১০', en: 'Numbers 1 to 10' }, lines: ['১ এক', '২ দুই', '৩ তিন', '৪ চার', '৫ পাঁচ', '৬ ছয়', '৭ সাত', '৮ আট', '৯ নয়', '১০ দশ'] }],
  quiz: [
    ...[2, 5, 7, 9].map((n) => wordOf(P(3), n)),
    ...[3, 6, 8, 10].map((n) => digitOf(P(3), n)),
    after(P(3), 4),
    after(P(3), 8),
    before(P(3), 6),
    between(P(3), 5),
    biggest(P(3), [3, 8, 5, 1]),
    smallest(P(3), [7, 2, 9, 4]),
    count(P(3), '🐞', 5),
    count(P(3), '🚗', 4),
  ],
}

const idea = (no: number, op: 'add' | 'sub'): LessonContent =>
  op === 'add'
    ? {
        steps: [],
        quiz: [
          add(P(no), 2, 1, '🍎'),
          add(P(no), 3, 2, '🐟'),
          add(P(no), 4, 1, '⭐'),
          add(P(no), 2, 4, '🌸'),
          add(P(no), 5, 3, '🦆'),
          add(P(no), 1, 1),
          add(P(no), 3, 3),
          add(P(no), 4, 5),
          add(P(no), 6, 2),
          add(P(no), 7, 3),
          missingAdd(P(no), 3, 4),
          story(P(no), 'mango', 'মিনার ৩টি আম আছে। মা আরও ২টি আম দিলেন। এখন মিনার কয়টি আম?', 5, 'টি'),
          story(P(no), 'birds', 'গাছে ৪টি পাখি বসে আছে। আরও ৪টি পাখি উড়ে এল। এখন কয়টি পাখি?', 8, 'টি'),
        ],
      }
    : {
        steps: [],
        quiz: [
          sub(P(no), 5, 2, '🍎'),
          sub(P(no), 4, 1, '🎈'),
          sub(P(no), 6, 3, '🐟'),
          sub(P(no), 7, 2, '⭐'),
          sub(P(no), 3, 3),
          sub(P(no), 8, 5),
          sub(P(no), 9, 4),
          sub(P(no), 10, 6),
          sub(P(no), 6, 1),
          story(P(no), 'balloons', 'রাজুর ৬টি বেলুন ছিল। ২টি বেলুন ফেটে গেল। এখন কয়টি বেলুন আছে?', 4, 'টি'),
          story(P(no), 'bananas', 'থালায় ৯টি কলা ছিল। সবাই মিলে ৪টি কলা খেল। কয়টি কলা রইল?', 5, 'টি'),
        ],
      }

const numbers11to20: LessonContent = {
  steps: [
    {
      kind: 'read',
      title: { bn: 'সংখ্যা ১১ থেকে ২০', en: 'Numbers 11 to 20' },
      lines: ['১১ এগারো', '১২ বারো', '১৩ তেরো', '১৪ চৌদ্দ', '১৫ পনেরো', '১৬ ষোলো', '১৭ সতেরো', '১৮ আঠারো', '১৯ উনিশ', '২০ বিশ'],
    },
  ],
  quiz: [
    count(P(6), '🍎', 12),
    count(P(6), '⭐', 15),
    count(P(6), '🐟', 18),
    ...[11, 14, 16, 19].map((n) => wordOf(P(6), n)),
    ...[13, 17, 20].map((n) => digitOf(P(6), n)),
    after(P(6), 15),
    before(P(6), 12),
    between(P(6), 18),
    biggest(P(6), [14, 19, 11, 16]),
    sign(P(6), 13, 17),
    fact(P(6), 'ten-and-4', { bn: '১০ আর ৪ মিলে কত?', en: 'What do 10 and 4 make?' }, '১৪', ['১৩', '৪১', '১৫']),
  ],
}

const add11to20: LessonContent = {
  steps: [],
  quiz: [
    add(P(7), 10, 3),
    add(P(7), 11, 4),
    add(P(7), 12, 5),
    add(P(7), 8, 5),
    add(P(7), 9, 6),
    add(P(7), 7, 7),
    add(P(7), 13, 6),
    add(P(7), 14, 4),
    add(P(7), 9, 9),
    missingAdd(P(7), 8, 7),
    story(P(7), 'books', 'তুলির ৯টি বই আছে। সে আরও ৫টি বই কিনল। তার মোট কয়টি বই?', 14, 'টি'),
    story(P(7), 'eggs', 'ঝুড়িতে ১২টি ডিম ছিল। মুরগি আরও ৬টি ডিম পাড়ল। এখন কয়টি ডিম?', 18, 'টি'),
  ],
}

const sub11to20: LessonContent = {
  steps: [],
  quiz: [
    sub(P(8), 15, 3),
    sub(P(8), 18, 6),
    sub(P(8), 14, 4),
    sub(P(8), 20, 10),
    sub(P(8), 13, 5),
    sub(P(8), 16, 8),
    sub(P(8), 19, 7),
    sub(P(8), 12, 9),
    story(P(8), 'pencils', 'রাফির ১৬টি পেনসিল ছিল। সে বন্ধুকে ৫টি দিল। তার কাছে কয়টি রইল?', 11, 'টি'),
    story(P(8), 'fish', 'পুকুরে ১৮টি মাছ ছিল। জেলে ৯টি মাছ ধরল। পুকুরে কয়টি মাছ রইল?', 9, 'টি'),
  ],
}

const numbers21to40: LessonContent = {
  steps: [],
  quiz: [
    ...[21, 25, 29, 34, 38].map((n) => wordOf(P(9), n)),
    ...[23, 30, 36, 40].map((n) => digitOf(P(9), n)),
    after(P(9), 29),
    before(P(9), 31),
    between(P(9), 35),
    seq(P(9), [22, 23, 24, 25, 26], 3),
    biggest(P(9), [27, 32, 39, 24]),
    sign(P(9), 34, 28),
  ],
}

const placeValue: LessonContent = {
  steps: [],
  quiz: [tens(P(10), 34), ones(P(10), 34), tens(P(10), 27), ones(P(10), 19), tens(P(10), 40), compose(P(10), 2, 5), compose(P(10), 3, 8), compose(P(10), 1, 6), compose(P(10), 4, 0)],
}

const shapesLesson: LessonContent = {
  steps: [],
  quiz: [
    whichShape(P(12), 'tri'),
    whichShape(P(12), 'circle'),
    whichShape(P(12), 'sq'),
    whichShape(P(12), 'rect'),
    nameShape(P(12), 'circle', '🍽️'),
    nameShape(P(12), 'rect', '🚪'),
    nameShape(P(12), 'circle', '🕒'),
    nameShape(P(12), 'tri', '🍕'),
    nameShape(P(12), 'rect', '📗'),
    sides(P(12), 'tri', 3),
    sides(P(12), 'sq', 4),
  ],
  teacherNotes: {
    bn: 'ঘরের জিনিস দেখিয়ে জিজ্ঞেস করুন: জানালা কোন আকৃতির? থালা? বই? ঝুলানোর হ্যাঙ্গার?',
    en: 'Point at things at home: what shape is the window? The plate? A book? A clothes hanger?',
  },
}

const patternsLesson: LessonContent = {
  steps: [],
  quiz: [
    pattern(P(13), 'rb', ['🔴', '🔵', '🔴', '🔵', '🔴'], '🔵', ['🔴', '🟢']),
    pattern(P(13), 'aab', ['🍎', '🍎', '🍌', '🍎', '🍎'], '🍌', ['🍎', '🍇']),
    pattern(P(13), 'shape', ['▲', '●', '▲', '●'], '▲', ['●', '■']),
    pattern(P(13), 'abc', ['🐟', '🐦', '🐈', '🐟', '🐦'], '🐈', ['🐟', '🐦']),
    pattern(P(13), 'n2', ['২', '৪', '৬', '৮'], '১০', ['৯', '১২']),
    pattern(P(13), 'n5', ['৫', '১০', '১৫'], '২০', ['১৬', '২৫']),
    pattern(P(13), 'n1', ['১', '২', '৩', '৪'], '৫', ['৬', '৪']),
    pattern(P(13), 'grow', ['⭐', '⭐⭐', '⭐⭐⭐'], '⭐⭐⭐⭐', ['⭐⭐', '⭐']),
  ],
}

const numbers41to100: LessonContent = {
  steps: [],
  quiz: [
    ...[45, 58, 63, 77, 89, 100].map((n) => wordOf(P(14), n)),
    ...[52, 70, 94].map((n) => digitOf(P(14), n)),
    seq(P(14), [10, 20, 30, 40, 50], 3),
    seq(P(14), [60, 70, 80, 90, 100], 2),
    after(P(14), 59),
    before(P(14), 70),
    biggest(P(14), [67, 76, 59, 71]),
    sign(P(14), 85, 58),
    tens(P(14), 72),
  ],
}

const add2: LessonContent = {
  steps: [],
  quiz: [
    add(P(15), 23, 14),
    add(P(15), 31, 25),
    add(P(15), 40, 30),
    add(P(15), 52, 6),
    add(P(15), 44, 33),
    add(P(15), 61, 18),
    add(P(15), 20, 20),
    add(P(15), 72, 15),
    story(P(15), 'students', 'প্রথম শ্রেণিতে ২৪ জন ছেলে আর ২৩ জন মেয়ে পড়ে। মোট কতজন শিক্ষার্থী?', 47, ' জন'),
    story(P(15), 'trees', 'বাগানে ৩২টি আমগাছ আর ১৫টি জামগাছ আছে। মোট কয়টি গাছ?', 47, 'টি'),
  ],
}

const sub2: LessonContent = {
  steps: [],
  quiz: [
    sub(P(16), 48, 23),
    sub(P(16), 56, 14),
    sub(P(16), 79, 35),
    sub(P(16), 90, 40),
    sub(P(16), 67, 7),
    sub(P(16), 85, 52),
    sub(P(16), 38, 16),
    sub(P(16), 99, 66),
    story(P(16), 'mangoes', 'গাছে ৫৮টি আম ছিল। ২৫টি আম পাড়া হলো। গাছে কয়টি আম রইল?', 33, 'টি'),
    story(P(16), 'chairs', 'ঘরে ৪৫টি চেয়ার ছিল। ১৩টি চেয়ার অন্য ঘরে নেওয়া হলো। কয়টি চেয়ার রইল?', 32, 'টি'),
  ],
}

const moneyLesson: LessonContent = {
  steps: [{ kind: 'read', title: { bn: 'বাংলাদেশি মুদ্রা', en: 'Bangladeshi money' }, lines: ['১ টাকা, ২ টাকা আর ৫ টাকার কয়েন', '১০, ২০, ৫০ আর ১০০ টাকার নোট'] }],
  quiz: [
    money(P(17), [2, 2]),
    money(P(17), [5, 2]),
    money(P(17), [5, 5]),
    money(P(17), [10, 5]),
    money(P(17), [10, 10, 5]),
    money(P(17), [20, 10]),
    money(P(17), [50, 20]),
    fact(P(17), 'coins', { bn: 'কোনটি কয়েন (ধাতুর মুদ্রা) হয়?', en: 'Which one is a coin?' }, '৫ টাকা', ['৫০ টাকা', '১০০ টাকা', '২০ টাকা']),
    fact(P(17), 'ten-fives', { bn: '১০ টাকায় কয়টি ৫ টাকা?', en: 'How many 5 taka make 10 taka?' }, '২টি', ['৫টি', '১টি', '১০টি']),
    story(P(17), 'change', 'তুমি ১০ টাকা দিয়ে ৬ টাকার একটি কলম কিনলে। কত টাকা ফেরত পাবে?', 4, ' টাকা'),
  ],
}

/** "Do it yourself" chapters: a mixed review of what came before. */
const review = (no: number, max: number): LessonContent => ({
  steps: [],
  quiz:
    max <= 40
      ? [
          count(P(no), '🍌', 13),
          wordOf(P(no), 26),
          digitOf(P(no), 33),
          add(P(no), 8, 6),
          sub(P(no), 17, 9),
          biggest(P(no), [18, 31, 25, 13]),
          tens(P(no), 38),
          compose(P(no), 2, 9),
          between(P(no), 21),
          sign(P(no), 19, 29),
        ]
      : [
          wordOf(P(no), 66),
          digitOf(P(no), 81),
          add(P(no), 35, 42),
          sub(P(no), 76, 25),
          money(P(no), [20, 5, 2]),
          whichShape(P(no), 'tri'),
          pattern(P(no), 'n10', ['২০', '৩০', '৪০'], '৫০', ['৪১', '৬০']),
          sign(P(no), 49, 94),
          story(P(no), 'shop', 'মা ৫০ টাকার চাল আর ২০ টাকার ডাল কিনলেন। মোট কত টাকা খরচ হলো?', 70, ' টাকা'),
          smallest(P(no), [56, 65, 50, 61]),
        ],
})

const base: Record<number, LessonContent> = {
  1: compareLesson,
  2: countingLesson,
  3: numbers1to10,
  4: idea(4, 'add'),
  5: idea(5, 'sub'),
  6: numbers11to20,
  7: add11to20,
  8: sub11to20,
  9: numbers21to40,
  10: placeValue,
  11: review(11, 40),
  12: shapesLesson,
  13: patternsLesson,
  14: numbers41to100,
  15: add2,
  16: sub2,
  17: moneyLesson,
  18: review(18, 100),
}

// ---------------- Interactive steps, following the book's pages ----------------

const t = (bn: string, en: string): Bi => ({ bn, en })
const askMore = t('কোনটিতে বেশি?', 'Which has more?')
const askFewer = t('কোনটিতে কম?', 'Which has fewer?')

const steps: Record<number, Step[]> = {
  // pages 1 to 4: more and less, big and small, tall and short, light and heavy
  1: [
    {
      kind: 'compare',
      rounds: [
        { ask: askMore, items: [{ emoji: '🍚', n: 2 }, { emoji: '🍚', n: 5 }], answer: 1 },
        { ask: askFewer, items: [{ emoji: '🥛', n: 4 }, { emoji: '🥛', n: 1 }], answer: 1 },
        { ask: t('কোনটি বড়?', 'Which is bigger?'), items: [{ emoji: '⚽', size: 0.6 }, { emoji: '⚽', size: 1.6 }], answer: 1 },
        { ask: t('কোনটি ছোট?', 'Which is smaller?'), items: [{ emoji: '🌳', size: 1.5 }, { emoji: '🌳', size: 0.7 }], answer: 1 },
        { ask: t('কোনটি লম্বা?', 'Which is taller?'), items: [{ emoji: '🌴', size: 1.7 }, { emoji: '🌴', size: 0.8 }], answer: 0 },
        { ask: t('কোনটি ভারী?', 'Which is heavier?'), items: [{ emoji: '🪶' }, { emoji: '📕' }], answer: 1 },
      ],
    },
  ],
  // pages 5 to 8: count things, match groups with the same number
  2: [
    {
      kind: 'count',
      rounds: [
        { emoji: '🐅', n: 5 },
        { emoji: '🐟', n: 6 },
        { emoji: '🥭', n: 7 },
        { emoji: '🎈', n: 8 },
        { emoji: '🍍', n: 9 },
      ],
    },
    {
      kind: 'compare',
      title: t('সমান সংখ্যা খুঁজি', 'Find the same number'),
      rounds: [
        { ask: t('কোন দলে ৪টি আছে?', 'Which group has 4?'), items: [{ emoji: '🍃', n: 4 }, { emoji: '🌹', n: 3 }, { emoji: '☂️', n: 2 }], answer: 0 },
        { ask: t('কোন দলে ৫টি আছে?', 'Which group has 5?'), items: [{ emoji: '🍎', n: 6 }, { emoji: '🖊️', n: 5 }, { emoji: '🍌', n: 4 }], answer: 1 },
        { ask: t('কোন দলে ১টি আছে?', 'Which group has 1?'), items: [{ emoji: '🥭', n: 2 }, { emoji: '🌹', n: 3 }, { emoji: '⚽', n: 1 }], answer: 2 },
      ],
    },
  ],
  // pages 9 to 28: count and pick the number, compare numbers, fill the number chains
  3: [
    {
      kind: 'count',
      rounds: [
        { emoji: '🕊️', n: 3 },
        { emoji: '🥕', n: 5 },
        { emoji: '🐓', n: 2 },
        { emoji: '🧢', n: 8 },
        { emoji: '⚾', n: 10 },
      ],
    },
    {
      kind: 'sign',
      rounds: [
        { a: 5, b: 2, emoji: '🌺' },
        { a: 4, b: 6, emoji: '🥛' },
        { a: 3, b: 3, emoji: '⚽' },
        { a: 7, b: 9 },
        { a: 8, b: 6 },
      ],
    },
    {
      kind: 'numberLine',
      rounds: [
        { start: 1, move: 4, min: 0, max: 10 },
        { start: 6, move: 3, min: 0, max: 10 },
        { start: 10, move: -3, min: 0, max: 10 },
        { start: 5, move: -5, min: 0, max: 10 },
      ],
    },
  ],
  // pages 29 to 42: put two groups together, number bonds that make 10
  4: [
    {
      kind: 'addTake',
      rounds: [
        { a: 3, b: 2, op: '+', emoji: '🌼', story: t('রাতুল ৩টি ফুল আর মিতু ২টি ফুল এনেছে। মিতুর ফুলগুলোতে চাপ দিয়ে একসাথে করো। মোট কয়টি ফুল?', 'Ratul brought 3 flowers and Mitu brought 2. Tap Mitu’s flowers to put them together. How many flowers in all?') },
        { a: 3, b: 5, op: '+', emoji: '🎈', story: t('৩টি লাল বেলুন আর ৫টি নীল বেলুন। একসাথে কয়টি বেলুন?', '3 red balloons and 5 blue balloons. How many balloons together?') },
        { a: 7, b: 2, op: '+', emoji: '🧒', story: t('ছবিতে ৭ জন মেয়ে আর ২ জন ছেলে। একসাথে কতজন?', '7 girls and 2 boys. How many children together?') },
        { a: 5, b: 2, op: '+', emoji: '🐓' },
        { a: 4, b: 2, op: '+', emoji: '🎂' },
      ],
    },
    {
      kind: 'bond',
      rounds: [
        { whole: 10, parts: [8, 2], hide: 'whole' },
        { whole: 9, parts: [8, 1], hide: 'right' },
        { whole: 7, parts: [3, 4], hide: 'left' },
        { whole: 10, parts: [6, 4], hide: 'right' },
      ],
    },
    { kind: 'numberLine', title: t('লাফ দিয়ে যোগ', 'Add with hops'), rounds: [{ start: 4, move: 3, min: 0, max: 10 }, { start: 2, move: 6, min: 0, max: 10 }] },
  ],
  // pages 43 to 53: take away, how many more, taking away to zero
  5: [
    {
      kind: 'addTake',
      rounds: [
        { a: 5, b: 2, op: '-', emoji: '🐦', story: t('৫টি পাখি থেকে ২টি উড়ে গেল। উড়ে যাওয়া ২টিতে চাপ দাও। কয়টি পাখি থাকল?', '5 birds, and 2 fly away. Tap the 2 that fly. How many birds are left?') },
        { a: 6, b: 2, op: '-', emoji: '🍎', story: t('দিয়ার ৬টি আপেল ছিল। সে ২টি খেলো। কয়টি থাকল?', 'Diya had 6 apples. She ate 2. How many are left?') },
        { a: 6, b: 3, op: '-', emoji: '🌺', story: t('রাফির ৬টি ফুল, তুলির ৩টি। রাফির কয়টি বেশি? তুলির সমান ৩টি সরাও।', 'Rafi has 6 flowers, Tuli has 3. How many more does Rafi have? Take away 3, as many as Tuli has.') },
        { a: 4, b: 4, op: '-', emoji: '🍬', story: t('প্লেটে ৪টি চকলেট। রাফি ৪টিই খেল। কয়টি থাকল?', '4 sweets on a plate. Rafi eats all 4. How many are left?') },
        { a: 9, b: 4, op: '-', emoji: '🕊️' },
      ],
    },
    { kind: 'numberLine', title: t('পেছনে লাফ দিয়ে বিয়োগ', 'Take away with hops back'), rounds: [{ start: 8, move: -3, min: 0, max: 10 }, { start: 10, move: -4, min: 0, max: 10 }, { start: 7, move: -7, min: 0, max: 10 }] },
  ],
  // pages 54 to 57: a ten and some more, the numbers 1 to 20 in order
  6: [
    { kind: 'placeValue', title: t('দশের বান্ডিল', 'Bundles of ten'), rounds: [{ n: 12, mode: 'bundle' }, { n: 15, mode: 'bundle' }, { n: 17, mode: 'bundle' }, { n: 20, mode: 'bundle' }] },
    {
      kind: 'pattern',
      rounds: [
        { items: [11, 12, 13, 14, 15, 16], hide: [2, 4], choices: [13, 14, 15, 17] },
        { items: [20, 19, 18, 17, 16, 15], hide: [1, 3], choices: [17, 18, 19, 21] },
        { items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], hide: [10, 11], choices: [11, 12, 13, 21] },
      ],
    },
  ],
  // pages 58 to 65: adding to 20, making a ten first
  7: [
    {
      kind: 'addTake',
      rounds: [
        { a: 12, b: 4, op: '+', emoji: '🖍️', story: t('মিঠুর ১২টি রং পেনসিল ছিল। বাবা আরও ৪টি দিলেন। মিঠুর কয়টি হলো?', 'Mithu had 12 crayons. Father gave 4 more. How many does Mithu have now?') },
        { a: 4, b: 9, op: '+', emoji: '🥭', story: t('একসাথে কয়টি আম? ৪টি আর ৯টি।', 'How many mangoes together? 4 and 9.') },
        { a: 13, b: 5, op: '+', emoji: '🧒', story: t('জন্মদিনে ১৩ জন বন্ধু আর ৫ জন আত্মীয় এলো। মোট কতজন অতিথি?', '13 friends and 5 relatives came to the birthday. How many guests in all?') },
        { a: 10, b: 9, op: '+', emoji: '✏️' },
      ],
    },
    {
      kind: 'bond',
      title: t('দশ বানাই', 'Make ten'),
      rounds: [
        { whole: 10, parts: [9, 1], hide: 'right' },
        { whole: 10, parts: [6, 4], hide: 'left' },
        { whole: 13, parts: [10, 3], hide: 'whole' },
        { whole: 17, parts: [10, 7], hide: 'right' },
      ],
    },
  ],
  // pages 66 to 68: taking away from numbers up to 20
  8: [
    {
      kind: 'addTake',
      rounds: [
        { a: 14, b: 4, op: '-', emoji: '⚽', story: t('আলমারিতে ১৪টি বল। শিশুরা ৪টি নিয়ে খেলতে গেল। আর কয়টি আছে?', '14 balls in the cupboard. The children take 4 to play. How many are left?') },
        { a: 17, b: 10, op: '-', emoji: '🍬', story: t('প্যাকেটে ১৭টি চকলেট। ১০টি খাওয়া হলো। কয়টি রইল?', '17 sweets in a packet. 10 are eaten. How many are left?') },
        { a: 16, b: 6, op: '-', emoji: '🎈' },
        { a: 12, b: 9, op: '-', emoji: '🍩' },
      ],
    },
    { kind: 'numberLine', rounds: [{ start: 15, move: -4, min: 10, max: 20 }, { start: 18, move: -5, min: 10, max: 20 }, { start: 13, move: 6, min: 10, max: 20 }] },
  ],
  // pages 69 to 73: tens and ones up to 40
  9: [
    { kind: 'placeValue', rounds: [{ n: 21, mode: 'bundle' }, { n: 26, mode: 'bundle' }, { n: 34, mode: 'bundle' }, { n: 40, mode: 'bundle' }] },
    { kind: 'numberLine', rounds: [{ start: 27, move: 3, min: 20, max: 30 }, { start: 36, move: -4, min: 30, max: 40 }, { start: 31, move: 5, min: 30, max: 40 }] },
  ],
  // pages 74 to 78: groups of ten, the tens and ones table
  10: [
    {
      kind: 'placeValue',
      rounds: [
        { n: 24, mode: 'bundle' },
        { n: 30, mode: 'bundle' },
        { n: 21, mode: 'build' },
        { n: 36, mode: 'build' },
        { n: 38, mode: 'build' },
      ],
    },
    { kind: 'sign', title: t('দশক দেখে তুলনা', 'Compare the tens'), rounds: [{ a: 24, b: 36, blocks: true }, { a: 32, b: 23, blocks: true }, { a: 40, b: 39, blocks: true }] },
  ],
  // pages 79 to 81: number chains forwards and backwards, the number between
  11: [
    {
      kind: 'pattern',
      rounds: [
        { items: [17, 18, 19, 20, 21, 22, 23, 24], hide: [3, 6], choices: [20, 23, 25, 32] },
        { items: [38, 37, 36, 35, 34, 33, 32], hide: [1, 5], choices: [33, 37, 39, 31] },
        { items: [13, 14, 15], hide: [1], choices: [12, 14, 16] },
        { items: [32, 33, 34], hide: [1], choices: [33, 35, 43] },
      ],
    },
    { kind: 'sign', rounds: [{ a: 19, b: 29 }, { a: 35, b: 31 }, { a: 26, b: 26 }, { a: 40, b: 14 }] },
  ],
  // pages 82 to 85: round, three-cornered and four-cornered things
  12: [
    {
      kind: 'shapes',
      rounds: [
        { target: 'round', items: ['round', 'three', 'four', { emoji: '🍽️', shape: 'round' }, { emoji: '🪟', shape: 'four' }, 'round', 'three', { emoji: '⚽', shape: 'round' }, 'four'] },
        { target: 'three', items: ['four', 'three', 'round', { emoji: '🍕', shape: 'three' }, { emoji: '📗', shape: 'four' }, 'three', { emoji: '🕒', shape: 'round' }, 'four', 'three'] },
        { target: 'four', items: [{ emoji: '🚪', shape: 'four' }, 'round', 'four', 'three', { emoji: '🍪', shape: 'round' }, 'four', { emoji: '📱', shape: 'four' }, 'three', 'round'] },
      ],
    },
  ],
  // pages 86 to 91: bat and ball, shapes, flowers and numbers that repeat
  13: [
    {
      kind: 'pattern',
      rounds: [
        { items: ['🏏', '🔴', '🏏', '🔴', '🏏', '🔴', '🏏', '🔴'], hide: [6, 7], choices: ['🏏', '🔴', '⚽'] },
        { items: ['🟦', '🔺', '🟦', '🔺', '🟦', '🔺'], hide: [4, 5], choices: ['🔺', '🟦', '⚪'] },
        { items: ['🌺', '🌼', '🌺', '🌼', '🌺', '🌼', '🌺'], hide: [5, 6], choices: ['🌼', '🌺', '🌷'] },
        { items: [5, 6, 5, 6, 5, 6], hide: [4, 5], choices: [5, 6, 7] },
        { items: [1, 2, 2, 1, 2, 2, 1, 2, 2], hide: [7, 8], choices: [1, 2, 3] },
      ],
    },
  ],
  // pages 92 to 96: numbers to 100, counting in tens
  14: [
    { kind: 'placeValue', rounds: [{ n: 45, mode: 'bundle' }, { n: 63, mode: 'build' }, { n: 78, mode: 'build' }, { n: 92, mode: 'build' }] },
    {
      kind: 'pattern',
      title: t('দশ দশ করে গুনি', 'Count in tens'),
      rounds: [
        { items: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], hide: [2, 5, 8], choices: [30, 35, 60, 65, 90] },
        { items: [41, 42, 43, 44, 45, 46, 47], hide: [2, 5], choices: [43, 46, 53, 56] },
      ],
    },
  ],
  // pages 97 to 100: adding tens and ones
  15: [
    {
      kind: 'addTake',
      rounds: [
        { a: 30, b: 20, op: '+', story: t('৩০টি খাতা ছিল। আরও ২০টি খাতা কেনা হলো। একসাথে কয়টি খাতা হলো?', 'There were 30 exercise books. 20 more were bought. How many altogether?') },
        { a: 24, b: 23, op: '+' },
        { a: 32, b: 15, op: '+' },
        { a: 61, b: 18, op: '+' },
      ],
    },
  ],
  // pages 101 to 104: taking away tens and ones
  16: [
    {
      kind: 'addTake',
      rounds: [
        { a: 25, b: 12, op: '-', story: t('রাফির ২৫টি গল্পের বই, তুলির ১২টি। রাফির কয়টি বেশি? ১টি দশ আর ২টি এক সরাও।', 'Rafi has 25 story books, Tuli has 12. How many more has Rafi? Take away 1 ten and 2 ones.') },
        { a: 34, b: 14, op: '-', story: t('রবি ৩৪ টাকা নিয়ে বাজারে গেল। এখন তার কাছে ১৪ টাকা কম। কত রইল?', 'Robi took 34 taka to the market and spent 14. How much is left?') },
        { a: 48, b: 23, op: '-' },
        { a: 70, b: 30, op: '-' },
      ],
    },
  ],
  // pages 105 to 108: taka coins and notes, paying for things
  17: [
    {
      kind: 'money',
      rounds: [
        { target: 7, use: [1, 2, 5] },
        { target: 15, use: [1, 2, 5, 10] },
        { target: 30, use: [5, 10, 20] },
        { target: 60, use: [10, 20, 50] },
        { target: 75, use: [5, 10, 20, 50] },
      ],
    },
  ],
  // pages 109 to 114: number chains, taking away tens
  18: [
    {
      kind: 'pattern',
      rounds: [
        { items: [65, 66, 67, 68, 69, 70, 71], hide: [1, 4], choices: [66, 69, 76, 96] },
        { items: [93, 92, 91, 90, 89, 88], hide: [2, 4], choices: [89, 91, 98, 81] },
      ],
    },
    { kind: 'addTake', rounds: [{ a: 70, b: 30, op: '-' }, { a: 60, b: 40, op: '-' }, { a: 70, b: 40, op: '-', story: t('মলি ৭০ টাকা নিয়ে দোকানে গেল। ৪০ টাকার খাতা কিনল। কত টাকা রইল?', 'Moli took 70 taka to the shop and bought a 40 taka exercise book. How much is left?') }] },
  ],
}

/** Notes for the grown-up: what to say, what to point at, one thing to do away from the screen. */
const notes: Record<number, Bi> = {
  2: t('বইয়ের ছবিতে আঙুল রেখে এক এক করে গুনতে বলুন, একটি জিনিস দুবার যেন না গোনে। তারপর বাড়িতে চামচ, জুতা বা বোতাম গুনে দেখান।', 'Have the child touch each picture in the book and count it once only. Then count spoons, shoes or buttons at home together.'),
  3: t('সংখ্যা দেখিয়ে জোরে পড়ুন, আর পাশের ছবি গুনিয়ে মিলিয়ে নিন। ১০টি পাথর বা দানা দিয়ে সারি বানিয়ে আগে-পরের সংখ্যা জিজ্ঞেস করুন।', 'Point at each number, read it aloud and count the pictures beside it. Lay out 10 pebbles or beans and ask which number comes before or after.'),
  4: t('বইয়ের দুই দল ফুল দেখিয়ে বলুন: "একসাথে করলে কয়টি?" হাতে দুই দল খেলনা রেখে একসাথে করে গুনতে দিন, তারপর ৩ + ২ = ৫ এভাবে বলুন।', 'Point at the two groups of flowers and ask: "How many together?" Put two groups of toys in the child’s hands, join them and count, then say 3 + 2 = 5.'),
  5: t('উড়ে যাওয়া পাখি আর খাওয়া আপেলের ছবি দেখিয়ে বলুন: "কয়টি থাকল?" থালায় কয়েকটি বিস্কুট রেখে কয়েকটি সরিয়ে বাকি গুনতে দিন।', 'Point at the birds flying away and the eaten apples: "How many are left?" Put a few biscuits on a plate, take some away and count the rest.'),
  6: t('বইয়ের দশটি গোলের দল দেখিয়ে বলুন: "এক দশ আর আরও কয়টি?" ১০টি কাঠি রাবার দিয়ে বেঁধে বান্ডিল করুন, তারপর কয়েকটি খোলা কাঠি যোগ করে সংখ্যা বলান।', 'Point at the group of ten circles: "One ten and how many more?" Tie 10 sticks with a rubber band, add a few loose ones and ask for the number.'),
  7: t('আগে দশ বানিয়ে যোগ করার পদ্ধতি দেখান: ৯ + ৪ হলে ৪ থেকে ১ নিয়ে দশ। কাগজের ব্লক বা বোতামে দশ বানিয়ে খেলুন।', 'Show the book’s idea of making ten first: for 9 + 4, take 1 from the 4 to make ten. Play with buttons or paper blocks, making a ten each time.'),
  8: t('বইয়ের ব্লকের কলাম দেখিয়ে বলুন কোনগুলো সরিয়ে নিলাম। ২০টির কম খেলনা গুনে কিছু লুকিয়ে ফেলুন, শিশু বলবে কয়টি লুকালেন।', 'Point at the block columns and show which ones are taken away. Count fewer than 20 toys, hide some, and let the child work out how many you hid.'),
  9: t('ছকে "২ দশ ৩" কীভাবে ২৩ হয় তা দেখান। কাঠির বান্ডিল দিয়ে ২০ থেকে ৪০ পর্যন্ত সংখ্যা বানিয়ে খেলুন।', 'Show in the table how "2 tens 3" makes 23. Use bundles of sticks to make numbers from 20 to 40.'),
  10: t('দশকের ঘর আর এককের ঘর আঙুল দিয়ে দেখান। ঘরের জিনিস ১০টি করে দল বানিয়ে গুনুন, তারপর দশক ও একক লিখুন।', 'Point at the tens box and the ones box. Group things at home in tens, count them, then write the tens and ones.'),
  11: t('তীর চিহ্ন ধরে কম থেকে বেশি আর বেশি থেকে কম ক্রমে সংখ্যা জোরে বলান। মেঝেতে চক দিয়ে সংখ্যার লাইন এঁকে লাফিয়ে লাফিয়ে গুনুন।', 'Follow the arrows and say the numbers up and down. Draw a number line on the floor with chalk and hop along it counting.'),
  13: t('বইয়ের ব্যাট-বল আর ফুলের সারি দেখিয়ে জিজ্ঞেস করুন: "এরপর কী আসবে?" চামচ-কাপ বা লাল-নীল বোতাম দিয়ে নিজেরা প্যাটার্ন বানান।', 'Point at the bat-and-ball and flower rows and ask: "What comes next?" Make your own patterns with spoons and cups or red and blue buttons.'),
  14: t('রঙিন ছকে দশ দশ করে ১০, ২০, ৩০... পড়ুন, তারপর একটি সারি ধরে পড়ুন। ১০ টাকার নোট বা ১০টির বান্ডিল দিয়ে ১০০ পর্যন্ত গুনুন।', 'Read 10, 20, 30... down the coloured table, then read one column. Count up to 100 with bundles of ten.'),
  15: t('দশকের সাথে দশক আর এককের সাথে একক যোগ হয়, ছকে আঙুল দিয়ে দেখান। কাঠির বান্ডিল দিয়ে ৩০ + ২০ করে দেখান।', 'Point out in the table that tens add to tens and ones to ones. Show 30 + 20 with bundles of sticks.'),
  16: t('বইয়ের ছকে কাটা দাগ দেওয়া ব্লক দেখিয়ে বলুন: আগে একক, তারপর দশক থেকে সরাই। খেলনা দোকান সাজিয়ে কেনাকাটা করে বাকি টাকা হিসাব করুন।', 'Point at the crossed-out blocks: take away the ones first, then the tens. Play shop and work out the money left.'),
  17: t('বইয়ের কয়েন ও নোটের ছবি দেখিয়ে নাম বলান, তারপর আসল কয়েন হাতে দিন। খেলনা দোকানে দাম লিখে কয়েন দিয়ে কিনতে দিন।', 'Point at the coins and notes and name each one, then hand the child real coins. Play shop with price labels and pay with coins.'),
  18: t('এই পাঠে আগের সব কাজ আবার করা হয়। শিশু যেখানে আটকায় সেখানে বইয়ের আগের পাঠে ফিরে যান, আর কাঠি বা কয়েন দিয়ে আবার করুন।', 'This lesson goes over everything again. Where the child gets stuck, go back to the earlier lesson in the book and redo it with sticks or coins.'),
}

export const c1MathLessons: Record<number, LessonContent> = Object.fromEntries(
  Object.entries(base).map(([no, c]) => [no, { ...c, steps: [...c.steps, ...(steps[Number(no)] ?? [])], teacherNotes: c.teacherNotes ?? notes[Number(no)] }]),
)
