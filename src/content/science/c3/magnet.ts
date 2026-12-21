import { b, q } from '../make'
import type { Experiment } from '../types'

export const magnet: Experiment = {
  id: 'c3-sci-magnet',
  classNo: 3,
  source: { bookId: 'c3-science', page: 51 },
  sim: 'magnets',
  title: b('বিভিন্ন পদার্থের প্রতি চুম্বকের আচরণ', 'What does a magnet pull?'),
  question: b('চুম্বক কি সব জিনিসকেই কাছে টানে?', 'Does a magnet pull every kind of thing?'),
  materials: [b('একটি চুম্বক', 'A magnet'), b('সেফটি পিন, কাগজ, প্লাস্টিকের মগ', 'A safety pin, paper, a plastic mug'), b('লোহার নাট-বল্টু, জানালার গ্রিল', 'An iron nut and bolt, a window grill')],
  safety: {
    grownUp: false,
    notes: [b('চুম্বক মোবাইল ফোন ও ঘড়ি থেকে দূরে রাখি।', 'Keep the magnet away from phones and watches.'), b('ছোটো চুম্বক মুখে দিই না।', 'Never put small magnets in the mouth.')],
  },
  scene: 'magnet',
  steps: [
    {
      say: b('জিনিসগুলো সারি করে রাখি: সেফটি পিন, কাগজ, প্লাস্টিকের মগ, লোহার নাট আর জানালার গ্রিল।', 'Line up the things: a safety pin, paper, a plastic mug, an iron nut and a window grill.'),
      scene: { at: -1 },
    },
    { say: b('চুম্বকটি সেফটি পিনের কাছে আনি। পিনটি লাফিয়ে চুম্বকে লেগে গেল!', 'Bring the magnet near the safety pin. The pin jumps onto the magnet!'), scene: { at: 0, pin: true } },
    { say: b('এবার কাগজ আর প্লাস্টিকের মগ। কিছুই ঘটে না।', 'Now the paper and the plastic mug. Nothing happens.'), scene: { at: 2, pin: true } },
    { say: b('লোহার নাটের কাছে আনি। নাটটিও চুম্বকে লেগে গেল।', 'Bring it near the iron nut. The nut sticks too.'), scene: { at: 3, pin: true, nut: true } },
    {
      say: b('জানালার লোহার গ্রিলে ধরলে চুম্বক নিজেই গ্রিলে আটকে থাকে।', 'Hold it to the iron window grill: the magnet itself holds on to the grill.'),
      scene: { at: 4, pin: true, nut: true, grill: true },
    },
  ],
  home: {
    grownUp: false,
    need: [b('একটি ফ্রিজ চুম্বক বা খেলনা চুম্বক', 'A fridge magnet or a toy magnet'), b('সেফটিপিন, কাগজ, প্লাস্টিকের চামচ, চাবি, পয়সা', 'A safety pin, paper, a plastic spoon, a key, a coin')],
    steps: [
      b('জিনিসগুলো টেবিলে সারি করে রাখো।', 'Line the things up on a table.'),
      b('আগে অনুমান করো কোনগুলো চুম্বক টানবে।', 'First guess which ones the magnet will pull.'),
      b('এবার চুম্বক একটি একটি করে জিনিসের কাছে আনো।', 'Now bring the magnet close to each thing, one by one.'),
    ],
    ask: b('কোনগুলো চুম্বকে লেগে গেল?', 'Which things stuck to the magnet?'),
    choices: [b('শুধু লোহার জিনিস, যেমন সেফটিপিন', 'Only iron things, like the safety pin'), b('সব জিনিস', 'Everything'), b('শুধু কাগজ আর প্লাস্টিক', 'Only the paper and the plastic')],
  },
  predict: q(b('এই জিনিসগুলোর মধ্যে চুম্বক কোনটিকে টানবে?', 'Which of these will the magnet pull?'), [b('সেফটি পিন', 'The safety pin'), b('কাগজ', 'The paper'), b('প্লাস্টিকের মগ', 'The plastic mug')]),
  result: b(
    'চুম্বক লোহা দিয়ে তৈরি জিনিসকে কাছে টানে, যেমন সেফটি পিন, নাট-বল্টু আর জানালার গ্রিল। কাগজ, প্লাস্টিক, কাঠ বা কাচকে চুম্বক টানে না।',
    'A magnet pulls things made of iron, such as a safety pin, a nut and bolt and a window grill. It does not pull paper, plastic, wood or glass.',
  ),
  explain: [
    q(b('চুম্বক কোন ধরনের জিনিসকে টানে?', 'What kind of things does a magnet pull?'), [
      b('লোহার তৈরি জিনিস', 'Things made of iron'),
      b('সব জিনিস', 'All things'),
      b('শুধু প্লাস্টিকের জিনিস', 'Only plastic things'),
    ]),
    q(b('কোনটিকে চুম্বক টানবে না?', 'Which one will a magnet not pull?'), [b('কাগজ', 'Paper'), b('লোহার পেরেক', 'An iron nail'), b('সেফটি পিন', 'A safety pin')]),
    q(b('বাড়িতে চুম্বক কোথায় আটকে থাকবে?', 'Where at home will a magnet stick?'), [b('লোহার গ্রিলে', 'On an iron grill'), b('কাঠের দরজায়', 'On a wooden door'), b('কাচের জানালায়', 'On a glass window')]),
  ],
}
