/**
 * Class 3 Math (প্রাথমিক গণিত, তৃতীয় শ্রেণি), 2026 edition.
 * Interactive steps, chapter-specific quizzes and bilingual parent notes for all 13 chapters.
 */
import { Q, say } from '../build'
import { B, biggest, fact, near, sign } from '../mathGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent } from '../types'

const P = (no: number) => `c3-math:${no}`
const t = (bn: string, en: string): Bi => ({ bn, en })

/** Addition or subtraction question with numbers up to 100,000. */
const calc = (p: string, key: string, expr: string, answer: number, unit = '', deltas = [10, -10, 100, -100, 1, -1, 2, -2]) => {
  const fmt = (x: number) => `${B(x)}${unit}`
  const wrong = near(answer, 0, 100000, deltas)
  return Q(p, key, t('হিসাব করে সঠিক উত্তর বাছাই করো', 'Work it out and pick the answer'), [fmt(answer), ...wrong.map(fmt)], {
    show: { text: expr },
    say: say(`${expr.replace('?', 'কত')}`),
  })
}

/** Story problem with numbers up to 100,000. */
const storyBig = (p: string, key: string, text: string, answer: number, unit = '', deltas = [10, -10, 100, -100, 5, -5, 1, -1]) => {
  const fmt = (x: number) => `${B(x)}${unit}`
  const wrong = near(answer, 0, 100000, deltas)
  return Q(p, `story-${key}`, t('উত্তর কত?', 'What is the answer?'), [fmt(answer), ...wrong.map(fmt)], {
    show: { text },
    say: say(text),
  })
}

/** Missing number in an equation (`33 + ☐ = 42` or `☐ − 32 = 54`). */
const boxEq = (p: string, key: string, expr: string, answer: number, deltas = [10, -10, 100, -100, 1, -1, 2]) =>
  Q(p, key, t('খালি ঘরে কোন সংখ্যা বসবে?', 'Which number goes in the box?'), [answer, ...near(answer, 0, 100000, deltas)].map(B), {
    show: { text: expr },
  })

/** Taka and poysha formatted cleanly in Bangla. */
const tp = (taka: number, poysha: number) => (poysha ? `${B(taka)} টাকা ${B(poysha)} পয়সা` : `${B(taka)} টাকা`)

export const c3MathLessons: Record<number, LessonContent> = {
  // Chapter 1: সংখ্যা (pages 1 to 20)
  1: {
    steps: [
      {
        kind: 'placeValue',
        title: t('শতক, দশক ও একক গড়ি', 'Build hundreds, tens and ones'),
        rounds: [
          { n: 354, mode: 'build' },
          { n: 925, mode: 'build' },
          { n: 409, mode: 'build' },
          { n: 870, mode: 'build' },
        ],
      },
      {
        kind: 'sign',
        title: t('সংখ্যা তুলনা করি', 'Compare numbers'),
        rounds: [
          { a: 975, b: 957, blocks: true },
          { a: 389, b: 398, blocks: true },
          { a: 742, b: 742, blocks: true },
          { a: 805, b: 508, blocks: true },
        ],
      },
      {
        kind: 'pattern',
        title: t('সংখ্যার প্যাটার্ন', 'Number patterns'),
        rounds: [
          { items: [7, 10, 13, 16, 19, 22, 25], hide: [3, 5], choices: [16, 17, 22, 23] },
          { items: [14, 18, 22, 26, 30, 34], hide: [3, 5], choices: [25, 26, 32, 34] },
          { items: [28, 26, 24, 22, 20, 18], hide: [3, 5], choices: [18, 20, 22, 23] },
          { items: [77, 66, 55, 44, 33, 22], hide: [3, 5], choices: [22, 34, 44, 45] },
        ],
      },
    ],
    quiz: [
      fact(P(1), 'ten-hundreds', t('১০টি ১০০ মিলে কত হয়?', 'What do 10 hundreds make?'), '১০০০', ['১০০', '১০১', '১০০০০']),
      fact(P(1), 'ojut', t('১ অযুত সমান কত?', 'How much is 1 ojut?'), '১০০০০', ['১০০০', '১০০', '১০০০০০']),
      fact(P(1), 'ojut-digits', t('এক অযুত কত অঙ্কবিশিষ্ট সংখ্যা?', 'How many digits does ten thousand have?'), 'পাঁচ অঙ্ক', ['চার অঙ্ক', 'তিন অঙ্ক', 'ছয় অঙ্ক']),
      fact(P(1), 'write-30605', t('‘ত্রিশ হাজার ছয় শত পাঁচ’ অঙ্কে কোনটি?', 'Which number is thirty thousand six hundred five?'), '৩০৬০৫', ['৩৬০৫', '৩০৬৫০', '৩৬৫০']),
      fact(P(1), 'write-87007', t('‘সাতাশি হাজার সাত’ অঙ্কে কোনটি?', 'Which number is eighty-seven thousand seven?'), '৮৭০০৭', ['৮৭০৭', '৮৭৭০০', '৮৭০৭০']),
      fact(P(1), 'compose-3505', t('৩ হাজার ৫ শত ০ দশক ৫ একক সংখ্যাটি কত?', 'What number is 3 thousands 5 hundreds 0 tens 5 ones?'), '৩৫০৫', ['৩৫৫০', '৩৫৫', '৩০৫৫']),
      fact(P(1), 'compose-5006', t('৫ হাজার ৬ একক সংখ্যাটি কত?', 'What number is 5 thousands 6 ones?'), '৫০০৬', ['৫০৬', '৫৬০০', '৫০৬০']),
      sign(P(1), 1000, 999),
      sign(P(1), 32740, 32940),
      biggest(P(1), [7829, 7892, 7982, 7928]),
      fact(P(1), 'ord-12', t('১২শ-এর ক্রমবাচক নাম কী?', 'What is the Bangla ordinal word for 12th?'), 'দ্বাদশ', ['একাদশ', 'ত্রয়োদশ', 'বিংশ']),
      fact(P(1), 'more1', t('১২৯৯৯ থেকে ১ বেশি সংখ্যাটি কত?', 'Which number is 1 more than 12999?'), '১৩০০০', ['১২৯৯৮', '১২৯০০', '১৩০০১']),
    ],
    teacherNotes: {
      bn: '১০০০-এর দশটি দল মিলে ১ অযুত (১০০০০) হয়, তা কাগজের কার্ড দিয়ে দেখান। সংখ্যা তুলনায় বাম দিকের বড় স্থান (অযুত, হাজার, শতক) থেকে শুরু করতে বলুন এবং ১ম থেকে ২০শ পর্যন্ত ক্রমবাচক নাম পড়ে শোনান।',
      en: 'Use paper cards to show that ten 1,000s make 1 ojut (10,000). Practise comparing numbers from the leftmost place down, and read ordinal words from 1st to 20th aloud.',
    },
  },

  // Chapter 2: যোগ (pages 21 to 30)
  2: {
    steps: [
      {
        kind: 'addTake',
        title: t('যোগ করি (ব্লক দিয়ে)', 'Add with place-value blocks'),
        rounds: [
          { a: 453, b: 325, op: '+', story: t('একটি গুঁড়া দুধের প্যাকেটের দাম ৪৫৩ টাকা ও এক কেস ডিমের দাম ৩২৫ টাকা। মোট কত টাকা লাগবে?', 'A milk powder pack costs 453 taka and a tray of eggs costs 325 taka. How much in all?') },
          { a: 333, b: 44, op: '+' },
          { a: 234, b: 155, op: '+' },
          { a: 510, b: 245, op: '+' },
        ],
      },
      {
        kind: 'addTake',
        title: t('হাতে রেখে যোগ করি', 'Add with carrying'),
        rounds: [
          { a: 327, b: 496, op: '+' },
          { a: 285, b: 615, op: '+' },
          { a: 379, b: 565, op: '+' },
        ],
      },
    ],
    quiz: [
      calc(P(2), 'add-453-325', '৪৫৩ + ৩২৫ = ?', 778, '', [10, -10, 100, -100, 1, -1]),
      calc(P(2), 'add-3876-5508', '৩৮৭৬ + ৫৫০৮ = ?', 9384),
      calc(P(2), 'add-2537-1824', '২৫৩৭ + ১৮২৪ = ?', 4361),
      calc(P(2), 'add-3628-4591', '৩৬২৮ + ৪৫৯১ = ?', 8219),
      calc(P(2), 'add-1504-6282', '১৫০৪ + ৬২৮২ = ?', 7786),
      calc(P(2), 'add-16384-10623', '১৬৩৮৪ + ১০৬২৩ = ?', 27007),
      calc(P(2), 'add-111-99889', '১১১ + ৯৯৮৮৯ = ?', 100000, '', [-1000, -100, -1, -10]),
      storyBig(P(2), 'profit', 'লুসাই চাকমা প্রথম সপ্তাহে ১৬৮০ টাকা, দ্বিতীয় সপ্তাহে ৮৯০ টাকা এবং তৃতীয় সপ্তাহে ১০০০ টাকা লাভ করেন। মোট লাভ কত?', 3570, ' টাকা'),
      storyBig(P(2), 'pages', 'লিমা ২৬১ পৃষ্ঠা, ২৭৫ পৃষ্ঠা ও ৩৫০ পৃষ্ঠার তিনটি গল্পের বই পড়েছে। সে মোট কত পৃষ্ঠা পড়েছে?', 886, ' পৃষ্ঠা'),
      storyBig(P(2), 'village', 'একটি গ্রামে ৪৫৩৬ জন নারী ও ৪৮৭৯ জন পুরুষ বাস করেন। ওই গ্রামে মোট কতজন লোক বাস করেন?', 9415, ' জন'),
    ],
    teacherNotes: {
      bn: 'উপর-নিচ লিখে একক, দশক, শতক, হাজারের ঘর সোজা রেখে যোগ করান। ১০টি এককে ১ দশক বা ১০টি দশকে ১ শতক হাতে রাখার ধাপটি আলাদাভাবে বলে দিতে বলুন।',
      en: 'Line up ones, tens, hundreds and thousands in columns before adding. Ask the child to say aloud when 10 ones carry to 1 ten or 10 tens carry to 1 hundred.',
    },
  },

  // Chapter 3: বিয়োগ (pages 31 to 36)
  3: {
    steps: [
      {
        kind: 'addTake',
        title: t('ধার করে বিয়োগ করি', 'Take away by borrowing'),
        rounds: [
          { a: 742, b: 395, op: '-', story: t('একটি নার্সারিতে ৭৪২টি গোলাপ চারা ছিল। ৩৯৫টি চারা বিক্রি হলো। এখন কয়টি চারা রইল?', 'A nursery had 742 rose saplings and 395 were sold. How many remain?') },
          { a: 487, b: 163, op: '-' },
          { a: 624, b: 380, op: '-' },
          { a: 500, b: 66, op: '-' },
        ],
      },
      {
        kind: 'addTake',
        title: t('আরও বিয়োগ', 'More taking away'),
        rounds: [
          { a: 541, b: 216, op: '-' },
          { a: 742, b: 209, op: '-' },
          { a: 850, b: 787, op: '-' },
        ],
      },
    ],
    quiz: [
      calc(P(3), 'sub-742-395', '৭৪২ − ৩৯৫ = ?', 347),
      calc(P(3), 'sub-403-179', '৪০৩ − ১৭৯ = ?', 224),
      calc(P(3), 'sub-500-66', '৫০০ − ৬৬ = ?', 434),
      calc(P(3), 'sub-6385-5620', '৬৩৮৫ − ৫৬২০ = ?', 765),
      storyBig(P(3), 'market', 'নাজমা বেগম ১৫৬০ টাকা নিয়ে বাজারে গিয়ে ৯৭৫ টাকা খরচ করলেন। তাঁর কাছে কত টাকা অবশিষ্ট রইল?', 585, ' টাকা'),
      storyBig(P(3), 'income', 'রহিম সাহেবের মাসিক আয় ১৮৫৫০ টাকা ও ব্যয় ১৭৯৮৪ টাকা। তাঁর মাসিক জমা কত?', 566, ' টাকা'),
      storyBig(P(3), 'lima', 'লিমার ৩৪৭০ টাকা আছে এবং রাহুলের ২৬৪৫ টাকা আছে। লিমার কত টাকা বেশি আছে?', 825, ' টাকা'),
      storyBig(P(3), 'train', 'একটি ট্রেনে ২১৬৫ জন যাত্রী আছেন। একটি স্টেশনে ৭৯৬ জন নেমে গেলেন। এখন ট্রেনে কতজন যাত্রী আছেন?', 1369, ' জন'),
      storyBig(P(3), 'abid', 'আবিদের মায়ের কাছে ২০৫০০ টাকা ছিল। তিনি বাজার করার জন্য ৩৬৮৫ টাকা দিলেন। এখন তাঁর কাছে কত টাকা রইল?', 16815, ' টাকা'),
      storyBig(P(3), 'nasima', 'নাসিমা বেগম বছরে ১০০০০০ টাকা আয় করেন এবং ৮৮৭৫৫ টাকা ব্যয় করেন। তাঁর বছরে কত টাকা জমা থাকে?', 11245, ' টাকা'),
    ],
    teacherNotes: {
      bn: 'উপরের অঙ্ক ছোট হলে পাশের ঘর থেকে ১ দল ধার নেওয়ার নিয়ম (বিশেষ করে মাঝখানে ০ থাকলে, যেমন ৫০ থেকে ১ দশ বা ২০৫০০ থেকে ধার) হাতে-কলমে কাগজে দেখান।',
      en: 'Practise borrowing step by step when a top digit is smaller, especially across zeros such as 500 - 66 or 20,500 - 3,685.',
    },
  },

  // Chapter 4: যোগ ও বিয়োগের সম্পর্ক (pages 37 to 41)
  4: {
    steps: [
      {
        kind: 'bond',
        title: t('যোগ ও বিয়োগের জোড়া', 'Addition and subtraction bonds'),
        rounds: [
          { whole: 14, parts: [6, 8], hide: 'whole' },
          { whole: 55, parts: [30, 25], hide: 'left' },
          { whole: 86, parts: [54, 32], hide: 'whole' },
          { whole: 42, parts: [33, 9], hide: 'right' },
        ],
      },
      {
        kind: 'numberLine',
        title: t('সংখ্যারেখায় সামনে ও পেছনে', 'Forward and back on a number line'),
        rounds: [
          { start: 8, move: 6, min: 5, max: 15 },
          { start: 14, move: -6, min: 5, max: 15 },
          { start: 13, move: -7, min: 4, max: 14 },
        ],
      },
    ],
    quiz: [
      fact(P(4), 'term-minuend', t('বিয়োগফল + বিয়োজ্য সমান কী?', 'In subtraction, difference + subtrahend equals what?'), 'বিয়োজন', ['বিয়োজ্য', 'গুণফল', 'ভাগশেষ']),
      fact(P(4), 'term-subtrahend', t('বিয়োজন − বিয়োগফল সমান কী?', 'In subtraction, minuend - difference equals what?'), 'বিয়োজ্য', ['বিয়োজন', 'যোগফল', 'ভাজক']),
      boxEq(P(4), 'box-55-30', '৫৫ − ☐ = ৩০', 25, [1, -1, 10, -10]),
      boxEq(P(4), 'box-32-54', '☐ − ৩২ = ৫৪', 86, [1, -1, 10, -10]),
      boxEq(P(4), 'box-33-42', '৩৩ + ☐ = ৪২', 9, [1, -1, 2, 10]),
      boxEq(P(4), 'box-26874', '২৬৮৭৪ + ☐ = ৫৯৩০০', 32426),
      boxEq(P(4), 'box-3004', '৩০০৪ − ☐ = ২৬৫৫', 349),
      boxEq(P(4), 'box-6483', '☐ − ৬৪৮৩ = ৩৫১৭', 10000),
      storyBig(P(4), 'siam', 'সিয়াম ১৮০০ টাকা নিয়ে বাজারে গিয়ে ৭২০ টাকার চাল, ৫৮৫ টাকার মাছ ও ৪২৫ টাকার সবজি কিনল। তার কাছে কত টাকা রইল?', 70, ' টাকা', [10, -10, 5, 20]),
      storyBig(P(4), 'nursery', 'একটি নার্সারিতে ৯৫০টি চারা ছিল। ৫৩২টি বিক্রি হলো এবং আরও ৪২০টি নতুন চারা আনা হলো। এখন কতটি চারা আছে?', 838, 'টি'),
    ],
    teacherNotes: {
      bn: 'বইয়ের ১৪ − ৬ = ৮ ও ৮ + ৬ = ১৪ উদাহরণ দিয়ে বিয়োজন, বিয়োজ্য ও বিয়োগফলের সম্পর্ক বুঝিয়ে দিন। প্রতিটি বিয়োগ করার পর যোগ করে উত্তর যাচাই করার অভ্যাস করান।',
      en: 'Use 14 - 6 = 8 and 8 + 6 = 14 from the book to explain minuend, subtrahend and difference. Encourage checking every subtraction by adding back.',
    },
  },

  // Chapter 5: গুণ (pages 42 to 62)
  5: {
    steps: [
      {
        kind: 'read',
        title: t('গুণ্য, গুণক ও গুণফল', 'Multiplicand, multiplier and product'),
        lines: [
          'গুণের ক্ষেত্রে প্রথম সংখ্যাটি গুণ্য এবং দ্বিতীয় সংখ্যাটি গুণক।',
          'গুণ্য × গুণক = গুণফল',
          '১ হালি = ৪টি, ১ সপ্তাহ = ৭ দিন, ১ দিস্তা = ২৪ তা, ১ টাকা = ১০০ পয়সা।',
        ],
      },
      {
        kind: 'groups',
        title: t('সমান দলে গুণ করি', 'Multiply in equal groups'),
        rounds: [
          { groups: 4, each: 6, emoji: '🌸' },
          { groups: 5, each: 4, emoji: '🥚' },
          { groups: 6, each: 8, emoji: '🍊' },
          { groups: 3, each: 9, emoji: '✏️' },
        ],
      },
      {
        kind: 'pattern',
        title: t('নামতা পূরণ করি', 'Fill the times tables'),
        rounds: [
          { items: [12, 24, 36, 48, 60, 72, 84], hide: [2, 5], choices: [36, 38, 72, 74] },
          { items: [14, 28, 42, 56, 70, 84, 98], hide: [3, 6], choices: [54, 56, 96, 98] },
          { items: [15, 30, 45, 60, 75, 90], hide: [2, 4], choices: [45, 50, 75, 80] },
        ],
      },
    ],
    quiz: [
      fact(P(5), 'term-3', t('৩ × ৭ = ২১; এখানে ৩ কোনটি?', 'In 3 x 7 = 21, what is 3 called?'), 'গুণ্য', ['গুণক', 'গুণফল', 'ভাজক']),
      calc(P(5), 'mul-14-4', '১৪ × ৪ = ?', 56, '', [2, -2, 4, 10]),
      calc(P(5), 'mul-13-8', '১৩ × ৮ = ?', 104, '', [8, -8, 10, 2]),
      calc(P(5), 'mul-21-13', '২১ × ১৩ = ?', 273, '', [10, -10, 20, -20]),
      calc(P(5), 'mul-367-25', '৩৬৭ × ২৫ = ?', 9175),
      calc(P(5), 'mul-502-63', '৫০২ × ৬৩ = ?', 31626),
      storyBig(P(5), 'hali', '৪টিতে ১ হালি হয়। ৫ হালিতে কতগুলো হবে?', 20, 'টি', [4, -4, 1, 5]),
      storyBig(P(5), 'week', 'তাসকিয়া প্রতিদিন ৪ ঘণ্টা করে বই পড়ে। এক সপ্তাহে সে কত ঘণ্টা বই পড়ে?', 28, ' ঘণ্টা', [4, -4, 7, -7]),
      storyBig(P(5), 'dista', 'এক দিস্তা কাগজে ২৪ তা থাকে। ১২ দিস্তায় কত তা কাগজ থাকবে?', 288, ' তা', [12, -12, 24, -24]),
      storyBig(P(5), 'books', 'একটি বইয়ে ১৩০ পৃষ্ঠা আছে। এরূপ ২৮টি বইয়ে কত পৃষ্ঠা আছে?', 3640, ' পৃষ্ঠা'),
      storyBig(P(5), 'tandra', 'তন্দ্রা চাকমা গাড়ি চালিয়ে ঘণ্টায় ৪৫ কিলোমিটার যান। একই গতিতে ৮ ঘণ্টায় তিনি কত কিলোমিটার যাবেন?', 360, ' কিমি', [45, -45, 10, 20]),
      storyBig(P(5), 'ilish', 'একটি ইলিশ মাছের দাম ৭৫০ টাকা। এরূপ ২০টি ইলিশ মাছের দাম কত?', 15000, ' টাকা', [1000, -1000, 500, -500]),
    ],
    teacherNotes: {
      bn: '১১ থেকে ২০-এর নামতা প্রতিদিন অল্প অল্প করে অনুশীলন করান। ২১ × ১৩ গুণ করতে গিয়ে ২১ × ১০ এবং ২১ × ৩ আলাদা করে যোগ করার কৌশলটি বুঝিয়ে দিন।',
      en: 'Practise multiplication tables from 11 to 20 a little each day. Show how 21 x 13 splits into 21 x 10 plus 21 x 3 before stacking columns.',
    },
  },

  // Chapter 6: ভাগ (pages 63 to 77)
  6: {
    steps: [
      {
        kind: 'read',
        title: t('ভাগ ও ভাগের সূত্র', 'Division and its rule'),
        lines: [
          'ভাজ্য ÷ ভাজক = ভাগফল (অবশিষ্ট থাকলে ভাগশেষ)।',
          'ভাজ্য = ভাজক × ভাগফল + ভাগশেষ',
          'সবসময় ভাগশেষ < ভাজক (ভাগশেষ ভাজকের চেয়ে ছোট হয়)।',
        ],
      },
      {
        kind: 'groups',
        title: t('সমান ভাগে ভাগ করি', 'Share into equal groups'),
        rounds: [
          { groups: 3, each: 4, emoji: '🍪' },
          { groups: 5, each: 3, emoji: '🍪' },
          { groups: 4, each: 6, emoji: '🍬' },
          { groups: 6, each: 8, emoji: '🍈' },
        ],
      },
      {
        kind: 'pattern',
        title: t('ভাগ ও নামতার ছক', 'Division and multiples'),
        rounds: [
          { items: [8, 16, 24, 32, 40, 48], hide: [2, 4], choices: [24, 28, 40, 42] },
          { items: [9, 18, 27, 36, 45, 54, 63], hide: [3, 5], choices: [36, 38, 54, 56] },
        ],
      },
    ],
    quiz: [
      fact(P(6), 'rem-rule', t('ভাগের ক্ষেত্রে নিচের কোনটি সঠিক?', 'Which rule is always true in division?'), 'ভাগশেষ < ভাজক', ['ভাগশেষ > ভাজক', 'ভাগশেষ = ভাজক', 'ভাজক < ভাগশেষ']),
      fact(P(6), 'dividend', t('৭) ৪৩ (৬ ও ভাগশেষ ১; এই ভাগটিতে ভাজ্য কত?', 'In 43 / 7 = 6 remainder 1, what is the dividend?'), '৪৩', ['৭', '৬', '১']),
      fact(P(6), 'rem-26-5', t('২৬ ÷ ৫ এর ক্ষেত্রে ভাগশেষ কত?', 'What is the remainder of 26 / 5?'), '১', ['৫', '২৫', '২৬']),
      calc(P(6), 'div-125-5', '১২৫ ÷ ৫ = ?', 25, '', [1, -1, 5, -5]),
      calc(P(6), 'div-64-8', '৬৪ ÷ ৮ = ?', 8, '', [1, -1, 2, -2]),
      calc(P(6), 'div-63-7', '৬৩ ÷ ৭ = ?', 9, '', [1, -1, 2, -2]),
      fact(P(6), 'div-37-5', t('৩৭ ÷ ৫ করলে ভাগফল ও ভাগশেষ কত হয়?', 'What are the quotient and remainder for 37 / 5?'), 'ভাগফল ৭, ভাগশেষ ২', ['ভাগফল ৬, ভাগশেষ ৭', 'ভাগফল ৭, ভাগশেষ ৩', 'ভাগফল ৮, ভাগশেষ ২']),
      fact(P(6), 'div-73-10', t('৭৩ ÷ ১০ করলে ভাগফল ও ভাগশেষ কত হয়?', 'What are the quotient and remainder for 73 / 10?'), 'ভাগফল ৭, ভাগশেষ ৩', ['ভাগফল ৭, ভাগশেষ ১০', 'ভাগফল ৩, ভাগশেষ ৭', 'ভাগফল ৮, ভাগশেষ ৩']),
      storyBig(P(6), 'bench5', 'একটি বেঞ্চে ৫ জন বসে। ৪৫ জনের জন্য কয়টি বেঞ্চের প্রয়োজন হবে?', 9, 'টি', [1, -1, 2, -2]),
      storyBig(P(6), 'eggs', 'নাফিদ ৪০ টাকা দিয়ে কিছু কোয়েলের ডিম কিনল। ১টি ডিমের দাম ৫ টাকা হলে সে কয়টি ডিম কিনেছে?', 8, 'টি', [1, -1, 2, -2]),
      storyBig(P(6), 'sadid', 'সাদিদ ৫৪ পৃষ্ঠার একটি বই প্রতিদিন ৬ পৃষ্ঠা করে পড়ে। বইটি শেষ করতে তার কত দিন লাগবে?', 9, ' দিন', [1, -1, 2, -2]),
      storyBig(P(6), 'bench3', 'একটি শ্রেণিতে ৪৫ জন শিক্ষার্থী আছে। প্রতি বেঞ্চে ৩ জন করে বসতে পারে। তাদের বসার জন্য কয়টি বেঞ্চের প্রয়োজন?', 15, 'টি', [1, -1, 3, -3]),
    ],
    teacherNotes: {
      bn: '১২টি বিস্কুট বা বোতাম ৩ জনকে সমানভাবে ভাগ করে দেখান। ভাগ করার পর যা অবশিষ্ট থাকে তা কেন ভাজকের চেয়ে ছোট হবে তা জিজ্ঞেস করুন এবং ভাজ্য = ভাজক × ভাগফল + ভাগশেষ দিয়ে যাচাই করান।',
      en: 'Share 12 buttons or biscuits equally among 3 people. Ask why any leftover remainder must be smaller than the divisor, and check answers with divisor x quotient + remainder.',
    },
  },

  // Chapter 7: গুণ ও ভাগের সম্পর্ক (pages 78 to 83)
  7: {
    steps: [
      {
        kind: 'groups',
        title: t('গুণ ও ভাগের বিপরীত সম্পর্ক', 'Multiplying and dividing undo each other'),
        rounds: [
          { groups: 4, each: 7, emoji: '✏️' },
          { groups: 3, each: 6, emoji: '🍎' },
          { groups: 4, each: 8, emoji: '🥭' },
        ],
      },
      {
        kind: 'pattern',
        title: t('বারবার যোগ আর বারবার বিয়োগ', 'Repeated adding and taking away'),
        rounds: [
          { items: [7, 14, 21, 28], hide: [2], choices: [21, 24, 27] },
          { items: [28, 21, 14, 7, 0], hide: [2, 4], choices: [0, 7, 14, 20] },
        ],
      },
    ],
    quiz: [
      fact(P(7), 'inv-28', t('৭ × ৪ = ২৮ হলে, ২৮ ÷ ৪ = কত?', 'If 7 x 4 = 28, what is 28 / 4?'), '৭', ['৪', '২৮', '৩২']),
      fact(P(7), 'inv-32', t('৮ × ৪ = ৩২ হলে, ৩২ ÷ ৮ = কত?', 'If 8 x 4 = 32, what is 32 / 8?'), '৪', ['৮', '৩২', '২৪']),
      calc(P(7), 'expr-18-6-7', '১৮ ÷ ৬ × ৭ = ?', 21, '', [1, -1, 7, -7]),
      calc(P(7), 'expr-42-7-8', '৪২ ÷ ৭ × ৮ = ?', 48, '', [2, -2, 6, -6]),
      calc(P(7), 'expr-15-5-3', '১৫ × ৫ ÷ ৩ = ?', 25, '', [5, -5, 1, -1]),
      calc(P(7), 'expr-72-8-10', '৭২ ÷ ৮ × ১০ = ?', 90, '', [10, -10, 5, -5]),
      storyBig(P(7), 'pencils', 'তাহসিনের ৪০টি রং পেনসিল ছিল। সে সেগুলো সমান ৫ ভাগে ভাগ করে রাতুলকে ২ ভাগ দিল। রাতুল কয়টি পেনসিল পেল?', 16, 'টি', [2, -2, 4, -4]),
      storyBig(P(7), 'notes500', '৫০০ টাকার ৩টি নোট ১৫ জনের মধ্যে সমানভাবে ভাগ করে দিলে প্রত্যেকে কত টাকা পাবে?', 100, ' টাকা', [10, -10, 20, -20]),
      storyBig(P(7), 'charity', '৬৩ জন বন্ধু ৫০ টাকা হারে চাঁদা তুলে ৯টি পরিবারের মধ্যে সমানভাবে দিলে প্রতি পরিবার কত টাকা পাবে?', 350, ' টাকা', [50, -50, 10, -10]),
      storyBig(P(7), 'ribbon', 'হেলেন ১০৪ মিটার লম্বা ফিতার ১৩ ভাগের ৫ ভাগ ভাই রিফাতকে দিল। রিফাত কত মিটার ফিতা পেল?', 40, ' মিটার', [5, -5, 8, -8]),
    ],
    teacherNotes: {
      bn: '৭ × ৪ = ২৮ থেকে দুটি ভাগ (২৮ ÷ ৪ = ৭ এবং ২৮ ÷ ৭ = ৪) লিখে দেখান। এক লাইনে গুণ ও ভাগ থাকলে বাম দিক থেকে একে একে হিসাব করতে বলুন।',
      en: 'Show how 7 x 4 = 28 gives two division facts (28 / 4 = 7 and 28 / 7 = 4). When multiplication and division appear together, work from left to right.',
    },
  },

  // Chapter 8: যোগ, বিয়োগ, গুণ ও ভাগসংক্রান্ত সমস্যা (pages 84 to 90)
  8: {
    steps: [
      {
        kind: 'addTake',
        title: t('ধাপে ধাপে সমস্যার সমাধান', 'Solve step by step'),
        rounds: [
          { a: 100, b: 150, op: '+', story: t('৫টি পেনসিলের দাম ১০০ টাকা এবং ১টি ছবি আঁকার খাতার দাম ১৫০ টাকা। মোট কত টাকা লাগবে?', '5 pencils cost 100 taka and 1 drawing book costs 150 taka. How much altogether?') },
          { a: 150, b: 60, op: '+', story: t('বাবার কাছ থেকে ১৫০ টাকা ও মায়ের কাছ থেকে ৬০ টাকা নিলে মোট কত টাকা হবে?', '150 taka from father and 60 taka from mother make how much?') },
          { a: 95, b: 60, op: '-', story: t('১টি বই ও ৩টি কলমের দাম একত্রে ৯৫ টাকা। ৩টি কলমের দাম ৬০ টাকা হলে বইটির দাম কত?', '1 book and 3 pens cost 95 taka. If 3 pens cost 60 taka, how much is the book?') },
        ],
      },
      {
        kind: 'groups',
        title: t('মোট বের করি', 'Find the total'),
        rounds: [
          { groups: 5, each: 4, emoji: '🍫' },
          { groups: 6, each: 8, emoji: '🥭' },
        ],
      },
    ],
    quiz: [
      storyBig(P(8), 'pencil-book', '১টি পেনসিলের দাম ২০ টাকা ও ১টি ছবি আঁকার খাতার দাম ১৫০ টাকা। ৫টি পেনসিল ও ১টি খাতা কিনতে কত টাকা লাগবে?', 250, ' টাকা'),
      storyBig(P(8), 'mango-share', 'নাহিদ ৩০টি আম পেড়ে ১০টি রেখে বাকি আমগুলো ৫ জন বন্ধুর মধ্যে সমানভাবে ভাগ করে দিল। প্রত্যেক বন্ধু কয়টি আম পেল?', 4, 'টি', [1, -1, 2, 6]),
      storyBig(P(8), 'parents', 'তুমি বাবার কাছ থেকে ১৫০ টাকা ও মায়ের কাছ থেকে ৬০ টাকা নিয়ে ৩ জন বন্ধুকে সমানভাবে ভাগ করে দিলে। প্রত্যেকে কত টাকা পেল?', 70, ' টাকা', [10, -10, 20, -20]),
      storyBig(P(8), '3p-1b', '১টি পেনসিলের দাম ২০ টাকা ও ১টি খাতার দাম ৩০ টাকা। ৩টি পেনসিল ও ১টি খাতার দাম কত?', 90, ' টাকা', [10, -10, 20, -20]),
      storyBig(P(8), 'eggs-dozen', '১ ডজন (১২টি) ডিমের দাম ১২০ টাকা হলে ৪টি ডিমের দাম কত?', 40, ' টাকা', [10, -10, 8, -8]),
      fact(P(8), 'expr-mangoes', t('৬টি গাছের প্রতিটি থেকে ৮টি করে আম পেড়ে ৪ জনের মধ্যে সমানভাবে ভাগ করে দিলে প্রত্যেকে কয়টি আম পাবে? কোনটি সঠিক?', 'Which expression finds mangoes per person if 8 mangoes are picked from each of 6 trees and shared among 4?'), '৬ × ৮ ÷ ৪', ['৬ ÷ ৪ × ৮', '৮ ÷ ৪ × ৬', '৬ + ৮ ÷ ৪']),
      fact(P(8), 'expr-choco', t('রাইসা ৫ বন্ধুকে ৪টি করে চকলেট ভাগ করে দিয়ে ২টি নিজের জন্য রাখল। মোট চকলেট কত ছিল?', 'Which expression gives Raisa’s total chocolates after giving 4 each to 5 friends and keeping 2?'), '৪ × ৫ + ২', ['৫ ÷ ৪ × ২', '৪ × ৫ × ২', '৪ + ৫ + ২']),
      storyBig(P(8), '5p-5b', '১টি পেনসিলের দাম ২০ টাকা ও ৫টি খাতার দাম ১৫০ টাকা। ৫টি পেনসিল ও ৫টি খাতা কিনতে কত টাকা লাগবে?', 250, ' টাকা'),
      storyBig(P(8), 'book-3pens', '১টি বই ও ৩টি কলমের মূল্য একত্রে ৯৫ টাকা। একটি কলমের মূল্য ২০ টাকা হলে একটি বইয়ের মূল্য কত?', 35, ' টাকা', [5, -5, 10, -10]),
      storyBig(P(8), 'choco-count', 'রাইসা ৫ বন্ধুকে ৪টি করে চকলেট দিয়ে ২টি নিজের জন্য রাখল। তার কাছে মোট কয়টি চকলেট ছিল?', 22, 'টি', [1, -1, 2, -2]),
    ],
    teacherNotes: {
      bn: 'অঙ্কের গল্প দুইবার পড়ে শিশুকে বলতে বলুন: আগে কী বের করতে হবে? প্রথমে একটির দাম বা মোট সংখ্যা বের করে পরে যোগ, বিয়োগ বা ভাগ করতে শেখান।',
      en: 'Read each word problem twice and ask what must be found first: find the cost of several items or the total amount before adding, subtracting or dividing.',
    },
  },

  // Chapter 9: ভগ্নাংশ (pages 91 to 106)
  9: {
    steps: [
      {
        kind: 'read',
        title: t('ভগ্নাংশের ধারণা: লব ও হর', 'Fractions: numerator and denominator'),
        lines: [
          'একটি পূর্ণ বস্তুকে সমান ভাগে ভাগ করলে প্রতিটি অংশকে ভগ্নাংশ বলে। যেমন: ১/২ (অর্ধেক), ১/৩ (এক তৃতীয়াংশ), ১/৪ (এক চতুর্থাংশ)।',
          'ভগ্নাংশের উপরের সংখ্যাটি লব এবং নিচের সংখ্যাটি হর।',
          'হর একই হলে যার লব বড়, সেই ভগ্নাংশটি বড়। লব ও হর সমান হলে মান ১ হয় (যেমন ৪/৪ = ১)।',
          'লব ও হরকে একই সংখ্যা দিয়ে গুণ করলে সমতুল ভগ্নাংশ পাওয়া যায়। যেমন: ১/২ = ২/৪ = ৩/৬।',
        ],
      },
      {
        kind: 'bond',
        title: t('ভগ্নাংশের অংশ মিলিয়ে পূর্ণ ১', 'Parts that make one whole'),
        rounds: [
          { whole: 4, parts: [1, 3], hide: 'right' },
          { whole: 5, parts: [3, 2], hide: 'whole' },
          { whole: 8, parts: [5, 3], hide: 'left' },
          { whole: 9, parts: [7, 2], hide: 'right' },
        ],
      },
      {
        kind: 'sign',
        title: t('একই হর হলে লব তুলনা করি', 'Compare numerators when denominators match'),
        rounds: [
          { a: 5, b: 4, emoji: '🍰' },
          { a: 1, b: 3, emoji: '🍕' },
          { a: 7, b: 7, emoji: '🍫' },
          { a: 6, b: 5, emoji: '🎀' },
        ],
      },
    ],
    quiz: [
      fact(P(9), 'half', t('একটি কাগজকে সমান দুই ভাগ করলে প্রতিটি ভাগকে কী বলে?', 'If a paper is cut into 2 equal parts, what is each part?'), '১/২ বা অর্ধেক', ['১/৪ বা এক চতুর্থাংশ', '১/৩ বা এক তৃতীয়াংশ', '২/১']),
      fact(P(9), 'four-quarters', t('চারটি ১/৪ একত্রে রাখলে কত তৈরি হয়?', 'What do four 1/4 pieces make together?'), '১', ['১/৪', '২', '৪']),
      fact(P(9), 'numerator', t('৩/৪ ভগ্নাংশে লব কোনটি?', 'In the fraction 3/4, which number is the numerator?'), '৩', ['৪', '৭', '১']),
      fact(P(9), 'denominator', t('৫/৮ ভগ্নাংশে হর কোনটি?', 'In the fraction 5/8, which number is the denominator?'), '৮', ['৫', '৩', '১৩']),
      fact(P(9), 'equiv-half', t('১/২-এর সমতুল ভগ্নাংশ কোনটি?', 'Which fraction is equivalent to 1/2?'), '২/৪', ['২/৩', '৩/৪', '১/৪']),
      fact(P(9), 'equiv-pair', t('নিচের কোন জোড়াটি সমতুল ভগ্নাংশ?', 'Which pair of fractions are equivalent?'), '২/৭ ও ৬/২১', ['২/৫ ও ৩/১০', '৩/৮ ও ৫/১২', '১/৩ ও ২/৫']),
      fact(P(9), 'add-3-7', t('৩/৭ + ২/৭ = কত?', 'What is 3/7 + 2/7?'), '৫/৭', ['৫/১৪', '১/৭', '৬/৭']),
      fact(P(9), 'add-ribbon', t('রিয়া ১/৫ মিটার এবং লিয়া ৩/৫ মিটার ফিতা কিনল। তারা একত্রে কত মিটার ফিতা কিনল?', 'Riya bought 1/5 m and Liya bought 3/5 m of ribbon. How much altogether?'), '৪/৫ মিটার', ['৪/১০ মিটার', '২/৫ মিটার', '৩/৫ মিটার']),
      fact(P(9), 'add-home', t('মনির বাড়ি বিদ্যালয় থেকে ৭/১০ কিমি উত্তরে ও ফাহিমের বাড়ি ৩/১০ কিমি দক্ষিণে। তাদের বাড়ির দূরত্ব কত?', 'Moni lives 7/10 km north of school and Fahim lives 3/10 km south. How far apart are their homes?'), '১০/১০ বা ১ কিমি', ['৪/১০ কিমি', '১০/২০ কিমি', '৭/১০ কিমি']),
      fact(P(9), 'sub-7-8', t('৭/৮ − ২/৮ = কত?', 'What is 7/8 - 2/8?'), '৫/৮', ['৫/১৬', '৯/৮', '৩/৮']),
      fact(P(9), 'sub-1-3-8', t('১ − ৩/৮ = কত?', 'What is 1 - 3/8?'), '৫/৮', ['৩/৮', '২/৮', '৮/৮']),
      fact(P(9), 'story-cake', t('একটি কেকের ৪/৭ অংশ রেজাকে এবং ৩/৭ অংশ রনিকে দেওয়া হলো। রেজাকে রনি অপেক্ষা কত অংশ বেশি দেওয়া হলো?', 'Reza got 4/7 of a cake and Roni got 3/7. How much more did Reza get?'), '১/৭ অংশ', ['৭/৭ অংশ', '২/৭ অংশ', '৩/৭ অংশ']),
    ],
    teacherNotes: {
      bn: 'কাগজ বা রুটি সমান ২, ৩ ও ৪ ভাগে ভাঁজ করে কেটে দেখান যেন শিশু বোঝে সব ভাগ সমান হতে হয়। সমতুল ভগ্নাংশ বোঝাতে ১/২ ও ২/৪ কাগজের একই অংশ ঢেকে রাখে তা দেখান।',
      en: 'Fold paper into 2, 3 and 4 equal parts so the child sees fractions require equal shares. Lay a 1/2 strip beside two 1/4 strips to show equivalent fractions.',
    },
  },

  // Chapter 10: বাংলাদেশি মুদ্রা (pages 107 to 117)
  10: {
    steps: [
      {
        kind: 'money',
        title: t('কয়েন ও নোট দিয়ে মূল্য পরিশোধ', 'Pay with taka coins and notes'),
        rounds: [
          { target: 65, use: [2, 5, 10, 20, 50] },
          { target: 175, use: [5, 20, 50, 100] },
          { target: 320, use: [20, 50, 100, 200] },
          { target: 1000, use: [100, 200, 500] },
        ],
      },
      {
        kind: 'addTake',
        title: t('টাকার যোগ ও বিয়োগ', 'Add and subtract taka'),
        rounds: [
          { a: 150, b: 67, op: '+' },
          { a: 100, b: 78, op: '-' },
          { a: 82, b: 65, op: '+' },
        ],
      },
    ],
    quiz: [
      fact(P(10), 'poysha-100', t('১ টাকা সমান কত পয়সা?', 'How many poysha make 1 taka?'), '১০০ পয়সা', ['১০ পয়সা', '৫০ পয়সা', '১০০০ পয়সা']),
      fact(P(10), 'poysha-sum', t('১০ পয়সা + ২৫ পয়সা + ২৫ পয়সা + ৫০ পয়সা = কত?', 'What do 10 + 25 + 25 + 50 poysha make?'), '১ টাকা ১০ পয়সা', ['১ টাকা', '১১০ টাকা', '৯০ পয়সা']),
      fact(P(10), 'ex-5-20', t('৫ টাকার ২০টি নোট সমান কত টাকা?', 'How many taka are twenty 5-taka notes?'), '১০০ টাকা', ['৫০ টাকা', '২০০ টাকা', '২৫ টাকা']),
      fact(P(10), 'ex-10-200', t('১০ টাকার কয়টি নোটে ২০০ টাকা হয়?', 'How many 10-taka notes make 200 taka?'), '২০টি', ['১০টি', '৫০টি', '৫টি']),
      fact(P(10), 'ex-500-2', t('৫০০ টাকার ২টি নোট কোন নোটের সমমূল্যের?', 'Two 500-taka notes equal which single note?'), '১০০০ টাকা', ['২০০ টাকা', '৫০০ টাকা', '১০০ টাকা']),
      fact(P(10), 'add-1', t('১৫০ টাকা ৬৫ পয়সা + ৬৭ টাকা ৮৩ পয়সা = কত?', '150 taka 65 poysha + 67 taka 83 poysha = ?'), tp(218, 48), [tp(217, 48), tp(218, 84), tp(217, 148)]),
      fact(P(10), 'add-2', t('৪৫ টাকা ৭৫ পয়সা + ৩৫ টাকা ৮০ পয়সা = কত?', '45 taka 75 poysha + 35 taka 80 poysha = ?'), tp(81, 55), [tp(80, 55), tp(81, 45), tp(79, 55)]),
      fact(P(10), 'sub-1', t('৩৭ টাকা ২০ পয়সা − ২১ টাকা ৭০ পয়সা = কত?', '37 taka 20 poysha - 21 taka 70 poysha = ?'), tp(15, 50), [tp(16, 50), tp(15, 70), tp(16, 20)]),
      fact(P(10), 'story-usha', t('উষার ৬৫ টাকা ৭৫ পয়সা ছিল। তার মা তাকে আরও ৮২ টাকা ৭৫ পয়সা দিলেন। এখন উষার কত টাকা হলো?', 'Usha had 65 taka 75 poysha and her mother gave 82 taka 75 poysha more. How much now?'), tp(148, 50), [tp(147, 50), tp(148, 25), tp(147, 150)]),
      fact(P(10), 'story-jubayer', t('জুবায়ের ৭৮ টাকা ২৫ পয়সা দিয়ে একটি খেলনা কিনে দোকানদারকে ১০০ টাকা দিল। দোকানদার তাকে কত টাকা ফেরত দেবে?', 'Jubayer bought a toy for 78 taka 25 poysha and gave 100 taka. What change should he get?'), tp(21, 75), [tp(22, 75), tp(21, 25), tp(22, 25)]),
    ],
    teacherNotes: {
      bn: '১০০ পয়সায় ১ টাকা হয় তা বুঝিয়ে দিন, যাতে যোগে ১০০ পয়সার বেশি হলে ১ টাকা হাতে রাখা যায় এবং বিয়োগে পয়সা কম পড়লে ১ টাকা ভেঙে ১০০ পয়সা নেওয়া যায়।',
      en: 'Remind the child that 100 poysha = 1 taka, so adding over 100 poysha carries 1 taka, and subtracting when poysha are short borrows 1 taka as 100 poysha.',
    },
  },

  // Chapter 11: পরিমাপ (pages 118 to 132)
  11: {
    steps: [
      {
        kind: 'read',
        title: t('পরিমাপের একক ও সম্পর্ক', 'Units of measurement'),
        lines: [
          'দৈর্ঘ্য: ১ সেন্টিমিটার (সেমি) = ১০ মিলিমিটার (মিমি), ১ মিটার = ১০০ সেমি, ১ কিলোমিটার (কিমি) = ১০০০ মিটার।',
          'ওজন: ১ কিলোগ্রাম (কেজি) = ১০০০ গ্রাম। আদর্শ বাটখারা: ৫ গ্রাম, ১০ গ্রাম, ২০ গ্রাম, ৫০ গ্রাম, ১০০ গ্রাম, ২০০ গ্রাম, ৫০০ গ্রাম, ১ কেজি।',
          'সময়: ৬০ সেকেন্ড = ১ মিনিট, ৬০ মিনিট = ১ ঘণ্টা, ২৪ ঘণ্টা = ১ দিন।',
        ],
      },
      {
        kind: 'measure',
        title: t('দৈর্ঘ্য ও ওজন তুলনা করি', 'Measure length and weight'),
        rounds: [
          { type: 'length', emoji: '✏️', units: 4, unit: t('সেমি', 'cm') },
          { type: 'length', emoji: '📏', units: 8, unit: t('সেমি', 'cm') },
          { type: 'weigh', left: '🍍', right: '🍌', heavier: 'left' },
          { type: 'weigh', left: '🍅', right: '🍐', heavier: 'right' },
        ],
      },
      {
        kind: 'clock',
        title: t('ঘড়ি দেখি ও কাঁটা বসাই', 'Read and set the clock'),
        rounds: [
          { h: 9, mode: 'read' },
          { h: 10, m: 30, mode: 'read' },
          { h: 12, m: 30, mode: 'read' },
          { h: 6, mode: 'set' },
          { h: 3, mode: 'set' },
        ],
      },
    ],
    quiz: [
      fact(P(11), 'unit-nib', t('একটি কলমের নিপ পরিমাপ করতে কোন এককটি ব্যবহার সুবিধাজনক?', 'Which unit is best for measuring the tip of a pen?'), 'মিলিমিটার', ['কিলোমিটার', 'মিটার', 'সেন্টিমিটার']),
      fact(P(11), 'cm-to-mm', t('৪ সেন্টিমিটার = কত মিলিমিটার?', '4 centimetres = how many millimetres?'), '৪০ মিলিমিটার', ['৪০০ মিলিমিটার', '৪ মিলিমিটার', '১৪ মিলিমিটার']),
      fact(P(11), 'km-to-m', t('৭ কিলোমিটারকে মিটারে প্রকাশ করলে কত হবে?', 'What is 7 kilometres in metres?'), '৭০০০ মিটার', ['৭০০ মিটার', '৭০ মিটার', '১৭০০ মিটার']),
      fact(P(11), '5km-320m', t('৫ কিলোমিটার ৩২০ মিটার = কত মিটার?', '5 kilometres 320 metres = how many metres?'), '৫৩২০ মিটার', ['৫০৩২০ মিটার', '৮২০ মিটার', '৫৩২ মিটার']),
      fact(P(11), 'kg-to-g', t('নিচের কোনটি সঠিক?', 'Which statement is correct?'), '১ কিলোগ্রাম = ১০০০ গ্রাম', ['১ কিলোগ্রাম = ১০০ গ্রাম', '১ কিলোগ্রাম = ১০ গ্রাম', '১ কিলোগ্রাম = ১০০০০ গ্রাম']),
      fact(P(11), '9000g', t('৯০০০ গ্রাম = কত কিলোগ্রাম?', '9000 grams = how many kilograms?'), '৯ কিলোগ্রাম', ['৯০ কিলোগ্রাম', '৯০০ কিলোগ্রাম', '৯০ গ্রাম']),
      fact(P(11), 'weights-3220', t('৩ কেজি ২২০ গ্রাম ওজন মাপতে কোন আদর্শ বাটখারাগুলো লাগবে?', 'Which standard weights measure 3 kg 220 g?'), '১ কেজি + ২ কেজি + ২০০ গ্রাম + ২০ গ্রাম', ['৩ কেজি + ২২০ গ্রাম', '২ কেজি + ১০০ গ্রাম + ২০ গ্রাম', '১ কেজি + ২০০ গ্রাম + ২০ গ্রাম']),
      calc(P(11), 'min-to-sec', '৫ মিনিটে কত সেকেন্ড হয়?', 300, ' সেকেন্ড', [60, -60, 50, -50]),
      fact(P(11), 'clock-day', t('একদিনে একটি ঘড়ির মিনিটের কাঁটা সম্পূর্ণভাবে কতবার ঘোরে?', 'How many full turns does the minute hand make in one day?'), '২৪ বার', ['১২ বার', '৬০ বার', '২ বার']),
      fact(P(11), 'story-dipu', t('দিপু ৩:২০-এ রওনা দিয়ে ৩০ মিনিট পর বইমেলায় পৌঁছায়। সে কয়টায় বইমেলায় পৌঁছাবে?', 'Dipu leaves at 3:20 and arrives 30 minutes later. What time does he arrive?'), '৩:৫০-এ', ['৩:৩০-এ', '৪:২০-এ', '২:৫০-এ']),
      fact(P(11), 'story-mita', t('মিতার বিদ্যালয়ে যেতে ২০ মিনিট লাগে। সে ৮:২৫-এ বিদ্যালয়ে পৌঁছালে কোন সময়ে বাড়ি থেকে রওনা দিয়েছিল?', 'Mita takes 20 minutes to reach school. If she arrives at 8:25, when did she leave home?'), '৮:০৫-এ', ['৮:৪৫-এ', '৮:১৫-এ', '৭:৫৫-এ']),
      fact(P(11), 'story-rain', t('সকাল ১১:০০ টায় বৃষ্টি শুরু হয়ে দুপুর ১২:৩০ টায় থেমেছিল। কতক্ষণ বৃষ্টি হয়েছিল?', 'Rain started at 11:00 am and stopped at 12:30 pm. How long did it rain?'), '১ ঘণ্টা ৩০ মিনিট', ['২ ঘণ্টা ৩০ মিনিট', '১ ঘণ্টা', '৩০ মিনিট']),
    ],
    teacherNotes: {
      bn: 'সেন্টিমিটার স্কেলে ছোট দাগগুলো (মিলিমিটার) গুনে পেনসিল বা রাবার মাপান। রান্নাঘরের বা বাজারের ওজনের সঙ্গে কেজি ও গ্রাম মিলিয়ে বলুন এবং ঘড়ির কাঁটা ঘুরিয়ে মিনিট গোনা অনুশীলন করান।',
      en: 'Count the small millimetre marks on a ruler while measuring a pencil. Connect grams and kilograms to kitchen packs, and practise counting minutes around the clock face.',
    },
  },

  // Chapter 12: জ্যামিতি (pages 133 to 148)
  12: {
    steps: [
      {
        kind: 'read',
        title: t('বিন্দু, রেখা, কোণ ও চতুর্ভুজ', 'Points, lines, angles and quadrilaterals'),
        lines: [
          'বিন্দুর দৈর্ঘ্য, প্রস্থ বা উচ্চতা নেই, কেবল অবস্থান রয়েছে।',
          'দুইটি রেখার মিলিত বিন্দুতে (শীর্ষ বিন্দু) কোণ তৈরি হয়।',
          'কাগজ আড়াআড়ি দুবার ভাঁজ করলে এক সমকোণ হয়। দুটি সমকোণ মিলে এক সরল কোণ হয়।',
          'সমকোণের চেয়ে ছোট কোণ সূক্ষ্মকোণ এবং সমকোণের চেয়ে বড় কোণ স্থূলকোণ।',
          'যে চতুর্ভুজের ৪টি কোণই সমকোণ তা আয়ত; আর যে আয়তের ৪ বাহুর দৈর্ঘ্য সমান তা বর্গ।',
        ],
      },
      {
        kind: 'shapes',
        title: t('আকৃতি খুঁজে বের করি', 'Find the shapes'),
        rounds: [
          { target: 'four', items: ['four', { emoji: '📕', shape: 'four' }, 'three', 'round', { emoji: '🖼️', shape: 'four' }, { emoji: '⚽', shape: 'round' }, 'four', 'three'] },
          { target: 'three', items: ['three', { emoji: '📐', shape: 'three' }, 'four', 'round', { emoji: '🍕', shape: 'three' }, { emoji: '🎲', shape: 'four' }, 'three', 'round'] },
          { target: 'round', items: ['round', { emoji: '🪙', shape: 'round' }, 'four', 'three', { emoji: '🏀', shape: 'round' }, { emoji: '🧱', shape: 'four' }, 'round', 'three'] },
        ],
      },
      {
        kind: 'pattern',
        title: t('জ্যামিতিক প্যাটার্ন সম্পূর্ণ করি', 'Complete the shape pattern'),
        rounds: [
          { items: ['🟦', '🔺', '🟦', '🔺', '🟦', '🔺'], hide: [3, 5], choices: ['🟦', '🔺', '⚪'] },
          { items: ['🔺', '⚪', '🔺', '⚪', '⚪', '🔺', '⚪', '⚪'], hide: [4, 7], choices: ['🔺', '⚪', '🟦'] },
          { items: ['⬇️', '➡️', '⬇️', '➡️', '⬇️', '➡️'], hide: [3, 5], choices: ['⬇️', '➡️', '⬆️'] },
        ],
      },
    ],
    quiz: [
      fact(P(12), 'point', t('যার দৈর্ঘ্য, প্রস্থ বা উচ্চতা নেই, কেবল অবস্থান রয়েছে তাকে কী বলে?', 'What has only position and no length, width or height?'), 'বিন্দু', ['রেখা', 'তল', 'কোণ']),
      fact(P(12), 'straight-line', t('নিচের কোনটিকে সরলরেখার উদাহরণ হিসেবে ব্যবহার করা যায়?', 'Which can be used as an example of a straight line?'), 'একটি টেবিলের প্রান্ত', ['একটি গোলকের পৃষ্ঠ', 'একটি আঁকাবাঁকা রাস্তা', 'একটি বলের পৃষ্ঠ']),
      fact(P(12), 'ball-surface', t('একটি বলের তল কেমন?', 'What kind of surface does a ball have?'), 'বক্রতল', ['সমতল', 'শীর্ষবিন্দু', 'সরলরেখা']),
      fact(P(12), 'straight-angle', t('একটি সরলকোণ কী দিয়ে গঠিত হয়?', 'How is a straight angle formed?'), 'দুটি সমকোণ দিয়ে', ['দুটি সূক্ষ্মকোণ দিয়ে', 'দুটি স্থূলকোণ দিয়ে', 'একটি সমকোণ ও একটি স্থূলকোণ দিয়ে']),
      fact(P(12), 'acute', t('এক সমকোণের চেয়ে ছোট কোণকে কী বলে?', 'What is an angle smaller than a right angle called?'), 'সূক্ষ্মকোণ', ['স্থূলকোণ', 'সরল কোণ', 'সমকোণ']),
      fact(P(12), 'obtuse', t('এক সমকোণের চেয়ে বড় কোণকে কী বলে?', 'What is an angle greater than a right angle called?'), 'স্থূলকোণ', ['সূক্ষ্মকোণ', 'সমকোণ', 'বিন্দু']),
      fact(P(12), 'cross-lines', t('দুটি সরলরেখা পরস্পরকে সমকোণে অতিক্রম করলে কী হয়?', 'What happens when two straight lines cross at a right angle?'), 'চারটি সমকোণ গঠিত হয়', ['একটি স্থূলকোণ গঠিত হয়', 'একটি সরলরেখা তৈরি হয়', 'দুটি সূক্ষ্মকোণ গঠিত হয়']),
      fact(P(12), 'rect-cond', t('আয়তের ক্ষেত্রে নিচের কোন শর্তটি আবশ্যিক?', 'Which condition is required for a rectangle?'), 'চারটি কোণ সমকোণ', ['চারটি সমান বাহু', 'ভিন্ন দৈর্ঘ্যের চারটি বাহু', 'শুধু একটি কোণ সমকোণ']),
      fact(P(12), 'square-cond', t('একটি চতুর্ভুজকে কখন বর্গ বলতে পারি?', 'When can a quadrilateral be called a square?'), 'চারটি কোণ সমকোণ ও চারটি বাহু সমান হলে', ['শুধু দুটি বাহু সমান হলে', 'চারটি কোণ ভিন্ন হলে', 'তিনটি বাহু থাকলে']),
      fact(P(12), 'all-squares', t('নিচের কোন কথাটি সত্য?', 'Which statement is true?'), 'সকল বর্গই আয়ত', ['সকল আয়তই বর্গ', 'ত্রিভুজের ৪টি বাহু থাকে', 'বৃত্তের ৩টি কোণ থাকে']),
      fact(P(12), 'robot-turns', t('শুধু সমকোণে ঘুরতে পারে এমন একটি রোবট আয়তক্ষেত্রের চারপাশ ঘুরে শুরুতে ফিরতে কতটি বাঁক ঘুরবে?', 'How many right-angle turns does a robot make walking once around a rectangle?'), '৪টি', ['২টি', '৩টি', '৫টি']),
      fact(P(12), 'not-pattern', t('নিচের কোনটি প্যাটার্ন নয়?', 'Which of these is not a pattern?'), 'এলোমেলো বিন্দু', ['মৌচাকের গঠন', 'বর্গাকার টাইলসের দেয়াল', 'একটি দাবার ছক']),
    ],
    teacherNotes: {
      bn: 'যেকোনো কাগজ মাঝ বরাবর এবং আবার আড়াআড়ি ভাঁজ করে এক সমকোণ বানিয়ে দেখান; ঘরের টেবিল, বই আর দরজার কোণা ওই কাগজের কোণার সঙ্গে মিলিয়ে সমকোণ, সূক্ষ্মকোণ ও স্থূলকোণ চেনান।',
      en: 'Fold any scrap paper twice to make a right-angle tester (p. 137), then compare it against book corners, scissors and doors to spot right, acute and obtuse angles.',
    },
  },

  // Chapter 13: উপাত্ত সংগ্রহ ও বিন্যস্তকরণ (pages 149 to 155)
  13: {
    steps: [
      {
        kind: 'tally',
        title: t('ট্যালি চিহ্নে উপাত্ত সাজাই', 'Sort data with tally marks'),
        items: ['🚂', '🎠', '🚂', '✈️', '🚂', '🎠', '🚂', '🎡', '🚂', '✈️', '🚂', '🎠'],
        ask: 'most',
      },
      {
        kind: 'tally',
        title: t('সবচেয়ে কম কোনটি?', 'Which has the fewest?'),
        items: ['🐟', '🦐', '🐟', '🐡', '🦐', '🐟', '🦐', '🐟', '🐡', '🦐', '🐟'],
        ask: 'fewest',
      },
    ],
    quiz: [
      fact(P(13), 'tally-5', t('ট্যালি চিহ্নে ৫ কীভাবে লেখা হয়?', 'How is 5 written using tally marks?'), '৪টি খাড়া দাগের উপর ১টি আড়াআড়ি দাগ', ['৫টি দাগ পাশাপাশি', '৩টি দাগের উপর ২টি দাগ', 'একটি গোল দাগ']),
      calc(P(13), 'picto-10x5', 'চিত্রলেখ-এ প্রতিটি প্রতীক = ১০টি বই হলে ৫টি প্রতীক কতটি বই বোঝায়?', 50, 'টি', [10, -10, 5, -5]),
      calc(P(13), 'picto-car-scale', 'শিক্ষার্থীরা ৮টি গাড়ি দেখেছে এবং চিত্রলেখ-এ ৪টি প্রতীক আঁকা হয়েছে। প্রতিটি প্রতীক = কয়টি যানবাহন?', 2, 'টি', [1, 2, 4, 6]),
      calc(P(13), 'picto-ilish-total', 'প্রতিটি তারা = ৪ জন শিক্ষার্থী। ইলিশ মাছের ঘরে ৪টি তারা থাকলে মোট কতজন ইলিশ পছন্দ করে?', 16, ' জন', [4, -4, 2, -2]),
      calc(P(13), 'picto-ilish-girls', '১৬ জন শিক্ষার্থীর মধ্যে ৯ জন ছেলে ইলিশ পছন্দ করে। কতজন মেয়ে ইলিশ মাছ পছন্দ করে?', 7, ' জন', [1, -1, 2, -2]),
      calc(P(13), 'picto-chingri-boys', 'প্রতিটি তারা = ৪ জন। চিংড়ির ঘরে ৬টি তারা আছে এবং ১২ জন মেয়ে চিংড়ি পছন্দ করে। কতজন ছেলে চিংড়ি পছন্দ করে?', 12, ' জন', [4, -4, 2, -2]),
      calc(P(13), 'picto-rui-diff', 'রুই মাছের ঘরে ৩টি তারা (প্রতিটি = ৪ জন)। ৪ জন ছেলে রুই পছন্দ করলে ছেলের চেয়ে কতজন বেশি মেয়ে রুই পছন্দ করে?', 4, ' জন', [1, -1, 2, 8]),
      fact(P(13), 'lib-30', t('প্রতিটি চিহ্ন = ১০টি বই। বাংলা ৩টি, গণিত ৫টি, ইংরেজি ৪টি, সামাজিক বিজ্ঞান ২টি চিহ্ন। কোন বইয়ের সংখ্যা ৩০টি?', 'Each mark = 10 books: Bangla 3, Math 5, English 4, Social Science 2. Which has 30 books?'), 'বাংলা', ['গণিত', 'ইংরেজি', 'সামাজিক বিজ্ঞান']),
      fact(P(13), 'lib-most', t('বাংলা ৩০টি, গণিত ৫০টি, ইংরেজি ৪০টি ও সামাজিক বিজ্ঞান ২০টি বই। সবচেয়ে বেশি সংখ্যক বই কোনটি?', 'Bangla 30, Math 50, English 40, Social Science 20. Which book has the most?'), 'গণিত', ['ইংরেজি', 'বাংলা', 'সামাজিক বিজ্ঞান']),
      calc(P(13), 'lib-total', 'বাংলা ৩০টি, গণিত ৫০টি, ইংরেজি ৪০টি ও সামাজিক বিজ্ঞান ২০টি বই। মোট বইয়ের সংখ্যা কত?', 140, 'টি', [10, -10, 20, -20]),
    ],
    teacherNotes: {
      bn: 'বাড়ির জিনিস (চামচ, বাটি, গ্লাস) বা জানালা দিয়ে দেখা গাড়ি ট্যালি চিহ্নে গুনতে দিন। তারপর ১টি ছবি বা তারা সমান ২ বা ৫ ধরে একটি ছোট চিত্রলেখ এঁকে প্রশ্ন জিজ্ঞেস করুন।',
      en: 'Count spoons, cups or passing vehicles using tally marks, then draw a small pictograph where 1 symbol stands for 2 or 5 items and ask comparison questions.',
    },
  },
}
