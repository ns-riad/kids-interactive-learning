import { b, q } from '../make'
import type { Experiment } from '../types'

export const greenhouse: Experiment = {
  id: 'c5-sci-greenhouse',
  classNo: 5,
  source: { bookId: 'c5-science', page: 109 },
  title: b('পরীক্ষণে গ্রিনহাউস প্রভাব', 'Greenhouse in a glass'),
  question: b('পৃথিবী দিন দিন গরম হচ্ছে কেন?', 'Why is the Earth getting warmer?'),
  materials: [b('সমান আকারের কয়েক টুকরা বরফ', 'A few same-sized ice cubes'), b('দুটি প্লেট', 'Two plates'), b('একটি কাচের গ্লাস', 'A glass'), b('রোদ', 'Sunshine')],
  safety: { grownUp: false, notes: [b('কাচের গ্লাস সাবধানে ধরি।', 'Handle the glass carefully.'), b('কখনো সরাসরি সূর্যের দিকে তাকাই না।', 'Never look straight at the Sun.')] },
  scene: 'greenhouse',
  steps: [
    { say: b('দুটি প্লেটে সমান আকারের বরফের টুকরা রাখি।', 'Put same-sized ice cubes on two plates.'), scene: { a: 0, b: 0 } },
    { say: b('একটি প্লেটের বরফ উল্টো করা কাচের গ্লাস দিয়ে ঢেকে দিই।', 'Cover the ice on one plate with an upside-down glass.'), scene: { a: 0, b: 0, glass: true } },
    { say: b('দুটি প্লেটই রোদে রাখি।', 'Put both plates in the sunshine.'), scene: { a: 0, b: 0, glass: true, sun: true } },
    { say: b('কিছুক্ষণ পর: গ্লাসে ঢাকা বরফ বেশি দ্রুত গলছে।', 'After a while: the ice under the glass is melting faster.'), scene: { a: 0.6, b: 0.3, glass: true, sun: true, trap: true } },
    {
      say: b('আরও পরে: গ্লাসের নিচের বরফ পুরো গলে গেছে, খোলা প্লেটে এখনো কিছু বরফ আছে।', 'Later: the ice under the glass has all melted; the open plate still has some ice.'),
      scene: { a: 1, b: 0.6, glass: true, sun: true, trap: true },
    },
  ],
  home: {
    grownUp: false,
    steps: [
      b('দুটি প্লেটে একই মাপের একটি করে বরফের টুকরা রাখো।', 'Put an ice cube of the same size on each of two plates.'),
      b('একটি বরফ উল্টো করা কাচের গ্লাস দিয়ে ঢেকে দাও। কাচ সাবধানে ধরো।', 'Cover one with an upside-down glass. Handle the glass carefully.'),
      b('দুটি প্লেট রোদে রেখে দেখো কোনটি আগে গলে।', 'Put both plates in the sun and watch which melts first.'),
    ],
    ask: b('কোন বরফ আগে গলল?', 'Which ice cube melted first?'),
    choices: [b('গ্লাসের নিচের বরফ', 'The one under the glass'), b('খোলা বরফ', 'The uncovered one'), b('দুটো একসাথে', 'Both at the same time')],
  },
  predict: q(b('কোন প্লেটের বরফ আগে গলবে?', 'Which plate’s ice will melt first?'), [
    b('গ্লাসে ঢাকা প্লেটের', 'The one under the glass'),
    b('খোলা প্লেটের', 'The open one'),
    b('দুটি একসাথে', 'Both at the same time'),
  ]),
  result: b(
    'সূর্যের তাপ সহজেই কাচের ভেতরে ঢোকে, কিন্তু ভেতর থেকে সহজে বের হতে পারে না। তাই গ্লাসের ভেতরটা বেশি গরম হয় এবং বরফ আগে গলে। বায়ুমণ্ডলের কার্বন ডাই-অক্সাইডের মতো গ্রিনহাউস গ্যাস পৃথিবীর জন্য এই কাচের মতো কাজ করে; এ গ্যাস বাড়লে পৃথিবী গরম হয়।',
    'The Sun’s heat gets into the glass easily but cannot easily get out. So the inside gets warmer and the ice melts first. Greenhouse gases such as carbon dioxide act like this glass for the whole Earth; as they increase, the Earth warms.',
  ),
  explain: [
    q(b('গ্লাসের ভেতর বেশি গরম হলো কেন?', 'Why did it get warmer under the glass?'), [
      b('তাপ ঢোকে কিন্তু সহজে বের হতে পারে না', 'Heat gets in but cannot easily get out'),
      b('কাচ নিজে তাপ তৈরি করে', 'Glass makes its own heat'),
      b('কাচ বরফকে টেনে নেয়', 'Glass pulls the ice'),
    ]),
    q(b('পৃথিবীর জন্য এই "কাচ" কোনটি?', 'For the Earth, what acts like this "glass"?'), [
      b('কার্বন ডাই-অক্সাইডের মতো গ্রিনহাউস গ্যাস', 'Greenhouse gases such as carbon dioxide'),
      b('চাঁদ', 'The Moon'),
      b('সমুদ্রের ঢেউ', 'Sea waves'),
    ]),
    q(b('দুই প্লেটে সমান আকারের বরফ নেওয়া হলো কেন?', 'Why were the ice cubes on both plates the same size?'), [
      b('যাতে পার্থক্য শুধু গ্লাসের কারণে হয়', 'So the only difference is the glass'),
      b('যাতে বরফ কম লাগে', 'To use less ice'),
      b('কোনো কারণ নেই', 'For no reason'),
    ]),
  ],
}
