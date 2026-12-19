/**
 * The template quiz: one worked example of every question type, in Bangla or English. A teacher opens it,
 * keeps the types they want and rewrites the questions and answers. Adding a question type means adding its
 * example here (the Record type makes the compiler ask for it, and a test checks every example is complete).
 */
import { newId, OPEN_TIME, TRUE_FALSE } from './questions'
import type { QType, Question } from './types'

type Lang = 'bn' | 'en'
type Example = (t: (bn: string, en: string) => string, lang: Lang) => Omit<Question, 'id' | 'time' | 'points'> & Partial<Pick<Question, 'time' | 'points'>>

/** Four shapes on a 4:3 picture for the "pin" example; the triangle is at 65% across, 50% down. */
export const SHAPES_SVG =
  'data:image/svg+xml;base64,' +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/>' +
      '<circle cx="70" cy="150" r="38" fill="#4aa8ff"/>' +
      '<rect x="127" y="112" width="76" height="76" rx="6" fill="#3bb273"/>' +
      '<polygon points="260,108 302,188 218,188" fill="#ff8a3d"/>' +
      '<polygon points="345,110 355,138 385,138 361,156 370,185 345,168 320,185 329,156 305,138 335,138" fill="#8e6cf0"/></svg>',
  )

const EXAMPLES: Record<QType, Example> = {
  slide: (t) => ({
    type: 'slide',
    prompt: t('উদাহরণ: দুটি ভগ্নাংশ যোগ', 'Worked example: adding two fractions'),
    options: [],
    correct: [],
    accepted: [],
    time: null,
    points: 'none',
    slide: {
      kind: 'example',
      body: t('$\\frac{1}{2} + \\frac{1}{3}$ কত?', 'What is $\\frac{1}{2} + \\frac{1}{3}$?'),
      steps: [
        t('হরগুলোর ল.সা.গু. নাও: ২ আর ৩-এর ল.সা.গু. ৬।', 'Find a common denominator: the least common multiple of 2 and 3 is 6.'),
        t('দুটিকেই ৬ হরে লেখো: $\\frac{3}{6} + \\frac{2}{6}$।', 'Write both over 6: $\\frac{3}{6} + \\frac{2}{6}$.'),
        t('লব যোগ করো: $\\frac{5}{6}$।', 'Add the numerators: $\\frac{5}{6}$.'),
      ],
    },
    notes: t('প্রতিটি ধাপের আগে জিজ্ঞেস করুন: এরপর কী করব?', 'Before each step, ask the class what comes next.'),
  }),
  quiz: (t) => ({
    type: 'quiz',
    prompt: t('কোনটি বাংলাদেশের রাজধানী?', 'Which is the capital of Bangladesh?'),
    options: [{ text: t('চট্টগ্রাম', 'Chattogram') }, { text: t('ঢাকা', 'Dhaka') }, { text: t('খুলনা', 'Khulna') }, { text: t('সিলেট', 'Sylhet') }],
    correct: [1],
    accepted: [],
    explanation: t('ঢাকা বাংলাদেশের রাজধানী।', 'Dhaka is the capital of Bangladesh.'),
  }),
  multi: (t) => ({
    type: 'multi',
    prompt: t('কোনগুলো মৌলিক সংখ্যা? সবগুলো বাছো।', 'Which are prime numbers? Pick all that apply.'),
    options: [{ text: '2' }, { text: '4' }, { text: '7' }, { text: '9' }],
    correct: [0, 2],
    accepted: [],
  }),
  truefalse: (t) => ({
    type: 'truefalse',
    prompt: t('পানি ১০০ ডিগ্রি সেলসিয়াসে ফোটে (সমুদ্রপৃষ্ঠে)।', 'Water boils at 100 °C at sea level.'),
    options: TRUE_FALSE,
    correct: [0],
    accepted: [],
  }),
  type: (t, lang) => ({
    type: 'type',
    prompt: t('সূর্য কোন দিকে ওঠে? এক শব্দে লেখো।', 'In which direction does the sun rise? One word.'),
    options: [],
    correct: [],
    accepted: lang === 'bn' ? ['পূর্ব', 'পুব'] : ['east', 'the east'],
  }),
  slider: (t) => ({
    type: 'slider',
    prompt: t('এক সপ্তাহে কত দিন?', 'How many days are there in a week?'),
    options: [],
    correct: [],
    accepted: [],
    slider: { min: 0, max: 10, step: 1, answer: 7, margin: 0 },
  }),
  order: (t) => ({
    type: 'order',
    prompt: t('ছোট থেকে বড় ক্রমে সাজাও।', 'Put these in order, smallest first.'),
    options: [{ text: '0.25' }, { text: '1/2' }, { text: '0.75' }, { text: '1' }],
    correct: [],
    accepted: [],
  }),
  poll: (t) => ({
    type: 'poll',
    prompt: t('আজকের বিষয়টি কতটা বুঝেছ?', 'How well did you follow today’s topic?'),
    options: [{ text: t('পুরোপুরি', 'Fully') }, { text: t('মোটামুটি', 'Mostly') }, { text: t('আরও অনুশীলন দরকার', 'Need more practice') }],
    correct: [],
    accepted: [],
    points: 'none',
  }),
  wordcloud: (t) => ({
    type: 'wordcloud',
    prompt: t('এক শব্দে: আজকের ক্লাস কেমন লাগল?', 'In one word: how was today’s class?'),
    options: [],
    correct: [],
    accepted: [],
    points: 'none',
  }),
  blanks: (t) => ({
    type: 'blanks',
    prompt: t('খালি জায়গা পূরণ করো।', 'Fill in the blanks.'),
    options: [],
    correct: [],
    accepted: [],
    cloze: t('পৃথিবী [সূর্যের|সূর্য] চারদিকে ঘোরে, আর চাঁদ ঘোরে [পৃথিবীর|পৃথিবী] চারদিকে।', 'The Earth goes round the [Sun], and the Moon goes round the [Earth].'),
  }),
  number: (t) => ({
    type: 'number',
    // Also shows maths in question text: LaTeX between dollar signs.
    prompt: t('সমাধান করো: $2x + 3 = 11$। $x$ কত?', 'Solve $2x + 3 = 11$. What is $x$?'),
    options: [],
    correct: [],
    accepted: [],
    number: { answer: 4, tolerance: 0 },
  }),
  match: (t) => ({
    type: 'match',
    prompt: t('প্রতিটি প্রাণীর সঙ্গে তার খাবার মেলাও।', 'Match each animal with its food.'),
    options: [{ text: t('গরু', 'Cow') }, { text: t('বাঘ', 'Tiger') }, { text: t('মৌমাছি', 'Bee') }],
    pairs: [{ text: t('ঘাস', 'Grass') }, { text: t('মাংস', 'Meat') }, { text: t('ফুলের রস', 'Nectar') }],
    correct: [],
    accepted: [],
  }),
  classify: (t) => ({
    type: 'classify',
    prompt: t('প্রতিটিকে সঠিক দলে রাখো।', 'Sort each into the right group.'),
    groups: [t('জোড়', 'Even'), t('বিজোড়', 'Odd')],
    options: [{ text: '12' }, { text: '7' }, { text: '30' }, { text: '15' }],
    correct: [0, 1, 0, 1],
    accepted: [],
  }),
  pin: (t) => ({
    type: 'pin',
    prompt: t('ত্রিভুজটিতে ট্যাপ করো।', 'Tap the triangle.'),
    options: [],
    correct: [],
    accepted: [],
    image: SHAPES_SVG,
    target: { x: 65, y: 50, r: 10 },
  }),
  audio: (t, lang) => ({
    type: 'audio',
    prompt: t('শোনো, তারপর সঠিক উত্তর বাছো।', 'Listen, then pick the right answer.'),
    say: { text: t('তিন আর চার যোগ করলে কত হয়?', 'What is three plus four?'), lang },
    options: [{ text: '6' }, { text: '7' }, { text: '8' }],
    correct: [1],
    accepted: [],
  }),
  expr: (t) => ({
    type: 'expr',
    prompt: t('একটি সার্কিটের আউটপুট 1 হয় যখন A আর B-এর ঠিক একটি 1। আউটপুটের বুলিয়ান রাশি লেখো।', 'A circuit outputs 1 when exactly one of A and B is 1. Write a Boolean expression for its output.'),
    options: [],
    correct: [],
    accepted: ["A'B + AB'"],
    exprMode: 'boolean',
    explanation: t(
      'যেকোনো সমতুল্য রাশি সঠিক, যেমন $\\overline{A}B + A\\overline{B}$ বা $(A + B)(\\overline{A} + \\overline{B})$।',
      'Any equivalent expression is right, e.g. $\\overline{A}B + A\\overline{B}$ or $(A + B)(\\overline{A} + \\overline{B})$.',
    ),
  }),
  truth: (t) => ({
    type: 'truth',
    prompt: t('রাশিটির সত্যক সারণির আউটপুট কলাম পূরণ করো।', 'Fill in the output column of the truth table.'),
    options: [],
    correct: [],
    accepted: ['AB + C'],
    truth: { mode: 'fill' },
    explanation: t('C = 1 হলে আউটপুট 1; নইলে A আর B দুটোই 1 হলে 1।', 'The output is 1 whenever C = 1, and otherwise only when both A and B are 1.'),
  }),
  numline: (t) => ({
    type: 'numline',
    prompt: t('সংখ্যারেখায় $\\frac{3}{4}$ কোথায়? ঠিক দাগে বসাও।', 'Where is $\\frac{3}{4}$ on the number line? Place it on the right mark.'),
    options: [],
    correct: [],
    accepted: [],
    line: { min: 0, max: 2, step: 1 / 4, answer: 3 / 4, margin: 0, frac: true },
    explanation: t('০ আর ১-এর মাঝে চারটি সমান ভাগ; তৃতীয় দাগটি $\\frac{3}{4}$।', 'Between 0 and 1 there are four equal parts; the third mark is $\\frac{3}{4}$.'),
  }),
  code: (t) => ({
    type: 'code',
    prompt: t('এই প্রোগ্রামটি কী ছাপবে?', 'What does this program print?'),
    options: [],
    correct: [],
    accepted: ['6'],
    code: { lang: 'python', mode: 'output', src: 'total = 0\nfor i in range(1, 4):\n    total += i\nprint(total)' },
    time: 60,
    explanation: t('লুপে i হয় 1, 2 আর 3; তাই total = 1 + 2 + 3 = 6।', 'The loop runs with i = 1, 2 and 3, so total = 1 + 2 + 3 = 6.'),
  }),
  rating: (t) => ({
    type: 'rating',
    prompt: t('আজকের পাঠ কতটা সহজ লাগল?', 'How easy was today’s lesson?'),
    options: [],
    correct: [],
    accepted: [],
    points: 'none',
    scale: { max: 5, low: t('খুব কঠিন', 'Very hard'), high: t('খুব সহজ', 'Very easy') },
  }),
  likert: (t) => ({
    type: 'likert',
    prompt: t('দলে কাজ করলে আমি বেশি শিখি।', 'I learn more when I work in a group.'),
    options: [],
    correct: [],
    accepted: [],
    points: 'none',
  }),
  brainstorm: (t) => ({
    type: 'brainstorm',
    prompt: t('বিদ্যুৎ বাঁচানোর উপায় কী কী? তিনটি পর্যন্ত লেখো।', 'Ways to save electricity: write up to three.'),
    options: [],
    correct: [],
    accepted: [],
    points: 'none',
    time: 90,
  }),
  open: (t) => ({
    type: 'open',
    prompt: t('গাছ কেন আমাদের জন্য দরকারি? দুই-তিন বাক্যে লেখো।', 'Why are trees important to us? Answer in two or three sentences.'),
    options: [],
    correct: [],
    accepted: [],
    guide: t('অক্সিজেন দেয়, ছায়া দেয়, খাবার ও কাঠ দেয়, মাটি ধরে রাখে। যেকোনো দুটি কারণ = পুরো নম্বর।', 'Gives oxygen, shade, food and wood; holds the soil. Any two reasons = full marks.'),
  }),
}

/** Every question type, in the order the template shows them. */
export const TEMPLATE_TYPES = Object.keys(EXAMPLES) as QType[]

/** One fresh example of `type` (new id each time), with the quiz's default time. */
export function templateQuestion(type: QType, lang: Lang, time: number | null): Question {
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en)
  const e = EXAMPLES[type](t, lang)
  const own = type === 'open' && time !== null ? Math.max(time, OPEN_TIME) : time
  return { points: 'standard', ...e, id: newId(), time: e.time !== undefined ? e.time : own }
}

/** The whole template: one example of every type (or of the chosen ones). */
export const templateQuestions = (lang: Lang, time: number | null, types: QType[] = TEMPLATE_TYPES) => types.map((ty) => templateQuestion(ty, lang, time))
