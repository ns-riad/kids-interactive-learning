import { b, q } from '../make'
import type { Experiment } from '../types'

export const xFloat: Experiment = {
  id: 'c3-sci-x-float',
  classNo: 3,
  source: null,
  extraOf: 'c3-sci-shapes',
  near: { bookId: 'c3-science', page: 44 },
  sim: 'float-sink',
  title: b('ভাসে না ডোবে? আগে অনুমান করি', 'Sink or float? Guess first'),
  question: b('কোন জিনিস পানিতে ভাসে আর কোনটি ডুবে যায়? বড় জিনিস কি সবসময় ডোবে?', 'Which things float in water and which sink? Do big things always sink?'),
  materials: [
    b('এক বালতি পানি', 'A bucket of water'),
    b('একটি লেবু ও একটি আলু', 'A lemon and a potato'),
    b('একটি পয়সা', 'A coin'),
    b('একটি স্টিলের চামচ ও একটি প্লাস্টিকের চামচ', 'A steel spoon and a plastic spoon'),
    b('একটি বড় পাতা', 'A big leaf'),
  ],
  safety: { grownUp: false, notes: [b('মেঝেতে পানি পড়লে মুছে ফেলি, পিছলে পড়তে পারি।', 'Mop up spilt water so no one slips.'), b('ছোটো জিনিস মুখে দিই না।', 'Never put small things in your mouth.')] },
  scene: 'xFloat',
  steps: [
    { say: b('বালতিতে পানি নিই। প্রতিটি জিনিস ছাড়ার আগে বলি: ভাসবে না ডুববে?', 'Fill the bucket with water. Before dropping each thing, say: will it float or sink?'), scene: { drop: 0 } },
    { say: b('লেবু ছেড়ে দিই। লেবু ভাসে!', 'Drop the lemon in. The lemon floats!'), scene: { drop: 1 } },
    { say: b('এবার আলু। আলু ডুবে যায়।', 'Now the potato. The potato sinks.'), scene: { drop: 2 } },
    { say: b('ছোট্ট পয়সাটিও ডুবে যায়।', 'The tiny coin sinks too.'), scene: { drop: 3 } },
    { say: b('স্টিলের চামচ ডোবে, কিন্তু প্লাস্টিকের চামচ ভাসে।', 'The steel spoon sinks, but the plastic spoon floats.'), scene: { drop: 5 } },
    { say: b('বড় পাতাটি ভাসে। ছোটো পয়সা ডোবে, বড় পাতা ভাসে!', 'The big leaf floats. A small coin sinks, a big leaf floats!'), scene: { drop: 6, sort: true } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি বালতিতে পানি নাও আর জিনিসগুলো পাশে রাখো।', 'Fill a bucket with water and put the things beside it.'),
      b('প্রতিটি জিনিস ছাড়ার আগে বলো: ভাসবে না ডুববে?', 'Before dropping each thing, say: will it float or sink?'),
      b('একটি একটি করে পানিতে ছাড়ো আর দেখো। শেষে মেঝে মুছে দাও।', 'Drop them in one at a time and watch. Mop up afterwards.'),
    ],
    ask: b('তোমার অনুমান কতগুলো মিলল?', 'How many of your guesses were right?'),
    choices: [b('বেশিরভাগ মিলেছে', 'Most of them'), b('অর্ধেকের মতো', 'About half'), b('খুব কম', 'Very few')],
  },
  predict: q(b('কোনটি পানিতে ভাসবে বলে মনে হয়?', 'Which one do you think will float?'), [b('প্লাস্টিকের চামচ', 'The plastic spoon'), b('স্টিলের চামচ', 'The steel spoon'), b('পয়সা', 'The coin')]),
  result: b(
    'ভাসা বা ডোবা জিনিসের আকারের উপর নির্ভর করে না। নিজের আকারের তুলনায় যে জিনিস ভারী, সেটি ডোবে (পয়সা, স্টিলের চামচ, আলু)। নিজের আকারের তুলনায় যে জিনিস হালকা, সেটি ভাসে (পাতা, প্লাস্টিকের চামচ, লেবু)।',
    'Floating does not depend on size. Things that are heavy for their size sink (the coin, the steel spoon, the potato). Things that are light for their size float (the leaf, the plastic spoon, the lemon).',
  ),
  explain: [
    q(b('ছোটো পয়সা ডোবে কিন্তু বড় পাতা ভাসে। কেন?', 'A small coin sinks but a big leaf floats. Why?'), [
      b('পয়সা নিজের আকারের তুলনায় ভারী', 'The coin is heavy for its size'),
      b('ছোটো জিনিস সবসময় ডোবে', 'Small things always sink'),
      b('পাতা পানি পছন্দ করে', 'Leaves like water'),
    ]),
    q(b('একই আকারের স্টিল ও প্লাস্টিকের চামচের মধ্যে কোনটি ভাসে?', 'Of a steel spoon and a plastic spoon of the same size, which floats?'), [
      b('প্লাস্টিকের চামচ', 'The plastic spoon'),
      b('স্টিলের চামচ', 'The steel spoon'),
      b('দুটিই ডোবে', 'Both sink'),
    ]),
    q(b('ঠিক পরীক্ষার জন্য প্রতিটি জিনিস ছাড়ার আগে কী করি?', 'What do we do before dropping each thing, to test well?'), [
      b('আগে অনুমান করি', 'We guess first'),
      b('জিনিসটি ধুয়ে ফেলি', 'We wash it'),
      b('পানি বদলে ফেলি', 'We change the water'),
    ]),
  ],
}
