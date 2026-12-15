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
  wordOf,
} from '../mathGen'
import type { LessonContent } from '../types'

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

export const c2MathLessons = L
