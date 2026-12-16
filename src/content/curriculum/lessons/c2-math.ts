/**
 * Class 2 Math (প্রাথমিক গণিত, দ্বিতীয় শ্রেণি): a quiz for every topic, with the book's own
 * number words (21 to 100), ordinal line-up and multiplication plates.
 */
import { Q } from '../build'
import {
  add,
  after,
  before,
  biggest,
  clock,
  compareThings,
  compose,
  count,
  digitOf,
  evenOdd,
  fact,
  missingAdd,
  money,
  mostOf,
  nameShape,
  ordinal,
  ordinalWord,
  ones,
  pattern,
  repeatedAdd,
  seq,
  sides,
  sign,
  smallest,
  story,
  sub,
  tally,
  tens,
  times,
  timesGroups,
  whichShape,
  W,
  wordOf,
} from '../mathGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent, Step } from '../types'

const P = (no: number) => `c2-math:${no}`
/** The animals on page 34 of the book, left to right. */
const lineUp = ['🐘', '🐎', '🐅', '🐇', '🐓']

const L: Record<number, LessonContent> = {
  1: {
    steps: [],
    quiz: [...[21, 29, 37, 42, 49, 53, 66, 75, 88, 99, 100].map((n) => wordOf(P(1), n)), ...[24, 39, 58, 81].map((n) => digitOf(P(1), n))],
    teacherNotes: {
      bn: 'বইয়ের ছক দেখে সংখ্যা জোরে পড়ান। ঊনত্রিশ, ঊনচল্লিশ, উনপঞ্চাশ: "ঊন" মানে এক কম।',
      en: 'Read the numbers in the book’s table aloud. ঊনত্রিশ, ঊনচল্লিশ, উনপঞ্চাশ: "ঊন" means one less.',
    },
  },
  2: {
    steps: [],
    quiz: [
      count(P(2), '🍎', 23),
      count(P(2), '⭐', 31),
      seq(P(2), [2, 4, 6, 8, 10], 3),
      seq(P(2), [5, 10, 15, 20, 25], 2),
      seq(P(2), [10, 20, 30, 40, 50], 4),
      seq(P(2), [45, 46, 47, 48, 49], 2),
      seq(P(2), [90, 80, 70, 60, 50], 3),
      after(P(2), 69),
      before(P(2), 80),
      fact(P(2), 'by10', { bn: '১০ করে গুনলে ৪০-এর পরে কোন সংখ্যা?', en: 'Counting in tens, what comes after 40?' }, '৫০', ['৪১', '৪৫', '৬০']),
    ],
  },
  3: {
    steps: [],
    quiz: [sign(P(3), 45, 54), sign(P(3), 78, 69), sign(P(3), 60, 60), sign(P(3), 91, 19), biggest(P(3), [34, 43, 39, 41]), smallest(P(3), [72, 27, 70, 57]), biggest(P(3), [88, 80, 89, 98]), smallest(P(3), [61, 16, 66, 60])],
  },
  4: {
    steps: [],
    quiz: [tens(P(4), 56), ones(P(4), 56), tens(P(4), 83), ones(P(4), 70), tens(P(4), 100 - 1), compose(P(4), 4, 7), compose(P(4), 9, 2), compose(P(4), 6, 0), compose(P(4), 3, 5)],
  },
  5: {
    steps: [],
    quiz: [
      sign(P(5), 47, 74),
      sign(P(5), 83, 38),
      fact(P(5), 'tens-first', { bn: 'দুটি সংখ্যা তুলনা করতে আগে কোন ঘর দেখি?', en: 'To compare two numbers, which place do we look at first?' }, 'দশকের ঘর', ['এককের ঘর', 'যেকোনো ঘর', 'শেষের ঘর']),
      biggest(P(5), [56, 65, 59, 61]),
      smallest(P(5), [44, 49, 40, 48]),
      sign(P(5), 52, 58),
      fact(P(5), 'bigger-tens', { bn: 'কোনটি বড়: ৬ দশক ২ একক, নাকি ৫ দশক ৯ একক?', en: 'Which is bigger: 6 tens 2 ones, or 5 tens 9 ones?' }, '৬ দশক ২ একক', ['৫ দশক ৯ একক', 'দুটি সমান']),
    ],
  },
  6: {
    steps: [],
    quiz: [
      evenOdd(P(6), true, 8, [5, 9, 3]),
      evenOdd(P(6), true, 14, [11, 17, 15]),
      evenOdd(P(6), false, 7, [4, 10, 2]),
      evenOdd(P(6), false, 23, [26, 30, 18]),
      evenOdd(P(6), true, 50, [49, 31, 27]),
      fact(P(6), 'even-ends', { bn: 'জোড় সংখ্যার শেষে কোন অঙ্ক থাকে?', en: 'Which digit can an even number end in?' }, '০, ২, ৪, ৬, ৮', ['১, ৩, ৫, ৭, ৯', 'শুধু ৫', 'শুধু ১']),
      seq(P(6), [1, 3, 5, 7, 9], 3),
      seq(P(6), [20, 22, 24, 26, 28], 2),
      pattern(P(6), 'odd', ['১১', '১৩', '১৫'], '১৭', ['১৬', '১৮']),
      pattern(P(6), 'by3', ['৩', '৬', '৯'], '১২', ['১০', '১১']),
    ],
  },
  7: {
    steps: [],
    quiz: [
      ordinal(P(7), lineUp, 1),
      ordinal(P(7), lineUp, 3),
      ordinal(P(7), lineUp, 0),
      Q(P(7), 'right-1', { bn: 'ডান দিক থেকে প্রথম কে?', en: 'Who is first from the right?' }, ['🐓', '🐘', '🐅', '🐇'].map((e) => ({ pic: { emoji: e } })), { show: { text: lineUp.join(' ') } }),
      Q(P(7), 'right-5', { bn: 'ডান দিক থেকে পঞ্চম কে?', en: 'Who is fifth from the right?' }, ['🐘', '🐓', '🐎', '🐅'].map((e) => ({ pic: { emoji: e } })), { show: { text: lineUp.join(' ') } }),
      Q(P(7), 'right-3', { bn: 'ডান দিক থেকে তৃতীয় কে?', en: 'Who is third from the right?' }, ['🐅', '🐇', '🐎', '🐘'].map((e) => ({ pic: { emoji: e } })), { show: { text: lineUp.join(' ') } }),
      ordinalWord(P(7), 2),
      ordinalWord(P(7), 4),
      ordinalWord(P(7), 7),
      ordinalWord(P(7), 10),
    ],
  },
  8: {
    steps: [],
    quiz: [add(P(8), 24, 35), add(P(8), 46, 28), add(P(8), 57, 19), add(P(8), 38, 38), add(P(8), 63, 27), add(P(8), 15, 49), missingAdd(P(8), 36, 24), story(P(8), 'books', 'লাইব্রেরিতে ৩৮টি গল্পের বই আর ২৫টি ছড়ার বই আছে। মোট কয়টি বই?', 63, 'টি')],
  },
  9: {
    steps: [],
    quiz: [sub(P(9), 52, 27), sub(P(9), 70, 34), sub(P(9), 81, 46), sub(P(9), 63, 18), sub(P(9), 90, 55), sub(P(9), 44, 29), story(P(9), 'eggs', 'দোকানে ৬০টি ডিম ছিল। ২৪টি ডিম বিক্রি হলো। কয়টি ডিম রইল?', 36, 'টি')],
  },
  10: {
    steps: [],
    quiz: [
      fact(P(10), 'check1', { bn: '২৫ + ১৭ = ৪২ হলে, ৪২ − ১৭ = কত?', en: 'If 25 + 17 = 42, what is 42 − 17?' }, '২৫', ['১৭', '৪২', '৫৯']),
      fact(P(10), 'check2', { bn: '৩৮ + ১২ = ৫০ হলে, ৫০ − ৩৮ = কত?', en: 'If 38 + 12 = 50, what is 50 − 38?' }, '১২', ['৩৮', '৫০', '৮৮']),
      fact(P(10), 'check3', { bn: '৭০ − ৩০ = ৪০ হলে, ৪০ + ৩০ = কত?', en: 'If 70 − 30 = 40, what is 40 + 30?' }, '৭০', ['১০', '৪০', '১০০']),
      missingAdd(P(10), 45, 15),
      missingAdd(P(10), 27, 33),
      fact(P(10), 'swap', { bn: '১৮ + ২৯ আর ২৯ + ১৮, কোনটি বড়?', en: 'Which is bigger: 18 + 29 or 29 + 18?' }, 'দুটি সমান', ['১৮ + ২৯', '২৯ + ১৮']),
    ],
  },
  11: {
    steps: [],
    quiz: [add(P(11), 125, 243), add(P(11), 308, 451), add(P(11), 267, 125), add(P(11), 99, 99), add(P(11), 450, 350), add(P(11), 186, 207), story(P(11), 'mangoes', 'একটি বাগানে ২৩৫টি আম আর ১৪২টি লিচু পাড়া হলো। মোট কয়টি ফল?', 377, 'টি')],
  },
  12: {
    steps: [],
    quiz: [sub(P(12), 568, 235), sub(P(12), 700, 300), sub(P(12), 452, 128), sub(P(12), 315, 87), sub(P(12), 999, 444), sub(P(12), 640, 215), story(P(12), 'school', 'একটি বিদ্যালয়ে ৪৫০ জন শিক্ষার্থী। আজ ২৮ জন আসেনি। আজ কতজন এসেছে?', 422, ' জন')],
  },
  13: {
    steps: [],
    quiz: [
      story(P(13), 'rice', 'বাবা ৪৫ টাকার চাল আর ৩৮ টাকার ডাল কিনলেন। মোট কত টাকা লাগল?', 83, ' টাকা'),
      story(P(13), 'bus', 'একটি বাসে ৫২ জন যাত্রী ছিল। ১৭ জন নেমে গেল। বাসে কতজন রইল?', 35, ' জন'),
      story(P(13), 'cows', 'মিঠুর ২৪টি গরু আর ১৯টি ছাগল আছে। মোট কয়টি পশু?', 43, 'টি'),
      story(P(13), 'pages', 'বইয়ে ৯৬ পৃষ্ঠা। মিলি ৫৮ পৃষ্ঠা পড়েছে। আর কত পৃষ্ঠা বাকি?', 38, ' পৃষ্ঠা'),
      story(P(13), 'chickens', 'খামারে ১২০টি মুরগি ছিল। আরও ৭৫টি কেনা হলো। এখন কয়টি মুরগি?', 195, 'টি'),
      story(P(13), 'savings', 'তুলির ৮০ টাকা ছিল। সে ৩৫ টাকার একটি বই কিনল। তার কত টাকা রইল?', 45, ' টাকা'),
    ],
  },
  14: {
    steps: [{ kind: 'read', title: { bn: 'গুণ মানে বারবার যোগ', en: 'Multiplying is adding again and again' }, lines: ['৪ + ৪ + ৪ + ৪ + ৪ = ২০', '৫টি থালায় ৪টি করে মাছ: ৪ × ৫ = ২০', '৩ + ৩ + ৩ + ৩ + ৩ = ১৫', '৫টি থালায় ৩টি করে আলু: ৩ × ৫ = ১৫'] }],
    quiz: [
      timesGroups(P(14), 4, 5, '🐟'),
      timesGroups(P(14), 3, 5, '🥔'),
      timesGroups(P(14), 2, 6, '🍎'),
      timesGroups(P(14), 5, 3, '🍌'),
      repeatedAdd(P(14), 4, 5),
      repeatedAdd(P(14), 2, 3),
      ...[
        [2, 3],
        [2, 7],
        [3, 4],
        [3, 6],
        [4, 4],
        [4, 7],
        [5, 5],
        [5, 8],
        [2, 9],
        [3, 9],
        [4, 9],
        [5, 10],
      ].map(([a, b]) => times(P(14), a, b)),
      story(P(14), 'legs', 'একটি মুরগির ২টি পা। ৬টি মুরগির মোট কয়টি পা?', 12, 'টি'),
      story(P(14), 'wheels', 'একটি রিকশার ৩টি চাকা। ৫টি রিকশার মোট কয়টি চাকা?', 15, 'টি'),
    ],
  },
  15: {
    steps: [],
    quiz: [whichShape(P(15), 'tri'), whichShape(P(15), 'rect'), whichShape(P(15), 'circle'), whichShape(P(15), 'sq'), nameShape(P(15), 'circle', '🪙'), nameShape(P(15), 'rect', '📱'), nameShape(P(15), 'tri', '🔺'), sides(P(15), 'rect', 4), sides(P(15), 'tri', 3)],
  },
  16: {
    steps: [],
    quiz: [
      pattern(P(16), 'abb', ['🔺', '⚪', '⚪', '🔺', '⚪'], '⚪', ['🔺', '🟦']),
      pattern(P(16), 'col', ['🟥', '🟨', '🟩', '🟥', '🟨'], '🟩', ['🟥', '🟨']),
      pattern(P(16), 'n4', ['৪', '৮', '১২'], '১৬', ['১৪', '১৩']),
      pattern(P(16), 'n-down', ['৫০', '৪৫', '৪০'], '৩৫', ['৩০', '৪৫']),
      pattern(P(16), 'n-add', ['১', '৩', '৬', '১০'], '১৫', ['১৪', '১২']),
      pattern(P(16), 'faces', ['😀', '😢', '😀', '😢'], '😀', ['😢', '😮']),
    ],
  },
  17: {
    steps: [],
    quiz: [
      compareThings(P(17), 'pencil', { bn: 'কোন জিনিসটি বেশি লম্বা?', en: 'Which is longer?' }, '🚆', ['✏️']),
      compareThings(P(17), 'snake', { bn: 'কোনটি বেশি লম্বা?', en: 'Which is longer?' }, '🐍', ['🐛']),
      fact(P(17), 'unit', { bn: 'দৈর্ঘ্য মাপার একক কোনটি?', en: 'Which unit measures length?' }, 'মিটার', ['কিলোগ্রাম', 'লিটার', 'ঘণ্টা']),
      fact(P(17), 'cm', { bn: 'পেনসিলের দৈর্ঘ্য কোন এককে মাপা সুবিধা?', en: 'Which unit is best for a pencil’s length?' }, 'সেন্টিমিটার', ['কিলোমিটার', 'লিটার', 'কিলোগ্রাম']),
      fact(P(17), 'm-cm', { bn: '১ মিটার = কত সেন্টিমিটার?', en: '1 metre = how many centimetres?' }, '১০০', ['১০', '১০০০', '৫০']),
      story(P(17), 'ribbon', 'একটি ফিতা ৪৫ সেন্টিমিটার, আরেকটি ৩০ সেন্টিমিটার। দুটি মিলে কত সেন্টিমিটার?', 75, ' সেমি'),
    ],
  },
  18: {
    steps: [],
    quiz: [
      compareThings(P(18), 'heavy', { bn: 'কোনটি বেশি ভারী?', en: 'Which is heavier?' }, '🎃', ['🍋']),
      compareThings(P(18), 'light', { bn: 'কোনটি হালকা?', en: 'Which is lighter?' }, '🪶', ['🧱']),
      fact(P(18), 'unit', { bn: 'ওজন মাপার একক কোনটি?', en: 'Which unit measures weight?' }, 'কিলোগ্রাম', ['মিটার', 'লিটার', 'মিনিট']),
      fact(P(18), 'kg-g', { bn: '১ কিলোগ্রাম = কত গ্রাম?', en: '1 kilogram = how many grams?' }, '১০০০', ['১০০', '১০', '৫০০']),
      story(P(18), 'rice', 'মা ৫ কেজি চাল আর ২ কেজি আলু কিনলেন। মোট কত কেজি?', 7, ' কেজি'),
    ],
  },
  19: {
    steps: [],
    quiz: [
      compareThings(P(19), 'more', { bn: 'কোনটিতে বেশি পানি ধরে?', en: 'Which holds more water?' }, '🪣', ['🥛']),
      fact(P(19), 'unit', { bn: 'তরল মাপার একক কোনটি?', en: 'Which unit measures liquids?' }, 'লিটার', ['মিটার', 'কিলোগ্রাম', 'ঘণ্টা']),
      fact(P(19), 'l-ml', { bn: '১ লিটার = কত মিলিলিটার?', en: '1 litre = how many millilitres?' }, '১০০০', ['১০০', '১০', '২০০']),
      story(P(19), 'milk', 'একটি বোতলে ২ লিটার আর আরেকটিতে ৩ লিটার দুধ। মোট কত লিটার?', 5, ' লিটার'),
      story(P(19), 'water', 'কলসিতে ১০ লিটার পানি ছিল। ৪ লিটার খরচ হলো। কত লিটার রইল?', 6, ' লিটার'),
    ],
  },
  20: {
    steps: [],
    quiz: [
      clock(P(20), 3),
      clock(P(20), 7),
      clock(P(20), 12),
      clock(P(20), 9),
      clock(P(20), 1, true),
      clock(P(20), 2, true),
      clock(P(20), 5, true),
      fact(P(20), 'hour', { bn: '১ ঘণ্টা = কত মিনিট?', en: '1 hour = how many minutes?' }, '৬০', ['১০০', '৩০', '২৪']),
      fact(P(20), 'day', { bn: '১ দিন = কত ঘণ্টা?', en: '1 day = how many hours?' }, '২৪', ['১২', '৬০', '৭']),
      fact(P(20), 'week', { bn: '১ সপ্তাহে কত দিন?', en: 'How many days are in a week?' }, '৭', ['৫', '১০', '৩০']),
      fact(P(20), 'after-fri', { bn: 'শুক্রবারের পরের দিন কী বার?', en: 'Which day comes after Friday?' }, 'শনিবার', ['বৃহস্পতিবার', 'রবিবার', 'সোমবার']),
    ],
  },
  21: {
    steps: [],
    quiz: [
      money(P(21), [10, 5, 2]),
      money(P(21), [20, 20, 10]),
      money(P(21), [50, 20, 5]),
      money(P(21), [100, 50]),
      fact(P(21), 'hundred', { bn: '১০০ টাকায় কয়টি ২০ টাকার নোট?', en: 'How many 20 taka notes make 100 taka?' }, '৫টি', ['৪টি', '১০টি', '২টি']),
      fact(P(21), 'fifty', { bn: '৫০ টাকায় কয়টি ১০ টাকার নোট?', en: 'How many 10 taka notes make 50 taka?' }, '৫টি', ['১০টি', '৪টি', '২টি']),
      story(P(21), 'change', 'তুমি ৫০ টাকা দিয়ে ৩৫ টাকার খাতা কিনলে। কত টাকা ফেরত পাবে?', 15, ' টাকা'),
      story(P(21), 'buy', 'একটি কলম ১২ টাকা, একটি খাতা ২৫ টাকা। দুটি কিনতে কত টাকা লাগবে?', 37, ' টাকা'),
    ],
  },
  22: {
    steps: [],
    quiz: [
      tally(P(22), ['🍎', '🍌', '🍎', '🥭', '🍎', '🍌', '🍎'], '🍎'),
      tally(P(22), ['🍎', '🍌', '🍎', '🥭', '🍎', '🍌', '🍎'], '🍌'),
      mostOf(P(22), ['🐟', '🐦', '🐟', '🐈', '🐟', '🐦']),
      mostOf(P(22), ['🌸', '🌼', '🌼', '🌸', '🌼', '🌹', '🌼']),
      fact(P(22), 'tally5', { bn: 'ট্যালি চিহ্নে ৫ কীভাবে লেখা হয়?', en: 'How is 5 written in tally marks?' }, '৪টি দাগের উপর একটি আড়াআড়ি দাগ', ['৫টি দাগ পাশাপাশি', 'একটি গোল দাগ', '২টি আড়াআড়ি দাগ']),
      fact(P(22), 'tally7', { bn: 'একটি পাঁচের দল আর ২টি দাগ মিলে কত?', en: 'One group of five and 2 lines make how many?' }, '৭', ['৫', '২', '১০']),
    ],
  },
}


// ---------------- Interactive steps, following the book's pages ----------------

const t = (bn: string, en: string): Bi => ({ bn, en })
const enOnes = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const enTens = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
/** A number from 21 to 100 written in words, in both languages. */
const words = (n: number): Bi => ({ bn: W(n), en: n === 100 ? 'one hundred' : n % 10 ? `${enTens[Math.floor(n / 10)]}-${enOnes[n % 10]}` : enTens[n / 10] })

const days: Bi[] = [
  t('শনিবার', 'Saturday'),
  t('রবিবার', 'Sunday'),
  t('সোমবার', 'Monday'),
  t('মঙ্গলবার', 'Tuesday'),
  t('বুধবার', 'Wednesday'),
  t('বৃহস্পতিবার', 'Thursday'),
  t('শুক্রবার', 'Friday'),
]
const months: Bi[] = [
  t('বৈশাখ', 'Boishakh'),
  t('জ্যৈষ্ঠ', 'Joishtho'),
  t('আষাঢ়', 'Asharh'),
  t('শ্রাবণ', 'Srabon'),
  t('ভাদ্র', 'Bhadro'),
  t('আশ্বিন', 'Ashwin'),
]

const steps: Record<number, Step[]> = {
  // pages 1 to 7: number names from 21 to 100
  1: [
    {
      kind: 'pattern',
      title: t('সংখ্যার নাম', 'Number names'),
      rounds: [
        { items: [words(28), words(29), words(30)], hide: [1], choices: [words(29), words(39), words(92)] },
        { items: [words(48), words(49), words(50)], hide: [1], choices: [words(49), words(59), words(94)] },
        { items: [words(70), words(80), words(90), words(100)], hide: [2], choices: [words(90), words(19), words(99)] },
      ],
    },
    { kind: 'placeValue', rounds: [{ n: 29, mode: 'build' }, { n: 47, mode: 'build' }, { n: 66, mode: 'build' }, { n: 88, mode: 'build' }] },
  ],
  // pages 8 to 13: count by making tens, skip counting
  2: [
    { kind: 'placeValue', title: t('দশের দল বানিয়ে গুনি', 'Count by making tens'), rounds: [{ n: 23, mode: 'bundle' }, { n: 31, mode: 'bundle' }, { n: 45, mode: 'bundle' }] },
    {
      kind: 'pattern',
      title: t('লাফিয়ে গুনি', 'Skip counting'),
      rounds: [
        { items: [2, 4, 6, 8, 10, 12, 14], hide: [2, 5], choices: [6, 7, 12, 13] },
        { items: [5, 10, 15, 20, 25, 30], hide: [3, 5], choices: [20, 25, 30, 35] },
        { items: [10, 20, 30, 40, 50, 60], hide: [1, 4], choices: [20, 50, 21, 55] },
        { items: [90, 80, 70, 60, 50], hide: [2, 4], choices: [50, 70, 75, 40] },
      ],
    },
  ],
  // pages 14 to 16: comparing tens first, then ones
  3: [
    {
      kind: 'sign',
      rounds: [
        { a: 62, b: 45, blocks: true },
        { a: 38, b: 83, blocks: true },
        { a: 57, b: 57, blocks: true },
        { a: 71, b: 69, blocks: true },
        { a: 90, b: 19, blocks: true },
      ],
    },
  ],
  // pages 17 to 21: sticks in bundles, tens and ones
  4: [
    {
      kind: 'placeValue',
      rounds: [
        { n: 14, mode: 'bundle' },
        { n: 23, mode: 'bundle' },
        { n: 56, mode: 'build' },
        { n: 83, mode: 'build' },
        { n: 70, mode: 'build' },
      ],
    },
  ],
  // pages 22 to 24: hundreds, tens and ones to compare bigger numbers
  5: [
    { kind: 'placeValue', title: t('শতক, দশক, একক', 'Hundreds, tens, ones'), rounds: [{ n: 245, mode: 'build' }, { n: 306, mode: 'build' }, { n: 460, mode: 'build' }] },
    {
      kind: 'sign',
      rounds: [
        { a: 460, b: 630, blocks: true },
        { a: 562, b: 548, blocks: true },
        { a: 47, b: 74, blocks: true },
        { a: 309, b: 390, blocks: true },
      ],
    },
  ],
  // pages 25 to 33: pairs of two, even and odd, number patterns
  6: [
    {
      kind: 'pairs',
      rounds: [
        { n: 12, emoji: '🍃' },
        { n: 13, emoji: '🍃' },
        { n: 9, emoji: '🐟' },
        { n: 16, emoji: '🍎' },
        { n: 7, emoji: '⭐' },
      ],
    },
    {
      kind: 'pattern',
      rounds: [
        { items: [2, 4, 6, 8, 10, 12], hide: [3, 5], choices: [8, 9, 12, 13] },
        { items: [1, 3, 5, 7, 9, 11], hide: [2, 4], choices: [5, 6, 9, 10] },
        { items: [3, 6, 9, 12, 15, 18], hide: [3, 5], choices: [12, 13, 18, 19] },
      ],
    },
  ],
  // pages 34 to 39: first to fifth, from the left and from the right
  7: [
    {
      kind: 'ordinal',
      line: lineUp,
      rounds: [
        { pos: 2, from: 'left' },
        { pos: 1, from: 'right' },
        { pos: 5, from: 'right' },
        { pos: 4, from: 'left' },
        { pos: 3, from: 'right' },
      ],
    },
  ],
  // pages 40 to 45: adding two-digit numbers with tens and ones
  8: [
    {
      kind: 'addTake',
      rounds: [
        { a: 43, b: 32, op: '+', story: t('রাফির ৪৩টি কার্ড, তুলির ৩২টি কার্ড। দুজনের কার্ড একত্র করলে কয়টি হবে?', 'Rafi has 43 cards and Tuli has 32. How many cards together?') },
        { a: 24, b: 35, op: '+' },
        { a: 46, b: 28, op: '+' },
        { a: 57, b: 19, op: '+' },
      ],
    },
  ],
  // pages 46 to 52: taking away, breaking a ten when needed
  9: [
    {
      kind: 'addTake',
      rounds: [
        { a: 36, b: 13, op: '-', story: t('মিনার ৩৬টি কাগজ ছিল। সে ১৩টি রাজুকে দিল। মিনার কাছে কয়টি রইল?', 'Mina had 36 sheets of paper. She gave 13 to Raju. How many are left?') },
        { a: 52, b: 27, op: '-' },
        { a: 70, b: 34, op: '-' },
        { a: 63, b: 18, op: '-' },
      ],
    },
  ],
  // pages 53 to 54: adding and taking away undo each other
  10: [
    {
      kind: 'bond',
      rounds: [
        { whole: 11, parts: [6, 5], hide: 'whole' },
        { whole: 42, parts: [25, 17], hide: 'left' },
        { whole: 50, parts: [38, 12], hide: 'right' },
        { whole: 70, parts: [40, 30], hide: 'left' },
        { whole: 60, parts: [45, 15], hide: 'right' },
      ],
    },
  ],
  // pages 55 to 63: adding tens, making a hundred
  11: [
    {
      kind: 'addTake',
      rounds: [
        { a: 70, b: 50, op: '+', story: t('তুলির ৭০টি গল্পের বই ছিল। বইমেলা থেকে সে আরও ৫০টি কিনল। মোট কয়টি বই হলো?', 'Tuli had 70 story books. She bought 50 more at the book fair. How many books now?') },
        { a: 80, b: 50, op: '+' },
        { a: 100, b: 300, op: '+' },
        { a: 140, b: 20, op: '+' },
      ],
    },
  ],
  // pages 64 to 68: taking away tens, breaking a hundred
  12: [
    {
      kind: 'addTake',
      rounds: [
        { a: 120, b: 50, op: '-' },
        { a: 170, b: 40, op: '-' },
        { a: 500, b: 200, op: '-' },
        { a: 220, b: 50, op: '-' },
      ],
    },
  ],
  // pages 69 to 72: word problems
  13: [
    {
      kind: 'addTake',
      title: t('গল্পে যোগ-বিয়োগ', 'Story sums'),
      rounds: [
        { a: 45, b: 38, op: '+', story: t('বাবা ৪৫ টাকার চাল আর ৩৮ টাকার ডাল কিনলেন। মোট কত টাকা লাগল?', 'Father bought rice for 45 taka and lentils for 38 taka. How much in all?') },
        { a: 52, b: 17, op: '-', story: t('একটি বাসে ৫২ জন যাত্রী ছিল। ১৭ জন নেমে গেল। বাসে কতজন রইল?', 'A bus had 52 passengers. 17 got off. How many are still on the bus?') },
        { a: 24, b: 19, op: '+', story: t('মিঠুর ২৪টি গরু আর ১৯টি ছাগল আছে। মোট কয়টি পশু?', 'Mithu has 24 cows and 19 goats. How many animals in all?') },
        { a: 96, b: 58, op: '-', story: t('বইয়ে ৯৬ পৃষ্ঠা। মিলি ৫৮ পৃষ্ঠা পড়েছে। আর কত পৃষ্ঠা বাকি?', 'A book has 96 pages. Mili has read 58. How many pages are left?') },
      ],
    },
  ],
  // pages 73 to 101: plates with the same number on each, tables
  14: [
    {
      kind: 'groups',
      rounds: [
        { groups: 5, each: 4, emoji: '🐟' },
        { groups: 5, each: 3, emoji: '🥔' },
        { groups: 4, each: 5, emoji: '🍎' },
        { groups: 6, each: 2, emoji: '🍌' },
      ],
    },
    {
      kind: 'pattern',
      title: t('নামতা', 'Times tables'),
      rounds: [
        { items: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], hide: [3, 6, 8], choices: [20, 21, 35, 36, 45] },
        { items: [4, 8, 12, 16, 20, 24, 28], hide: [2, 5], choices: [12, 14, 24, 26] },
      ],
    },
  ],
  // pages 102 to 104: round, three-cornered and four-cornered things around us
  15: [
    {
      kind: 'shapes',
      rounds: [
        { target: 'round', items: [{ emoji: '⚽', shape: 'round' }, { emoji: '🎲', shape: 'four' }, 'three', { emoji: '🍊', shape: 'round' }, 'four', 'round', { emoji: '📕', shape: 'four' }, 'three'] },
        { target: 'four', items: ['four', { emoji: '🧱', shape: 'four' }, 'round', 'three', { emoji: '🖼️', shape: 'four' }, { emoji: '🍩', shape: 'round' }, 'four', 'three'] },
        { target: 'three', items: ['three', { emoji: '📐', shape: 'three' }, 'four', 'round', { emoji: '🍕', shape: 'three' }, { emoji: '🪟', shape: 'four' }, 'three', 'round'] },
      ],
    },
  ],
  // pages 105 to 106: zebra crossing and other patterns
  16: [
    {
      kind: 'pattern',
      rounds: [
        { items: ['⬛', '⬜', '⬛', '⬜', '⬛', '⬜', '⬛', '⬜'], hide: [6, 7], choices: ['⬛', '⬜', '🟥'] },
        { items: ['🔺', '⚪', '⚪', '🔺', '⚪', '⚪', '🔺', '⚪'], hide: [5, 7], choices: ['🔺', '⚪', '🟦'] },
        { items: [4, 8, 12, 16, 20], hide: [3, 4], choices: [14, 16, 20, 24] },
        { items: [50, 45, 40, 35, 30], hide: [2, 4], choices: [30, 35, 40, 45] },
      ],
    },
  ],
  // pages 107 to 110: comparing and measuring length
  17: [
    {
      kind: 'compare',
      rounds: [
        { ask: t('কার পেনসিল লম্বা?', 'Whose pencil is longer?'), items: [{ emoji: '✏️', size: 1.6 }, { emoji: '✏️', size: 0.8 }], answer: 0 },
        { ask: t('কোনটি বেশি লম্বা?', 'Which one is longer?'), items: [{ emoji: '🐛', size: 0.9 }, { emoji: '🐍', size: 1.6 }], answer: 1 },
      ],
    },
    {
      kind: 'measure',
      rounds: [
        { type: 'length', emoji: '🖍️', units: 4, unit: t('ক্লিপ', 'clips') },
        { type: 'length', emoji: '📘', units: 7, unit: t('ক্লিপ', 'clips') },
        { type: 'length', emoji: '✏️', units: 9, unit: t('সেন্টিমিটার', 'centimetres') },
      ],
    },
  ],
  // pages 111 to 113: heavier and lighter on a balance
  18: [
    {
      kind: 'measure',
      rounds: [
        { type: 'weigh', left: '🖊️', right: '📕', heavier: 'right' },
        { type: 'weigh', left: '🍉', right: '🍒', heavier: 'left' },
        { type: 'weigh', left: '🎈', right: '🧱', heavier: 'right' },
        { type: 'weigh', left: '🎃', right: '🍋', heavier: 'left' },
      ],
    },
  ],
  // pages 114 to 116: which holds more, filling with cups
  19: [
    {
      kind: 'measure',
      rounds: [
        { type: 'pour', jug: '🫙', cups: 4 },
        { type: 'pour', jug: '🪣', cups: 8 },
        { type: 'pour', jug: '🍶', cups: 3 },
      ],
    },
    {
      kind: 'compare',
      rounds: [
        { ask: t('কোনটিতে বেশি পানি ধরে?', 'Which holds more water?'), items: [{ emoji: '🪣' }, { emoji: '🥛', size: 0.7 }], answer: 0 },
        { ask: t('কোনটিতে কম পানি ধরে?', 'Which holds less water?'), items: [{ emoji: '🫖', size: 1.3 }, { emoji: '☕', size: 0.7 }], answer: 1 },
      ],
    },
  ],
  // pages 117 to 120: reading the clock, days and months
  20: [
    {
      kind: 'clock',
      rounds: [
        { h: 3, mode: 'read' },
        { h: 9, mode: 'read' },
        { h: 12, mode: 'read' },
        { h: 7, mode: 'set' },
        { h: 4, mode: 'set' },
      ],
    },
    {
      kind: 'pattern',
      title: t('সপ্তাহের দিন ও মাস', 'Days and months'),
      rounds: [
        { items: days, hide: [2, 5], choices: [days[2], days[5], days[0]] },
        { items: [days[5], days[6], days[0]], hide: [2], choices: [days[0], days[4], days[1]] },
        { items: months, hide: [1, 4], choices: [months[1], months[4], months[3]] },
      ],
    },
  ],
  // pages 121 to 124: taka coins and notes
  21: [
    {
      kind: 'money',
      rounds: [
        { target: 35, use: [5, 10, 20] },
        { target: 75, use: [5, 10, 20, 50] },
        { target: 150, use: [10, 20, 50, 100] },
        { target: 250, use: [50, 100, 200] },
        { target: 600, use: [100, 200, 500] },
      ],
    },
  ],
  // pages 125 to 127: sorting with tally marks
  22: [
    { kind: 'tally', items: ['🥭', '🍌', '🍎', '🥭', '🍎', '🍌', '🥭', '🍌', '🥭', '🍎', '🍌', '🥭'] },
    { kind: 'tally', title: t('রাস্তার গাড়ি গুনি', 'Count the traffic'), items: ['🚌', '🚗', '🚕', '🚗', '🚗', '🚌', '🚗', '🚕', '🚗', '🚌', '🚗'] },
  ],
}

/** Notes for the grown-up: what to say, what to point at, one thing to do away from the screen. */
const notes: Record<number, Bi> = {
  2: t('বইয়ের ফুলের ছবিতে দশটি করে দাগ দিয়ে ঘিরে দল বানাতে বলুন। বাড়িতে চাল বা ডালের দানা দশটি করে দলে রেখে গুনুন।', 'Ask the child to circle the flowers in the book in groups of ten. At home, put rice or lentil grains in groups of ten and count them.'),
  3: t('বইয়ের দশের ব্লক দেখিয়ে বলুন: আগে দশের দল তুলনা করি, সমান হলে একক। দুটি সংখ্যা কাগজে লিখে কোনটি বড় তা খেলার ছলে জিজ্ঞেস করুন।', 'Point at the tens blocks: compare the tens first, and the ones only if the tens are equal. Write two numbers on paper and ask which is bigger.'),
  4: t('বইয়ের কাঠির বান্ডিল আর খোলা কাঠি দেখিয়ে বলুন: "১ দশক ও ৪ একক"। দেশলাই কাঠি বা কাঠি রাবার দিয়ে বেঁধে নিজেরা বান্ডিল বানান।', 'Point at the bundles and loose sticks: "1 ten and 4 ones". Make your own bundles of sticks with a rubber band.'),
  5: t('আগে শতকের ঘর, তারপর দশক, তারপর একক তুলনা করার কথা বইয়ের সংলাপ ধরে পড়ুন। তিন অঙ্কের দুটি সংখ্যা কার্ডে লিখে কে বড় খেলুন।', 'Read the book’s dialogue: compare hundreds first, then tens, then ones. Write two three-digit numbers on cards and play "which is bigger".'),
  6: t('বইয়ের পাতায় দুটি দুটি করে গোল দাগ দিতে বলুন; কেউ একা থাকলে সংখ্যাটি বিজোড়। জুতা বা মোজা জোড়ায় জোড়ায় সাজিয়ে দেখান।', 'Ask the child to circle the leaves two by two: if one is left alone, the number is odd. Sort shoes or socks into pairs at home.'),
  7: t('বাম দিক আর ডান দিকের তীর দেখিয়ে প্রাণীগুলোর অবস্থান বলান। পরিবারের সবাই লাইনে দাঁড়িয়ে "কে তৃতীয়?" খেলুন।', 'Point at the left and right arrows and name each animal’s place. Line up the family and play "who is third?".'),
  8: t('বইয়ের কার্ডের ছবিতে দশের প্যাকেট আর আলাদা কার্ড দেখান: দশকের সাথে দশক, এককের সাথে একক যোগ। কাগজের দশের প্যাকেট বানিয়ে যোগ করুন।', 'Point at the packs of ten and single cards: tens add to tens, ones to ones. Make paper packs of ten and add with them.'),
  9: t('একক কম পড়লে একটি দশ ভেঙে নেওয়ার ছবিটি আঙুল দিয়ে দেখান। কাঠির বান্ডিল খুলে দিয়ে বিয়োগ করে দেখান।', 'Point at the picture where a ten is broken because there are not enough ones. Untie a bundle of sticks and take away to show it.'),
  10: t('আমের ছবি দেখিয়ে বলুন: বিক্রি হওয়া আর থেকে যাওয়া আম যোগ করলে প্রথমের সংখ্যা পাই। একটি যোগ দিয়ে দুটি বিয়োগ বানিয়ে খেলুন।', 'Point at the mangoes: the ones sold plus the ones left make the number at the start. Turn one addition into two subtractions together.'),
  11: t('বইয়ের দশের প্যাকেট গুনে দেখান যে দশটি দশ মিলে একশো। টাকার নোট বা প্যাকেট দিয়ে ৭০ + ৫০ করে দেখান।', 'Count the packs of ten in the book and show that ten tens make a hundred. Show 70 + 50 with packs or notes.'),
  12: t('১২০ থেকে ৫০ সরানোর ছবিটি দেখিয়ে বলুন: দশের প্যাকেট এক এক করে সরাই। দশের প্যাকেট দিয়ে দোকান খেলুন।', 'Point at taking 50 away from 120: we take away packs of ten one by one. Play shop with packs of ten.'),
  13: t('গল্পটি জোরে পড়ে জিজ্ঞেস করুন: বাড়বে না কমবে? তারপর যোগ বা বিয়োগ ঠিক করুন। বাজারের দাম নিয়ে নিজেরা একটি গল্প বানান।', 'Read the story aloud and ask: will it get bigger or smaller? Then choose add or take away. Make up a story with market prices together.'),
  14: t('বইয়ের থালার ছবি দেখিয়ে বলুন: ৫টি থালায় ৪টি করে মাছ, ৪ + ৪ + ৪ + ৪ + ৪ = ৪ × ৫। বাটিতে সমান সংখ্যক বিস্কুট রেখে গুণ করে দেখান।', 'Point at the plates: 5 plates with 4 fish each, 4 + 4 + 4 + 4 + 4 = 4 × 5. Put the same number of biscuits in bowls and multiply.'),
  15: t('বইয়ের বল, বই আর পিরামিড দেখিয়ে আকৃতির নাম বলান। ঘরে গোল, তিনকোনা আর চারকোনা জিনিস খুঁজে আলাদা করুন।', 'Point at the ball, the book and the pyramid and name their shapes. Find round, three-cornered and four-cornered things at home and sort them.'),
  16: t('জেব্রা ক্রসিং আর জেব্রার শরীরের সাদাকালো ডোরা দেখিয়ে বলুন কী বারবার আসছে। রঙিন কাগজ বা বোতাম দিয়ে নিজেদের প্যাটার্ন বানান।', 'Point at the zebra crossing and the zebra’s stripes and ask what repeats. Make your own patterns with coloured paper or buttons.'),
  17: t('দুটি পেনসিল পাশাপাশি রেখে কোনটি লম্বা দেখান, তারপর ক্লিপ বা স্কেল দিয়ে মাপুন। বই আর জ্যামিতি বাক্স মেপে দেখুন।', 'Lay two pencils side by side to see which is longer, then measure with clips or a ruler. Measure a book and a geometry box.'),
  18: t('দুই হাতে দুটি জিনিস ধরে কোনটি ভারী অনুমান করতে বলুন। বাজারের দাঁড়িপাল্লা বা রান্নাঘরের মাপনি দেখিয়ে কেজির কথা বলুন।', 'Let the child hold two things, one in each hand, and guess which is heavier. Show a market balance or kitchen scale and talk about kilograms.'),
  19: t('বইয়ের তিনটি পদ্ধতি দেখিয়ে বলুন কীভাবে বোঝা যায় কোন বোতলে বেশি পানি। একটি গ্লাস দিয়ে জগ ভরতে কয় গ্লাস লাগে গুনে দেখুন।', 'Show the book’s three ways to tell which bottle holds more. Count how many glasses of water fill a jug.'),
  20: t('ঘণ্টার কাঁটা আর মিনিটের কাঁটা দেখিয়ে কয়টা বাজে বলান। বাড়ির ঘড়িতে প্রতি ঘণ্টায় সময় জিজ্ঞেস করুন, আর আজ কী বার তা বলান।', 'Point at the hour hand and the minute hand and read the time. Ask the time on the home clock every hour, and ask what day it is today.'),
  21: t('বইয়ের কয়েন ও নোটের ছবি দেখে নাম বলান, তারপর আসল টাকা দেখান। খেলনা দোকানে দাম লিখে টাকা দিয়ে কিনতে আর ফেরত দিতে দিন।', 'Name the coins and notes in the book, then show real money. Play shop with prices, paying and giving change.'),
  22: t('ফলের ছবি এক এক করে গুনে ট্যালি দাগ টানুন: চারটি দাগের উপর পঞ্চমটি আড়াআড়ি। জানালা দিয়ে গাড়ি দেখে ট্যালি দাগ দিয়ে গুনুন।', 'Count the fruit one by one with tally marks: four lines, then the fifth across them. Count cars from a window with tally marks.'),
}

export const c2MathLessons: Record<number, LessonContent> = Object.fromEntries(
  Object.entries(L).map(([no, c]) => [no, { ...c, steps: [...c.steps, ...(steps[Number(no)] ?? [])], teacherNotes: c.teacherNotes ?? notes[Number(no)] }]),
)
