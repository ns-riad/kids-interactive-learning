import { b, q } from '../make'
import type { Experiment } from '../types'

export const lever: Experiment = {
  id: 'c5-sci-lever',
  classNo: 5,
  source: { bookId: 'c5-science', page: 67 },
  sim: 'lever',
  title: b('সরল যন্ত্র দিয়ে কাজ করি (লিভার)', 'A lever'),
  question: b('লিভার কীভাবে কম বলে ভারী জিনিস তুলতে সাহায্য করে?', 'How does a lever help lift a load with less force?'),
  materials: [b('একটি কাঠি বা স্কেল', 'A stick or ruler'), b('একটি পেনসিল (ভিত্তি)', 'A pencil (the pivot)'), b('ছোটো পাথর', 'A small stone')],
  safety: { grownUp: false, notes: [b('পাথর যেন কারও দিকে ছিটকে না যায়, আলতো করে চাপ দিই।', 'Press gently so the stone does not fly at anyone.')] },
  scene: 'lever',
  steps: [
    { say: b('টেবিলে একটি পেনসিল রাখি। এটিই ভিত্তি বা ফালক্রাম।', 'Lay a pencil on the table. This is the pivot, or fulcrum.'), scene: { pivot: 0.5 } },
    { say: b('পেনসিলের উপর স্কেলটি রাখি, যেন ঢেঁকির মতো ওঠানামা করে।', 'Lay the ruler across the pencil so it rocks like a seesaw.'), scene: { pivot: 0.5, ruler: true } },
    { say: b('স্কেলের এক প্রান্তে একটি ছোটো পাথর রাখি। এটিই ভার বা লোড।', 'Put a small stone on one end of the ruler. This is the load.'), scene: { pivot: 0.5, ruler: true, stone: true } },
    { say: b('অন্য প্রান্তে আঙুলে চাপ দিই। পাথরটি উপরে ওঠে।', 'Press the other end with a finger. The stone goes up.'), scene: { pivot: 0.5, ruler: true, stone: true, press: true, effort: 2 } },
    {
      say: b('পেনসিলটি পাথরের দিকে সরাই। এবার খুব কম চাপেই পাথর ওঠে!', 'Move the pencil closer to the stone. Now a much smaller push lifts it!'),
      scene: { pivot: 0.28, ruler: true, stone: true, press: true, effort: 1 },
    },
    {
      say: b('পেনসিলটি পাথর থেকে দূরে সরালে অনেক বেশি চাপ লাগে।', 'Move the pencil far from the stone: it takes a much bigger push.'),
      scene: { pivot: 0.72, ruler: true, stone: true, press: true, effort: 3 },
    },
  ],
  home: {
    grownUp: false,
    need: [b('একটি লম্বা স্কেল, একটি গোল পেনসিল', 'A long ruler and a round pencil'), b('একটি ছোটো বই বা কয়েকটি পয়সা (বোঝা)', 'A small book or a few coins (the load)')],
    steps: [
      b('পেনসিলটি টেবিলে রেখে তার ওপর স্কেল আড়াআড়ি রাখো।', 'Lay the pencil on the table and rest the ruler across it.'),
      b('স্কেলের এক মাথায় বোঝা রাখো, অন্য মাথায় আঙুল দিয়ে চাপ দাও।', 'Put the load on one end and press the other end with a finger.'),
      b('পেনসিলটি বোঝার কাছে সরাও, তারপর দূরে সরাও। প্রতিবার চাপ দিয়ে দেখো।', 'Move the pencil close to the load, then far from it. Press each time.'),
    ],
    ask: b('কখন বোঝা তুলতে সবচেয়ে কম জোর লাগল?', 'When did lifting the load take the least force?'),
    choices: [b('পেনসিল বোঝার কাছে থাকলে', 'With the pencil close to the load'), b('পেনসিল আঙুলের কাছে থাকলে', 'With the pencil close to my finger'), b('সবসময় একই', 'Always the same')],
  },
  predict: q(b('পেনসিলটি পাথরের কাছে সরালে পাথর তুলতে কেমন লাগবে?', 'If the pencil moves closer to the stone, how will lifting feel?'), [
    b('আরও সহজ', 'Easier'),
    b('আরও কঠিন', 'Harder'),
    b('একই রকম', 'The same'),
  ]),
  result: b(
    'লিভারের তিনটি অংশ: ভিত্তি (ফালক্রাম), ভার আর বল (যেখানে চাপ দিই)। ভিত্তি থেকে বল প্রয়োগের দূরত্ব যত বেশি আর ভারের দূরত্ব যত কম, তত কম বলে ভার তোলা যায়। নলকূপের হাতল, ঢেঁকি আর কাঁচি লিভারের উদাহরণ।',
    'A lever has three parts: the pivot (fulcrum), the load and the effort (where we push). The farther the effort is from the pivot and the closer the load, the less force we need. A tube-well handle, a seesaw and scissors are levers.',
  ),
  explain: [
    q(b('এই পরীক্ষায় পেনসিলটি লিভারের কোন অংশ?', 'In this experiment, which part of the lever is the pencil?'), [
      b('ভিত্তি (ফালক্রাম)', 'The pivot (fulcrum)'),
      b('ভার', 'The load'),
      b('বল', 'The effort'),
    ]),
    q(b('নলকূপের হাতল কোন সরল যন্ত্র?', 'What simple machine is a tube-well handle?'), [b('লিভার', 'A lever'), b('পুলি', 'A pulley'), b('চাকা', 'A wheel')]),
    q(b('কখন কম বলে ভার তোলা যায়?', 'When can a load be lifted with less force?'), [
      b('বলের দিকের বাহু লম্বা হলে', 'When the effort arm is longer'),
      b('ভারের দিকের বাহু লম্বা হলে', 'When the load arm is longer'),
      b('স্কেল না থাকলে', 'When there is no ruler'),
    ]),
  ],
}
