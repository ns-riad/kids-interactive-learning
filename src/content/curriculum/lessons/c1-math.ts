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
import type { LessonContent, Pic } from '../types'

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

export const c1MathLessons: Record<number, LessonContent> = {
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
