import { b, q } from '../make'
import type { Experiment } from '../types'

export const moonPhases: Experiment = {
  id: 'c4-sci-moon-phases',
  classNo: 4,
  source: { bookId: 'c4-science', page: 96 },
  title: b('পূর্ণিমা ও অমাবস্যার মডেল', 'Full moon and new moon model'),
  question: b('চাঁদের আকৃতি মাসজুড়ে বদলায় কেন, আর পূর্ণিমা ও অমাবস্যা কীভাবে হয়?', 'Why does the Moon’s shape change through the month, and how do full moon and new moon happen?'),
  materials: [b('বিভিন্ন রঙের কাগজ', 'Coloured paper'), b('সাদা সুতা', 'White thread'), b('কলম', 'A pen')],
  safety: { grownUp: false, notes: [b('কখনো সরাসরি সূর্যের দিকে তাকাই না।', 'Never look straight at the Sun.')] },
  scene: 'moonPhases',
  steps: [
    {
      say: b('কাগজ কেটে একটি বড় হলুদ সূর্য, একটি নীল পৃথিবী আর সুতায় বাঁধা একটি ছোটো চাঁদ বানাই।', 'Cut a big yellow Sun, a blue Earth and a small Moon on a thread out of paper.'),
      scene: { pos: 0, view: false },
    },
    { say: b('সূর্য সবসময় চাঁদের যে অর্ধেক তার দিকে থাকে, সেটি আলোকিত করে।', 'The Sun always lights the half of the Moon that faces it.'), scene: { pos: 0, view: false, lit: true } },
    {
      say: b(
        'চাঁদ যখন পৃথিবী ও সূর্যের মাঝখানে, আলোকিত অংশ পৃথিবীর উল্টো দিকে থাকে। আমরা চাঁদ দেখি না: অমাবস্যা।',
        'When the Moon is between the Earth and the Sun, its lit half faces away from us. We see no Moon: new moon.',
      ),
      scene: { pos: 0, view: true, lit: true },
    },
    {
      say: b('চাঁদ কক্ষপথের এক-চতুর্থাংশ ঘুরলে আমরা অর্ধেক আলোকিত চাঁদ দেখি: প্রথম চতুর্থাংশ।', 'A quarter of the way round, we see half of the Moon lit: first quarter.'),
      scene: { pos: 1, view: true, lit: true },
    },
    {
      say: b('পৃথিবী যখন সূর্য ও চাঁদের মাঝখানে, চাঁদের পুরো আলোকিত অংশ আমাদের দিকে: পূর্ণিমা।', 'When the Earth is between the Sun and the Moon, the whole lit half faces us: full moon.'),
      scene: { pos: 2, view: true, lit: true },
    },
    {
      say: b('এরপর আলোকিত অংশ কমতে থাকে: শেষ চতুর্থাংশ। পুরো চক্র শেষ হতে প্রায় ২৯.৫ দিন লাগে।', 'Then the lit part shrinks again: last quarter. The whole cycle takes about 29.5 days.'),
      scene: { pos: 3, view: true, lit: true },
    },
  ],
  home: {
    grownUp: false,
    need: [b('একটি টর্চ (সূর্য)', 'A torch (the Sun)'), b('একটি সাদা বল বা কমলা (চাঁদ)', 'A white ball or an orange (the Moon)')],
    steps: [
      b('অন্ধকার ঘরে টর্চটি টেবিলে রেখে জ্বালাও। তুমি নিজে পৃথিবী।', 'In a dark room, put the lit torch on a table. You are the Earth.'),
      b('বলটি হাতে ধরে টর্চের দিকে মুখ করে দাঁড়াও। বলের কতটা আলোকিত দেখছ?', 'Hold the ball and face the torch. How much of the ball looks lit?'),
      b('এবার টর্চের দিকে পিঠ দিয়ে বলটি মাথার একটু ওপরে ধরো।', 'Now turn your back to the torch and hold the ball a little above your head.'),
    ],
    ask: b('টর্চের দিকে পিঠ দিলে বলটি কেমন দেখাল?', 'How did the ball look with your back to the torch?'),
    choices: [b('পুরো গোল আলোকিত, পূর্ণিমার মতো', 'Fully lit, like a full moon'), b('পুরো অন্ধকার, অমাবস্যার মতো', 'All dark, like a new moon'), b('অর্ধেক আলোকিত', 'Half lit')],
  },
  predict: q(b('পূর্ণিমার সময় পৃথিবী, চাঁদ ও সূর্য কীভাবে থাকে?', 'At full moon, how are the Earth, Moon and Sun placed?'), [
    b('পৃথিবী সূর্য ও চাঁদের মাঝখানে', 'The Earth is between the Sun and the Moon'),
    b('চাঁদ পৃথিবী ও সূর্যের মাঝখানে', 'The Moon is between the Earth and the Sun'),
    b('চাঁদ সূর্যের পেছনে', 'The Moon is behind the Sun'),
  ]),
  result: b(
    'চাঁদের নিজের আলো নেই; সূর্যের আলো চাঁদে পড়ে প্রতিফলিত হয়। চাঁদ পৃথিবীর চারদিকে ঘোরার সময় তার আলোকিত অর্ধেকের যতটুকু আমাদের দিকে থাকে, ততটুকুই আমরা দেখি। তাই প্রায় ২৯.৫ দিনে অমাবস্যা থেকে পূর্ণিমা হয়ে আবার অমাবস্যা আসে।',
    'The Moon has no light of its own; it reflects sunlight. As it goes round the Earth, we see only the part of its lit half that faces us. So in about 29.5 days it goes from new moon to full moon and back to new moon.',
  ),
  explain: [
    q(b('অমাবস্যার সময় চাঁদ কোথায় থাকে?', 'Where is the Moon at new moon?'), [
      b('পৃথিবী ও সূর্যের মাঝখানে', 'Between the Earth and the Sun'),
      b('পৃথিবীর পেছনে, সূর্যের উল্টো দিকে', 'Behind the Earth, away from the Sun'),
      b('সূর্যের ভেতরে', 'Inside the Sun'),
    ]),
    q(b('চাঁদকে উজ্জ্বল দেখায় কেন?', 'Why does the Moon look bright?'), [
      b('সূর্যের আলো প্রতিফলিত করে', 'It reflects sunlight'),
      b('নিজেই আলো তৈরি করে', 'It makes its own light'),
      b('এতে আগুন জ্বলে', 'It is on fire'),
    ]),
    q(b('অমাবস্যা থেকে পরের অমাবস্যা পর্যন্ত কত দিন লাগে?', 'How long from one new moon to the next?'), [b('প্রায় ২৯.৫ দিন', 'About 29.5 days'), b('৭ দিন', '7 days'), b('৩৬৫ দিন', '365 days')]),
  ],
}
