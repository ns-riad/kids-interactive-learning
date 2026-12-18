/**
 * Class 4 Primary Mathematics (প্রাথমিক গণিত, চতুর্থ শ্রেণি), 2026 edition.
 * Interactive steps, chapter-specific quizzes and bilingual parent notes for all 11 chapters.
 */
import { Q, say } from '../build'
import { B, fact, near } from '../mathGen'
import type { Bi } from '../../../lib/types'
import type { LessonContent } from '../types'

const P = (no: number) => `c4-math:${no}`
const t = (bn: string, en: string): Bi => ({ bn, en })

/** Story or calculation problem with numbers formatted in Bangla. */
const storyBig = (p: string, key: string, text: string, answer: number, unit = '', deltas = [10, -10, 100, -100, 5, -5, 1, -1]) => {
  const fmt = (x: number) => `${B(x)}${unit}`
  const wrong = near(answer, 0, 500000, deltas)
  return Q(p, `story-${key}`, t('উত্তর কত?', 'What is the answer?'), [fmt(answer), ...wrong.map(fmt)], {
    show: { text },
    say: say(text),
  })
}

export const c4MathLessons: Record<number, LessonContent> = {
  // Chapter 1: সংখ্যা ও স্থানীয় মান (pages 1 to 22)
  1: {
    steps: [
      {
        kind: 'placeValue',
        title: t('শতক, দশক ও একক গড়ি', 'Build hundreds, tens and ones'),
        rounds: [
          { n: 841, mode: 'build' },
          { n: 509, mode: 'build' },
          { n: 760, mode: 'build' },
          { n: 932, mode: 'build' },
        ],
      },
      {
        kind: 'sign',
        title: t('সংখ্যা তুলনা করি', 'Compare numbers'),
        rounds: [
          { a: 943, b: 743, blocks: true },
          { a: 805, b: 850, blocks: true },
          { a: 639, b: 639, blocks: true },
          { a: 888, b: 878, blocks: true },
        ],
      },
      {
        kind: 'pattern',
        title: t('সংখ্যার প্যাটার্ন', 'Number patterns'),
        rounds: [
          { items: [9, 18, 27, 36, 45, 54], hide: [3, 4], choices: [36, 42, 45, 48] },
          { items: [48, 40, 32, 24, 16, 8], hide: [3, 4], choices: [16, 18, 24, 28] },
          { items: [25, 30, 35, 40, 45, 50], hide: [2, 5], choices: [35, 42, 50, 55] },
        ],
      },
    ],
    quiz: [
      fact(P(1), 'place-72510', t('৭২৫১০ সংখ্যাটিতে ‘২’-এর স্থানীয় মান কোনটি?', 'What is the place value of 2 in 72510?'), 'হাজার', ['দশক', 'শতক', 'অযুত']),
      fact(P(1), 'max-0983', t('০, ৯, ৮, ৩ অঙ্কগুলো দ্বারা বৃহত্তম সংখ্যা গঠন করলে ৮-এর স্থানীয় মান কত হবে?', 'In the greatest number made from 0, 9, 8, 3, what is the value of 8?'), '৮০০', ['৮', '৮০', '৮০০০']),
      fact(P(1), 'digits-27lakh', t('‘সাতাশ লক্ষ পাঁচ শত চৌত্রিশ’ কত অঙ্কের সংখ্যা?', 'How many digits are in 27,00,534?'), '৭', ['৫', '৬', '৮']),
      fact(P(1), 'even-488607', t('৪, ৮, ৮, ৬, ০, ৭ অঙ্কগুলো দিয়ে গঠিত বৃহত্তম জোড় সংখ্যা কোনটি?', 'Which is the largest even number using 4, 8, 8, 6, 0, 7?'), '৮৮৭৬৪০', ['৮৮৬৭০৪', '৪০৬৭৮৮', '৪০৭৮৮৬']),
      fact(P(1), 'before-10000', t('পাঁচ অঙ্কের ক্ষুদ্রতম সংখ্যার ঠিক আগের সংখ্যাটি কত?', 'Which number comes just before the smallest 5-digit number?'), '৯৯৯৯', ['১০০০০', '৯৯৯', '১০০০']),
      fact(P(1), 'write-69k', t('৬৯ হাজার দিয়ে তৈরি সংখ্যাটি অঙ্কে কোনটি?', 'Which number is 69 thousands in digits?'), '৬৯০০০', ['৬৯০০', '৬০৯০০', '৬৯০০০০']),
      fact(P(1), '100-lakh', t('১০০ লক্ষ সমান কত?', 'How much is 100 lakh?'), '১ কোটি', ['১০ লক্ষ', '১ লক্ষ', '১০ কোটি']),
      fact(P(1), 'compare-89437', t('৮৯৪৩৭ ☐ ৮৭৪৩৭: খালি ঘরে কোন চিহ্ন বসবে?', 'Which sign goes between 89437 and 87437?'), '>', ['<', '=', '+']),
      fact(P(1), 'pat-9', t('৯, ১৮, ২৭, ৩৬, ☐: খালি ঘরে কোন সংখ্যা বসবে?', 'Which number completes 9, 18, 27, 36, ___?'), '৪৫', ['৪০', '৪২', '৫৪']),
      fact(P(1), 'pat-178', t('১৭৮, ১৭২, ১৬৬, ১৬০, ১৫৪, ☐: খালি ঘরে কত হবে?', 'Which number completes 178, 172, 166, 160, 154, ___?'), '১৪৮', ['১৫০', '১৪৬', '১৪৪']),
    ],
    teacherNotes: {
      bn: 'অযুত, লক্ষ, নিযুত ও কোটির ঘর কাগজের ছকে এঁকে বড়ো সংখ্যা পড়া ও কমা বসানো শেখান। ২টি সংখ্যা তুলনা করতে বাম দিকের বড়ো স্থান থেকে দেখা শুরু করতে বলুন।',
      en: 'Draw place-value columns up to crore on paper to practise reading large numbers and placing commas, then compare numbers from the highest place value.',
    },
  },

  // Chapter 2: যোগ ও বিয়োগ (pages 23 to 40)
  2: {
    steps: [
      {
        kind: 'addTake',
        title: t('তিন অঙ্কের যোগ ও বিয়োগ', 'Three-digit addition and subtraction'),
        rounds: [
          { a: 345, b: 238, op: '+' },
          { a: 520, b: 175, op: '-' },
          { a: 467, b: 289, op: '+' },
          { a: 604, b: 248, op: '-' },
        ],
      },
      {
        kind: 'bond',
        title: t('যোগ ও বিয়োগের সম্পর্ক', 'Part-whole bonds'),
        rounds: [
          { whole: 100, parts: [35, 65], hide: 'right' },
          { whole: 250, parts: [120, 130], hide: 'left' },
          { whole: 500, parts: [299, 201], hide: 'right' },
          { whole: 1000, parts: [799, 201], hide: 'left' },
        ],
      },
    ],
    quiz: [
      fact(P(2), 'sub-rule', t('বিয়োগের নিচের কোন সম্পর্কটি সঠিক?', 'Which subtraction relation is correct?'), 'বিয়োজন − বিয়োজ্য = বিয়োগফল', ['বিয়োজন + বিয়োজ্য = বিয়োগফল', 'বিয়োজ্য × বিয়োজন = বিয়োগফল', 'বিয়োজন ÷ বিয়োজ্য = বিয়োগফল']),
      storyBig(P(2), 'nila-mila', 'নিলা ও মিলার একত্রে ১১৩২০ টাকা আছে। নিলার ৭০১৯ টাকা হলে মিলার কত টাকা আছে?', 4301, ' টাকা', [100, -100, 290, -290, 10]),
      storyBig(P(2), 'cycles', 'মনি ও রনিকে তাদের বাবা ১২৮২০ টাকা ও ১১৩৮০ টাকা দিয়ে দুটি সাইকেল কিনে দিলেন। মোট কত খরচ হলো?', 24200, ' টাকা', [100, -1000, -1100, 200]),
      fact(P(2), 'biyojo-999', t('৯৯৯৯ − ৯৯৯ = ৯০০০, এখানে বিয়োজ্য কত?', 'In 9999 - 999 = 9000, what is the subtrahend?'), '৯৯৯', ['৯৯৯৯', '৯০০০', '৯৯']),
      fact(P(2), 'find-biyojon', t('বিয়োজ্য ৭৯৯ এবং বিয়োগফল ২০১ হলে বিয়োজন কত?', 'If subtrahend is 799 and difference is 201, what is the minuend?'), '১০০০', ['৫৯৮', '৭৯৯', '২০১']),
      fact(P(2), 'sub-20000', t('২০০০০ − ১৭২৫৩ = কত?', 'What is 20000 - 17253?'), '২৭৪৭', ['২৭৫৩', '৩৭৪৭', '২৮৪৭']),
      fact(P(2), 'box-65231', t('৬৫২৩১ + ☐ = ৯৭২৩৮: খালি ঘরে কত বসবে?', 'What goes in the box: 65231 + ___ = 97238?'), '৩২০০৭', ['৩২০০১', '৩১০৭', '৩২০০০']),
      storyBig(P(2), 'godown', 'একটি গুদামে ১৪৮৪৫ বস্তা চাল, ১০৪৮৩ বস্তা গম ও ৬৯৫৮ বস্তা ডাল আছে। মোট কত বস্তা দ্রব্য আছে?', 32286, ' বস্তা', [100, -100, 1000, -10]),
      fact(P(2), 'more-475', t('৩৫৮২ থেকে ৪৭৫ বড়ো সংখ্যাটি কত?', 'What number is 475 greater than 3582?'), '৪০৫৭', ['৩১০৭', '৪০৪৭', '৩৯৫৭']),
      fact(P(2), 'box-83291', t('৮৩২৯১-এর সঙ্গে কত যোগ করলে যোগফল ১২৮৭৯২ হবে?', 'What added to 83291 gives 128792?'), '৪৫৫০১', ['৪৫৫১০', '৪৪৫০১', '৪৫৪০১']),
    ],
    teacherNotes: {
      bn: '৪-৫ অঙ্কের যোগ-বিয়োগে হাতে রাখা ও ধার নেওয়া ধাপে ধাপে অনুশীলন করান এবং ‘বিয়োজন − বিয়োজ্য = বিয়োগফল’ দিয়ে উত্তর যাচাই করতে শেখান।',
      en: 'Practise multi-digit carrying and borrowing step by step, and check answers using minuend = subtrahend + difference.',
    },
  },

  // Chapter 3: গুণ (pages 41 to 48)
  3: {
    steps: [
      {
        kind: 'groups',
        title: t('দলে দলে গুণ বুঝি', 'See multiplication as equal groups'),
        rounds: [
          { groups: 4, each: 6, emoji: '🦆' },
          { groups: 5, each: 8, emoji: '🦆' },
          { groups: 6, each: 7, emoji: '⭐' },
          { groups: 3, each: 9, emoji: '🍎' },
        ],
      },
      {
        kind: 'pattern',
        title: t('দশ ও একশ গুণের ধারা', 'Patterns in multiplying by 25 and 100'),
        rounds: [
          { items: [25, 50, 75, 100, 125, 150], hide: [3, 4], choices: [100, 115, 125, 130] },
          { items: [500, 1000, 1500, 2000, 2500], hide: [2, 3], choices: [1200, 1500, 2000, 2200] },
        ],
      },
    ],
    quiz: [
      fact(P(3), 'duck-29', t('একটি হাঁসের দাম ৩৫৪ টাকা হলে ২৯টি হাঁসের দাম কত?', 'If one duck costs 354 taka, what do 29 ducks cost?'), '১০২৬৬ টাকা', ['১০১৬৬ টাকা', '৯২৬৬ টাকা', '১০২৫৬ টাকা']),
      fact(P(3), 'mul-rule', t('গুণ্য × গুণক = কী?', 'Multiplicand times multiplier equals what?'), 'গুণফল', ['ভাগফল', 'যোগফল', 'বিয়োগফল']),
      fact(P(3), '240x25', t('২৪০ × ২৫ = কত?', 'What is 240 x 25?'), '৬০০০', ['৬০০', '৫০০০', '৬৫০০']),
      fact(P(3), 'box-7200', t('☐ × ৭২ = ৭২০০: খালি ঘরে কত বসবে?', 'What goes in the box: ___ x 72 = 7200?'), '১০০', ['১০', '১০০০', '৭২']),
      storyBig(P(3), 'ream-paper', 'এক রিমে ৫০০ তা কাগজ থাকলে ১৬৩ রিম কাগজে কত তা কাগজ হবে?', 81500, ' তা', [500, -500, 1000, -1000]),
      storyBig(P(3), 'worker-wage', 'একজন শ্রমিক প্রতিদিন ৫২৫ টাকা আয় করলে ৩ মাস ১৮ দিনে (১ মাস = ৩০ দিন) কত টাকা আয় করবেন?', 56700, ' টাকা', [525, -525, 1000, -1000]),
      storyBig(P(3), 'tickets', '৪৯টি বান্ডিলের প্রতিটিতে ৫০০টি করে ফুটবল ম্যাচের টিকিট থাকলে মোট কতগুলো টিকিট আছে?', 24500, 'টি', [500, -500, 1000, -1000]),
      storyBig(P(3), 'chocolates', 'একটি চকোলেটের বাক্সে ২৫০টি চকোলেট থাকলে ৬৪৭টি বাক্সে মোট কতগুলো চকোলেট আছে?', 161750, 'টি', [250, -250, 1000, -1000]),
      storyBig(P(3), 'ropes', 'তোমার কাছে ২৫০ মিটার লম্বা একটি রশি রয়েছে। এরূপ ১৭টি রশির মোট দৈর্ঘ্য কত মিটার?', 4250, ' মিটার', [250, -250, 100, -100]),
      fact(P(3), 'easy-389x99', t('সহজ পদ্ধতিতে গুণ: ৩৮৯ × ৯৯ = কত?', 'Using mental shortcut, what is 389 x 99?'), '৩৮৫১১', ['৩৮৯০০', '৩৮৬১১', '৩৮৪১১']),
    ],
    teacherNotes: {
      bn: '৩৫৪ × ২৯ কে ৩৫৪ × ২০ এবং ৩৫৪ × ৯-এ ভেঙে যোগ করার পদ্ধতি এবং ৯৯ দিয়ে সহজ গুণে (১০০ − ১) কৌশলটি অনুশীলন করান।',
      en: 'Practise splitting two-digit multipliers (29 = 20 + 9) and using shortcuts like 99 = 100 - 1.',
    },
  },

  // Chapter 4: ভাগ (pages 49 to 66)
  4: {
    steps: [
      {
        kind: 'groups',
        title: t('সমান ভাগে ভাগ করি', 'Divide into equal groups'),
        rounds: [
          { groups: 5, each: 3, emoji: '🔵' },
          { groups: 4, each: 7, emoji: '🥭' },
          { groups: 6, each: 5, emoji: '✏️' },
          { groups: 3, each: 8, emoji: '🌼' },
        ],
      },
      {
        kind: 'addTake',
        title: t('ভাগফল যাচাইয়ে যোগ-বিয়োগ', 'Check remainders with subtraction'),
        rounds: [
          { a: 182, b: 180, op: '-' },
          { a: 500, b: 492, op: '-' },
        ],
      },
    ],
    quiz: [
      fact(P(4), 'marbles', t('১৫টি মার্বেল ৫ জনকে সমানভাবে ভাগ করে দিলে প্রত্যেকে কয়টি পাবে?', 'If 15 marbles are shared equally among 5 people, how many does each get?'), '৩টি', ['৫টি', '৪টি', '২টি']),
      fact(P(4), 'div-60-30', t('৬০ ÷ ৩০ = কত?', 'What is 60 divided by 30?'), '২', ['৩', '২০', '৩০']),
      fact(P(4), 'div-168-42', t('১৬৮ ÷ ৪২ = কত?', 'What is 168 divided by 42?'), '৪', ['৩', '৫', '৬']),
      fact(P(4), 'div-224-28', t('২২৪ ÷ ২৮ = কত?', 'What is 224 divided by 28?'), '৮', ['৭', '৯', '৬']),
      fact(P(4), 'expr-78', t('৭৮ × ৯ ÷ ১৩ = কত?', 'What is 78 x 9 / 13?'), '৫৪', ['৪৮', '৬৩', '৪৫']),
      fact(P(4), 'expr-1155', t('১১৫৫ ÷ ১৫ × ৯ = কত?', 'What is 1155 / 15 x 9?'), '৬৯৩', ['৬৭৩', '৭৯৩', '৫৯৩']),
      storyBig(P(4), 'dividend', 'ভাজক ২৩, ভাগফল ১০৭ এবং ভাগশেষ ১২ হলে ভাজ্য কত?', 2473, '', [12, -12, 23, -23]),
      storyBig(P(4), 'wire', '২৩০৪ মিটার লম্বা একটি তারকে ৯৬টি সমান ভাগে ভাগ করা হলে প্রতি ভাগের দৈর্ঘ্য কত মিটার?', 24, ' মিটার', [2, -2, 4, -4]),
      fact(P(4), 'pencils', t('৫০০টি পেনসিল প্রতি বক্সে ১২টি করে রাখলে কয়টি বক্স লাগবে ও কয়টি অবশিষ্ট থাকবে?', 'Packing 500 pencils 12 per box gives how many full boxes and leftovers?'), '৪১টি বক্স ও ৮টি অবশিষ্ট', ['৪২টি বক্স ও ০টি অবশিষ্ট', '৪০টি বক্স ও ২০টি অবশিষ্ট', '৪১টি বক্স ও ৪টি অবশিষ্ট']),
      storyBig(P(4), 'garlands', '১১৭৫টি ফুল থেকে প্রতিটি মালায় ২৫টি করে ফুল লাগলে মোট কয়টি মালা তৈরি করা যাবে?', 47, 'টি', [1, -1, 2, -2]),
    ],
    teacherNotes: {
      bn: 'ভাগশেষে ভাজকের চেয়ে ছোট থাকে এবং ভাজ্য = ভাজক × ভাগফল + ভাগশেষ হয়: এই দুটি নিয়ম প্রতিটি ভাগের শেষে যাচাই করান।',
      en: 'Check every division with two rules: the remainder is less than the divisor, and dividend = divisor x quotient + remainder.',
    },
  },

  // Chapter 5: গাণিতিক বাক্য (pages 67 to 80)
  5: {
    steps: [
      {
        kind: 'sign',
        title: t('সম্পর্ক প্রতীক বসাই', 'Compare sides of a number sentence'),
        rounds: [
          { a: 69 - 13, b: 7 * 8, blocks: true },
          { a: 58 + 29, b: 96 - 9, blocks: true },
          { a: 32 / 4 / 2, b: 32 / (4 / 2), blocks: true },
        ],
      },
      {
        kind: 'bond',
        title: t('অজানা সংখ্যা খুঁজি', 'Find the missing value'),
        rounds: [
          { whole: 53, parts: [5, 48], hide: 'right' },
          { whole: 140, parts: [20, 120], hide: 'left' },
        ],
      },
    ],
    quiz: [
      fact(P(5), 'ops-69', t('৬৯ ☐ ১৩ = ৭ ☐ ৮: বাম ও ডান খালি ঘরে কোন প্রতীক দুটি বসবে?', 'Which two operation signs make 69 ___ 13 = 7 ___ 8 true?'), '− এবং ×', ['+ এবং ×', '− এবং +', '÷ এবং ×']),
      fact(P(5), 'ops-58', t('৫৮ ☐ ২৯ = ৯৬ ☐ ৯: খালি ঘরে কোন দুটি প্রক্রিয়া প্রতীক বসবে?', 'Which two signs make 58 ___ 29 = 96 ___ 9 true?'), '+ এবং −', ['− এবং +', '× এবং −', '+ এবং ÷']),
      fact(P(5), 'tf-56', t('‘৫৬ − ২৪ + ২০ = ৫৬ − (২৪ − ২০)’ বাক্যটি সত্য না মিথ্যা?', 'Is 56 - 24 + 20 = 56 - (24 - 20) true or false?'), 'সত্য', ['মিথ্যা']),
      fact(P(5), 'tf-32', t('‘৩২ ÷ ৪ ÷ ২ < ৩২ ÷ (৪ ÷ ২)’ বাক্যটি সত্য না মিথ্যা?', 'Is 32 / 4 / 2 < 32 / (4 / 2) true or false?'), 'সত্য', ['মিথ্যা']),
      fact(P(5), 'tf-mult', t('‘৪ × ৬ + ৩ × ৫ = ৪ × (৬ + ৩) × ৫’ বাক্যটি সত্য না মিথ্যা?', 'Is 4 x 6 + 3 x 5 = 4 x (6 + 3) x 5 true or false?'), 'মিথ্যা', ['সত্য']),
      fact(P(5), 'box-49', t('৪৯ ÷ ☐ = ৫৬ ÷ ৮: খালি ঘরে কোন সংখ্যা বসবে?', 'Which number goes in the box: 49 / ___ = 56 / 8?'), '৭', ['৬', '৮', '৯']),
      fact(P(5), 'box-5plus8', t('৫ + ৮ × ☐ = ৫৩: খালি ঘরে কোন সংখ্যা বসবে?', 'Which number makes 5 + 8 x ___ = 53 true?'), '৬', ['৫', '৭', '৮']),
      storyBig(P(5), 'balloons', 'আমিনা ২০টি বেলুন নিজের জন্য রেখে অবশিষ্ট বেলুন ১২ জন বন্ধুকে ১০টি করে ভাগ করে দিল। প্যাকেটে মোট কয়টি বেলুন ছিল?', 140, 'টি', [10, -10, 20, -20]),
      storyBig(P(5), 'monir-meat', 'মনির সাহেব ৮০০০ টাকা থেকে ৩৭৫০ টাকার মুদি বাজার করে বাকি টাকা দিয়ে প্রতি কেজি ৮৫০ টাকা দরে কত কেজি মাংস কিনলেন?', 5, ' কেজি', [1, -1, 2, -2]),
      storyBig(P(5), 'table-cost', '২টি টেবিল ও ৪টি চেয়ারের মূল্য একত্রে ৮২০০ টাকা। একটি চেয়ারের মূল্য ৮০০ টাকা হলে একটি টেবিলের মূল্য কত?', 2500, ' টাকা', [100, -100, 500, -500]),
    ],
    teacherNotes: {
      bn: 'বন্ধনী ( ) থাকলে বন্ধনীর ভেতরের হিসাব আগে করতে হয় এবং বন্ধনী না থাকলে বাম থেকে ডানে গুণ-ভাগ তারপর যোগ-বিয়োগ করতে হয়: এ নিয়মটি পাতলা কাগজে লিখে সামনে রাখুন।',
      en: 'Keep a quick card handy: solve inside brackets first, then multiply and divide before adding and subtracting.',
    },
  },

  // Chapter 6: গুণিতক ও গুণনীয়ক (pages 81 to 96)
  6: {
    steps: [
      {
        kind: 'pattern',
        title: t('৭ ও ৫-এর গুণিতক খুঁজি', 'Follow multiples of 5 and 7'),
        rounds: [
          { items: [5, 10, 15, 20, 25, 30], hide: [2, 4], choices: [12, 15, 25, 28] },
          { items: [7, 14, 21, 28, 35, 42], hide: [1, 4], choices: [14, 27, 35, 37] },
        ],
      },
      {
        kind: 'groups',
        title: t('২৪-কে সমান ভাগে সাজিয়ে গুণনীয়ক চিনি', 'See factors of 24 as equal groups'),
        rounds: [
          { groups: 4, each: 6, emoji: '⭐' },
          { groups: 3, each: 8, emoji: '⭐' },
          { groups: 6, each: 4, emoji: '⭐' },
        ],
      },
    ],
    quiz: [
      fact(P(6), 'mult-5', t('নিচের কোন দলের সবগুলো সংখ্যা ৫-এর গুণিতক?', 'Which group contains only multiples of 5?'), '৫, ১৫, ২০', ['০, ৫, ১২', '৫, ১৫, ১৮', '৫, ১৪, ২৫']),
      fact(P(6), 'mult-7', t('নিচের কোন সংখ্যাটি ৭-এর গুণিতক?', 'Which number below is a multiple of 7?'), '৩৫', ['২৭', '৩৭', '১৭']),
      fact(P(6), 'fac-6', t('৬-এর মোট কয়টি গুণনীয়ক আছে?', 'How many factors does 6 have?'), '৪টি', ['২টি', '৩টি', '৬টি']),
      fact(P(6), 'fac-18', t('১৮-এর গুণনীয়ক কয়টি?', 'How many factors does 18 have?'), '৬টি', ['৩টি', '৪টি', '৫টি']),
      fact(P(6), 'prime-pair', t('নিচের কোন জোড়ার দুটি সংখ্যাই মৌলিক সংখ্যা?', 'Which pair consists only of prime numbers?'), '৫৩, ৫৯', ['৫১, ৫৩', '৫১, ৫৫', '৫৩, ৫৭']),
      fact(P(6), 'prime-set', t('নিচের কোনটির সবগুলোই মৌলিক সংখ্যা?', 'Which set contains all prime numbers?'), '১৭, ২৩, ২৯, ৩১', ['৭, ৯, ১৩, ১৭', '১৩, ১৭, ২১, ২৩', '১৯, ২৩, ২৭, ৩১']),
      fact(P(6), 'smallest-prime', t('সবচেয়ে ছোটো মৌলিক সংখ্যা কোনটি?', 'Which is the smallest prime number?'), '২', ['১', '৩', '০']),
      fact(P(6), 'pf-10', t('১০-কে মৌলিক গুণনীয়কে বিশ্লেষণ করলে কোনটি পাওয়া যায়?', 'What is the prime factorization of 10?'), '২ × ৫', ['১ × ১০', '২ × ১০', '৫ × ৫']),
      fact(P(6), 'pf-15', t('১৫-এর মৌলিক গুণনীয়কে বিশ্লেষণ কোনটি?', 'What is the prime factorization of 15?'), '৩ × ৫', ['১ × ১৫', '৩ × ৩', '২ × ৫']),
      fact(P(6), 'div-2-5-10', t('নিচের কোন সংখ্যাটি ২, ৫ ও ১০ তিনটিরই দ্বারা বিভাজ্য?', 'Which number below is divisible by all three of 2, 5, and 10?'), '২৮০', ['২২৪', '২৩৫', '৫৫']),
    ],
    teacherNotes: {
      bn: 'গুণিতক হলো নামতার ফল (সংখ্যাটি বাড়ে), আর গুণনীয়ক হলো যে সংখ্যা দিয়ে ভাগ মিলে যায় (সীমিত সংখ্যা)। ১ যে মৌলিক নয় তা মনে করিয়ে দিন।',
      en: 'Contrast multiples (skip-counting forwards) with factors (exact divisors), and remind children that 1 is not a prime number.',
    },
  },

  // Chapter 7: সাধারণ ভগ্নাংশ (pages 97 to 110)
  7: {
    steps: [
      {
        kind: 'sign',
        title: t('একই হরযুক্ত ভগ্নাংশে লবের তুলনা', 'Compare numerators when denominators match'),
        rounds: [
          { a: 3, b: 5, blocks: true },
          { a: 7, b: 4, blocks: true },
          { a: 4, b: 4, blocks: true },
        ],
      },
      {
        kind: 'addTake',
        title: t('ভগ্নাংশের লব যোগ ও বিয়োগ', 'Add and subtract numerators'),
        rounds: [
          { a: 1, b: 2, op: '+' },
          { a: 4, b: 2, op: '-' },
          { a: 3, b: 9, op: '+' },
        ],
      },
    ],
    quiz: [
      fact(P(7), 'proper-frac', t('নিচের কোনটি প্রকৃত ভগ্নাংশ?', 'Which of these is a proper fraction?'), '৩/৫', ['৫/৩', '৪/৩', '৪/৪']),
      fact(P(7), 'largest-frac', t('নিচের কোন ভগ্নাংশটির মান সবচেয়ে বড়ো?', 'Which fraction has the greatest value?'), '৪/৫', ['১/৫', '২/৫', '৩/৫']),
      fact(P(7), 'smallest-frac', t('নিচের কোন ভগ্নাংশটির মান সবচেয়ে ছোটো?', 'Which fraction has the smallest value?'), '৩/১০', ['৩/৪', '৩/৫', '৩/৭']),
      fact(P(7), 'true-ineq', t('নিচের কোন সম্পর্কটি সঠিক?', 'Which fraction comparison is correct?'), '৩/৪ < ৫/৪', ['২/৫ > ৩/৫', '২/৩ < ১/৩', '১/২ > ৩/২']),
      fact(P(7), 'reduce-16-48', t('১৬/৪৮-এর লঘিষ্ঠ আকার কোনটি?', 'What is 16/48 in lowest terms?'), '১/৩', ['৮/২৪', '৪/১২', '২/৬']),
      fact(P(7), 'equiv-2-7', t('২/৭-এর সমতুল ভগ্নাংশ কোনটি?', 'Which fraction is equivalent to 2/7?'), '৪/১৪', ['২/১৪', '৬/১৪', '৮/১৪']),
      fact(P(7), 'add-3-4-5', t('৩/৭ + ৪/৭ + ৫/৭ = কত?', 'What is 3/7 + 4/7 + 5/7?'), '১২/৭', ['১২/২১', '৭/২১', '৭/১৪']),
      fact(P(7), 'reduce-15-25', t('১৫/২৫-কে লঘিষ্ঠ আকারে প্রকাশ করলে কত হবে?', 'What is 15/25 in simplest form?'), '৩/৫', ['৫/৫', '৩/২৫', '১/৫']),
      fact(P(7), 'ribbon-add', t('রিমা ১/৭ মি ও লিমা ২/৭ মি ফিতা কিনলে তারা একত্রে মোট কত মিটার ফিতা কিনল?', 'Rima bought 1/7 m and Lima bought 2/7 m of ribbon. How much in total?'), '৩/৭ মিটার', ['২/৭ মিটার', '৩/১৪ মিটার', '১/৭ মিটার']),
      fact(P(7), 'pitha-add', t('প্রিয়া একটি পিঠার ১/৫ অংশ ও রিপা ৪/৫ অংশ খেলে তারা একত্রে মোট কত অংশ খেল?', 'Priya ate 1/5 and Ripa ate 4/5 of a cake. How much did they eat altogether?'), '১ অংশ (সম্পূর্ণ)', ['৩/৫ অংশ', '৫/১০ অংশ', '৪/৫ অংশ']),
    ],
    teacherNotes: {
      bn: 'হর সমান থাকলে লব বড়ো হলে ভগ্নাংশ বড়ো হয়, কিন্তু লব সমান থাকলে হর বড়ো হলে ভগ্নাংশ ছোটো হয়: কাগজের ফালি ভাঁজ করে বিষয়টি দেখিয়ে দিন।',
      en: 'Fold paper strips to show that for equal denominators a larger numerator means more, whereas for equal numerators more parts means smaller pieces.',
    },
  },

  // Chapter 8: দশমিক ভগ্নাংশ (pages 111 to 120)
  8: {
    steps: [
      {
        kind: 'numberLine',
        title: t('দশমিকের আগে ও পরের পূর্ণ সংখ্যা', 'Count tenths cleanly'),
        rounds: [
          { min: 0, max: 10, start: 8, move: 2 },
          { min: 0, max: 10, start: 9, move: -4 },
        ],
      },
      {
        kind: 'pattern',
        title: t('দশমিকের ধারা (০.১ করে বাড়া)', 'Count up by 0.1'),
        rounds: [
          { items: [1, 2, 3, 4, 5, 6], hide: [2, 4], choices: [2, 3, 5, 6] },
          { items: [12, 14, 16, 18, 20], hide: [1, 3], choices: [13, 14, 18, 19] },
        ],
      },
    ],
    quiz: [
      fact(P(8), 'dec-5-7', t('‘পাঁচ দশমিক সাত’ অঙ্কে কোনটি?', 'Which number is “five point seven”?'), '৫.৭', ['৫৭', '০.৫৭', '৫.০৭']),
      fact(P(8), 'dec-0-8', t('‘শূন্য দশমিক আট’ অঙ্কে কোনটি?', 'Which number is “zero point eight”?'), '০.৮', ['৮.০', '০.০৮', '৮০']),
      fact(P(8), 'eq-5-10', t('৫/১০-এর সমান দশমিক ভগ্নাংশ কোনটি?', 'Which decimal equals 5/10?'), '০.৫', ['৫.০', '০.০৫', '৫.১০']),
      fact(P(8), 'add-08-02', t('০.৮ + ০.২ = কত?', 'What is 0.8 + 0.2?'), '১', ['০.১০', '০.৬', '১.২']),
      fact(P(8), 'sub-19-06', t('১.৯ − ০.৬ = কত?', 'What is 1.9 - 0.6?'), '১.৩', ['১.৪', '২.৫', '০.৩']),
      fact(P(8), 'add-07-09', t('০.৭ + ০.৯ = কত?', 'What is 0.7 + 0.9?'), '১.৬', ['০.১৬', '১.৫', '০.২']),
      fact(P(8), 'sub-2-06', t('২ − ০.৬ = কত?', 'What is 2 - 0.6?'), '১.৪', ['২.৬', '১.৬', '০.৪']),
      fact(P(8), 'sub-76-26', t('৭.৬ − ২.৬ = কত?', 'What is 7.6 - 2.6?'), '৫', ['৫.২', '১০.২', '৪']),
      fact(P(8), 'cmp-04-07', t('০.৪ ☐ ০.৭: খালি ঘরে কোন প্রতীক বসবে?', 'Which sign goes between 0.4 and 0.7?'), '<', ['>', '=', '+']),
      fact(P(8), 'sanjay-shampa', t('সঞ্জয়ের বাড়ি বিদ্যালয় থেকে ৩.১ কিমি পশ্চিমে এবং শম্পার বাড়ি ২ কিমি পূর্বে হলে দুজনের বাড়ির দূরত্ব কত?', 'Sanjay’s home is 3.1 km west of school and Shampa’s is 2 km east. How far apart are they?'), '৫.১ কিমি', ['১.১ কিমি', '৩.৩ কিমি', '৬.১ কিমি']),
    ],
    teacherNotes: {
      bn: 'দশমিকের ডান দিকের প্রথম ঘর দশমাংশ (১/১০ বা ০.১) বোঝায় এবং যোগ-বিয়োগের সময় দশমিক বিন্দু নিচে নিচে ঠিক রেখে লিখতে হয়।',
      en: 'Show that one digit after the decimal point stands for tenths (0.1), and always line up decimal points vertically before adding or subtracting.',
    },
  },

  // Chapter 9: পরিমাপ (pages 121 to 142)
  9: {
    steps: [
      {
        kind: 'measure',
        title: t('দৈর্ঘ্য, ওজন ও তরল মাপি', 'Measure length, weight and volume'),
        rounds: [
          { type: 'length', emoji: '📏', units: 6, unit: t('সেমি', 'cm') },
          { type: 'pour', jug: '🫙', cups: 8 },
          { type: 'weigh', left: '🍉 তরমুজ (২ কেজি)', right: '🍎 আপেল (৫০০ গ্রাম)', heavier: 'left' },
        ],
      },
      {
        kind: 'clock',
        title: t('ঘণ্টার সময় পড়ি', 'Read whole hours on the clock'),
        rounds: [
          { h: 3, m: 0, mode: 'read' },
          { h: 9, m: 0, mode: 'read' },
          { h: 6, m: 0, mode: 'read' },
        ],
      },
    ],
    quiz: [
      fact(P(9), 'km-m', t('১ কিলোমিটার = কত মিটার?', '1 kilometre equals how many metres?'), '১০০০ মিটার', ['১০ মিটার', '১০০ মিটার', '১০০০০ মিটার']),
      fact(P(9), 'm-cm', t('১ মিটার ৬০ সেন্টিমিটার সমান কত সেন্টিমিটার?', 'How many centimetres is 1 metre 60 centimetres?'), '১৬০ সেন্টিমিটার', ['৬১ সেন্টিমিটার', '৭০ সেন্টিমিটার', '১০৬০ সেন্টিমিটার']),
      fact(P(9), 'kg-g', t('৮ কেজি সমান কত গ্রাম?', 'How many grams is 8 kilograms?'), '৮০০০ গ্রাম', ['৮০ গ্রাম', '৮০০ গ্রাম', '৮০০০০ গ্রাম']),
      fact(P(9), 'l-ml', t('১ লিটার = কত মিলিলিটার?', '1 litre equals how many millilitres?'), '১০০০ মিলিলিটার', ['১০ মিলিলিটার', '১০০ মিলিলিটার', '১০০০০ মিলিলিটার']),
      fact(P(9), 'perimeter-12-8', t('১২ মিটার দৈর্ঘ্য ও ৮ মিটার প্রস্থবিশিষ্ট একটি দেয়ালের পরিসীমা কত?', 'What is the perimeter of a wall 12 m long and 8 m wide?'), '৪০ মিটার', ['২০ মিটার', '৩২ মিটার', '৯৬ মিটার']),
      fact(P(9), 'area-sq8', t('৮ মিটার দৈর্ঘ্যের একটি বর্গাকার মেঝের ক্ষেত্রফল কত?', 'What is the area of a square floor of side 8 metres?'), '৬৪ বর্গমিটার', ['৮ বর্গমিটার', '১৬ বর্গমিটার', '৩২ বর্গমিটার']),
      storyBig(P(9), 'hours-days', '১২০ ঘণ্টা সমান কত দিন?', 5, ' দিন', [1, -1, 2, -2]),
      storyBig(P(9), 'area-5x3', '৫ সেমি দৈর্ঘ্য ও ৩ সেমি প্রস্থের একটি আয়তের ক্ষেত্রফল কত?', 15, ' বর্গসেমি', [1, -1, 3, -3]),
      storyBig(P(9), 'garden-len', 'একটি আয়তাকার বাগানের ক্ষেত্রফল ১১৫ বর্গমিটার এবং প্রস্থ ৫ মিটার হলে দৈর্ঘ্য কত?', 23, ' মিটার', [1, -1, 5, -5]),
      storyBig(P(9), 'water-ml', 'শান্তা সকালে ৩৮০ মিলি, দুপুরে ৪১০ মিলি ও রাতে ২৯০ মিলি পানি পান করলে মোট কত মিলি পানি পান করেছে?', 1080, ' মিলি', [10, -10, 100, -100]),
    ],
    teacherNotes: {
      bn: 'কিলো- (১০০০ গুণ) এবং সেন্টি- (১/১০০) সম্পর্কের পাশাপাশি আয়তের পরিসীমা = ২ × (দৈর্ঘ্য + প্রস্থ) ও ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ সূত্র দুটি হাতে-কলমে দেখিয়ে দিন।',
      en: 'Reinforce kilo- (1,000x) and centi- (1/100) conversions alongside rectangle perimeter = 2 x (length + width) and area = length x width.',
    },
  },

  // Chapter 10: জ্যামিতি (pages 143 to 168)
  10: {
    steps: [
      {
        kind: 'shapes',
        title: t('তিন কোণ ও চার কোণের আকার খুঁজি', 'Find three-cornered and four-cornered shapes'),
        rounds: [
          { target: 'three', items: ['three', 'four', 'round', 'three', { emoji: '📐', shape: 'three' }] },
          { target: 'four', items: ['four', { emoji: '🪟', shape: 'four' }, 'round', 'four', 'three'] },
        ],
      },
      {
        kind: 'clock',
        title: t('৩টা ও ৬টার ঘড়ির কোণ দেখি', 'See 90 and 180 degree angles on a clock'),
        rounds: [
          { h: 3, m: 0, mode: 'read' },
          { h: 6, m: 0, mode: 'read' },
        ],
      },
      {
        kind: 'draw',
        title: t('ডট কাগজে জ্যামিতিক প্যাটার্ন আঁকি', 'Draw geometric patterns on dot paper'),
        pages: [167],
      },
    ],
    quiz: [
      fact(P(10), 'clock-3', t('বিকাল ৩টার সময় ঘড়ির ঘণ্টা ও মিনিটের কাঁটা কত ডিগ্রি কোণ উৎপন্ন করে?', 'What angle do clock hands make at 3 o’clock?'), '৯০°', ['৪৫°', '৬০°', '৭৫°']),
      fact(P(10), 'equilateral', t('কোন ত্রিভুজের সবগুলো কোণ সমান?', 'Which triangle has all angles equal?'), 'সমবাহু ত্রিভুজ', ['সমকোণী ত্রিভুজ', 'বিষমবাহু ত্রিভুজ', 'স্থূলকোণী ত্রিভুজ']),
      fact(P(10), 'straight-angle', t('একটি সরল কোণের পরিমাপ কত ডিগ্রি?', 'What is the measure of a straight angle?'), '১৮০°', ['৯০°', '৬০°', '৩৬০°']),
      fact(P(10), 'acute-25', t('২৫° ও ৭৫° কোন ধরনের কোণ?', 'What kind of angle are 25° and 75°?'), 'সূক্ষ্মকোণ', ['সমকোণ', 'স্থূলকোণ', 'সরলকোণ']),
      fact(P(10), 'obtuse-120', t('১২০° কোন ধরনের কোণ?', 'What kind of angle is 120°?'), 'স্থূলকোণ', ['সূক্ষ্মকোণ', 'সমকোণ', 'সরলকোণ']),
      fact(P(10), 'square-prop', t('কোন চতুর্ভুজের চারটি বাহুই সমান এবং প্রতিটি কোণ সমকোণ?', 'Which quadrilateral has 4 equal sides and 4 right angles?'), 'বর্গ', ['আয়ত', 'সামান্তরিক', 'ট্রাপিজিয়াম']),
      fact(P(10), 'rect-opp', t('একটি আয়তের বিপরীত বাহুগুলো কেমন?', 'How are opposite sides of a rectangle related?'), 'সমান ও সমান্তরাল', ['অসমান', 'বাঁকা', 'খোলা']),
      storyBig(P(10), 'rect-perim', '৩ সেমি ও ৪ সেমি বাহুবিশিষ্ট একটি আয়তের পরিসীমা কত সেমি?', 14, ' সেমি', [2, -2, 7, -4]),
      fact(P(10), 'set-square', t('ত্রিকোণী সেট ব্যবহার করে নিচের কোনটি আঁকা যায়?', 'Which of these can be drawn using set squares?'), 'সমান্তরাল রেখা', ['বৃত্ত', 'অর্ধবৃত্ত', 'বক্ররেখা']),
      fact(P(10), 'tri-pattern', t('কাঠি দিয়ে প্রথম ধাপে ১টি ত্রিভুজ (৩ কাঠি), দ্বিতীয় ধাপে ২টি ত্রিভুজ (৬ কাঠি): ৪র্থ ধাপে কয়টি কাঠি লাগবে?', 'If 1 triangle needs 3 sticks and 2 need 6 sticks, how many sticks are in step 4?'), '১২টি', ['৯টি', '১০টি', '১৫টি']),
    ],
    teacherNotes: {
      bn: '১৬৭ পৃষ্ঠার ডট কাগজ ও স্কেল-চাঁদা ব্যবহার করে সূক্ষ্মকোণ (< ৯০°), সমকোণ (= ৯০°), স্থূলকোণ (> ৯০° ও < ১৮০°) এবং সরলকোণ (= ১৮০°) মেপে আঁকতে দিন।',
      en: 'Use dot paper (p. 167) and a protractor to draw and verify acute (< 90°), right (= 90°), obtuse (90°-180°), and straight (180°) angles.',
    },
  },

  // Chapter 11: উপাত্ত সংগ্রহ ও বিন্যস্তকরণ (pages 169 to 174)
  11: {
    steps: [
      {
        kind: 'tally',
        title: t('ট্যালি করে গুনি', 'Sort and count by tally'),
        items: ['🍌', '🥭', '🍌', '🥭', '🍌', '🥭', '🥭', '🍍', '🥭', '🍌', '🥭', '🍉'],
        ask: 'most',
      },
      {
        kind: 'tally',
        title: t('সবচেয়ে কম কোনটি?', 'Find the fewest items'),
        items: ['🐘', '🦁', '🐘', '🦓', '🦁', '🐘', '🦓', '🦁', '🐘', '🦌'],
        ask: 'fewest',
      },
    ],
    quiz: [
      fact(P(11), 'tally-five', t('ট্যালি চিহ্নে ৫ বোঝাতে ৪টি খাড়া দাগের ওপর কীভাবে দাগ দেওয়া হয়?', 'How is 5 shown on a tally of 4 vertical strokes?'), 'একটি আড়াআড়ি দাগ দিয়ে', ['আরেকটি খাড়া দাগ দিয়ে', 'বৃত্ত এঁকে', 'গুণ চিহ্ন দিয়ে']),
      fact(P(11), 'fruit-most', t('১৭২ পৃষ্ঠার ফল তালিকায় (কলা ৮, আম ১১, কাঁঠাল ৭, লিচু ১০, নারিকেল ৪) কোন ফল সবচেয়ে বেশি প্রিয়?', 'In page 172’s fruit table, which fruit is liked most?'), 'আম', ['লিচু', 'কলা', 'কাঁঠাল']),
      storyBig(P(11), 'fruit-total', '১৭২ পৃষ্ঠার তালিকায় কলা ৮, আম ১১, কাঁঠাল ৭, লিচু ১০ ও নারিকেল ৪ জন হলে মোট কতজন শিক্ষার্থী?', 40, ' জন', [2, -2, 5, -5]),
      fact(P(11), 'absent-most', t('১৭৩ পৃষ্ঠার সারণিতে (রবি ৭, সোম ৫, মঙ্গল ৩, বুধ ২, বৃহঃ ৯) কোন দিন সবচেয়ে বেশি অনুপস্থিত?', 'On page 173, which day had the most absences?'), 'বৃহস্পতিবার', ['রবিবার', 'সোমবার', 'বুধবার']),
      fact(P(11), 'absent-fewest', t('১৭৩ পৃষ্ঠার ওই সারণিতে কোন দিন সবচেয়ে কম শিক্ষার্থী অনুপস্থিত ছিল?', 'On page 173, which day had the fewest absences?'), 'বুধবার', ['মঙ্গলবার', 'সোমবার', 'রবিবার']),
      fact(P(11), 'books-most', t('১৭৪ পৃষ্ঠার বইয়ের তালিকায় (রূপকথা ১২, কমিক্স ১০, ভ্রমণকাহিনি ১১, গোয়েন্দা ৮, বিজ্ঞান ৭) কোন বই সবচেয়ে বেশি পছন্দ?', 'On page 174, which type of book is liked most?'), 'রূপকথার বই', ['ভ্রমণকাহিনি', 'কমিক্স বই', 'গোয়েন্দা কাহিনি']),
      fact(P(11), 'over-most', t('১৭৪ পৃষ্ঠার ক্রিকেট স্তম্ভলেখে কোন ওভারে বোলার সবচেয়ে বেশি রান দিয়েছেন?', 'In page 174’s bar chart, in which over did the bowler give the most runs?'), '৪র্থ ওভারে', ['৬ষ্ঠ ওভারে', '২য় ওভারে', '৩য় ওভারে']),
      fact(P(11), 'over-least', t('১৭৪ পৃষ্ঠার ওই স্তম্ভলেখে কোন ওভারে সবচেয়ে কম রান দিয়েছেন?', 'In which over on page 174 were the fewest runs given?'), '৩য় ওভারে', ['১ম ওভারে', '৫ম ওভারে', '২য় ওভারে']),
      storyBig(P(11), 'over-total', '৬ ওভারে যথাক্রমে ৯, ১১, ৫, ১৫, ১০ ও ১৩ রান দিলে মোট কত রান দিয়েছেন?', 63, ' রান', [2, -2, 5, -5]),
      fact(P(11), 'bar-width', t('স্তম্ভলেখ আঁকার সময় প্রতিটি স্তম্ভের প্রস্থ কেমন হওয়া উচিত?', 'How should the width of each bar be when drawing a bar chart?'), 'সমান', ['ছোটো-বড়ো', 'ইচ্ছেমতো', 'ক্রমশ সরু']),
    ],
    teacherNotes: {
      bn: 'ট্যালি চিহ্নে প্রতি পাঁচটিতে আড়াআড়ি দাগ দিয়ে গুনতে সহজ হয়। ১৭২–১৭৪ পৃষ্ঠার ছক কাগজে স্তম্ভলেখ আঁকার সময় আনুভূমিক ও উল্লম্ব অক্ষের নাম লিখতে মনে করিয়ে দিন।',
      en: 'Practise grouping tally marks in fives, and remind children to label both the horizontal and vertical axes when drawing bar charts on pages 172-174.',
    },
  },
}
