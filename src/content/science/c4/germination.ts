import { b, q } from '../make'
import type { Experiment } from '../types'

export const germination: Experiment = {
  id: 'c4-sci-germination',
  classNo: 4,
  source: { bookId: 'c4-science', page: 1 },
  sim: 'germination',
  title: b('বীজের অঙ্কুরোদ্গম পরীক্ষা', 'Seed germination test'),
  question: b('একটি বীজ থেকে চারা গজাতে কী কী লাগে?', 'What does a seed need to sprout into a seedling?'),
  materials: [b('তিনটি ছোলা বীজ', 'Three chickpea seeds'), b('একটি কাঠি ও সুতা', 'A stick and thread'), b('একটি স্বচ্ছ গ্লাস বা বিকার ও পানি', 'A clear glass or beaker and water')],
  safety: { grownUp: false, notes: [b('কাচের গ্লাস সাবধানে ধরি।', 'Handle the glass carefully.')] },
  scene: 'germination',
  steps: [
    { say: b('একটি কাঠিতে তিনটি ছোলা বীজ বাঁধি: একটি উপরে, একটি মাঝে, একটি নিচে।', 'Tie three chickpea seeds to a stick: one at the top, one in the middle, one at the bottom.'), scene: { day: 0 } },
    {
      say: b(
        'কাঠিটি গ্লাসে রেখে এমনভাবে পানি ঢালি যাতে নিচের বীজ পানিতে ডুবে থাকে, মাঝের বীজ পানির উপরিতল ছুঁয়ে থাকে, আর উপরের বীজ শুকনো থাকে।',
        'Stand the stick in the glass and pour water so the bottom seed is under water, the middle seed just touches the surface and the top seed stays dry.',
      ),
      scene: { day: 0, water: true },
    },
    { say: b('গ্লাসটি আলো-বাতাস আছে এমন উষ্ণ জায়গায় কয়েক দিন রাখি।', 'Keep the glass in a warm place with light and air for a few days.'), scene: { day: 1, water: true } },
    { say: b('তৃতীয় দিন: মাঝের বীজটি ফুলে উঠেছে, ছোট্ট একটি মূল বেরিয়েছে।', 'Day 3: the middle seed has swollen and a tiny root has come out.'), scene: { day: 3, water: true, sprout: 0.4 } },
    {
      say: b(
        'পঞ্চম দিন: মাঝের বীজে মূল আর কচি কাণ্ড দুটোই গজিয়েছে। উপরের শুকনো বীজ আর নিচের ডুবে থাকা বীজ ভালোভাবে গজায়নি।',
        'Day 5: the middle seed has a root and a young shoot. The dry top seed and the drowned bottom seed have not sprouted well.',
      ),
      scene: { day: 5, water: true, sprout: 1 },
    },
  ],
  home: {
    grownUp: false,
    need: [b('ছোলা বা মুগ ডাল', 'Chickpeas or mung beans'), b('তিনটি ছোটো বাটি, তুলা বা টিস্যু', 'Three small bowls, cotton wool or tissue')],
    steps: [
      b('প্রথম বাটিতে শুকনো তুলার ওপর কয়েকটি বীজ রাখো।', 'In the first bowl, put a few seeds on dry cotton.'),
      b('দ্বিতীয় বাটিতে ভেজা তুলার ওপর বীজ রাখো, প্রতিদিন তুলা ভিজিয়ে রাখো।', 'In the second, put seeds on wet cotton and keep it damp every day.'),
      b('তৃতীয় বাটিতে বীজ পুরো পানিতে ডুবিয়ে রাখো।', 'In the third, cover the seeds completely with water.'),
      b('তিন দিন পর তিনটি বাটি দেখো।', 'After three days, look at all three bowls.'),
    ],
    ask: b('কোন বাটির বীজ অঙ্কুরিত হলো?', 'In which bowl did the seeds sprout?'),
    choices: [b('ভেজা তুলার বাটিতে', 'The one on wet cotton'), b('শুকনো তুলার বাটিতে', 'The one on dry cotton'), b('পানিতে ডোবানো বাটিতে', 'The one under water')],
    days: 3,
  },
  predict: q(b('কোন বীজটি সবচেয়ে ভালোভাবে গজাবে?', 'Which seed will sprout best?'), [
    b('মাঝের বীজ, যা পানি ও বাতাস দুটোই পায়', 'The middle seed, which gets both water and air'),
    b('উপরের শুকনো বীজ', 'The dry top seed'),
    b('নিচের ডুবে থাকা বীজ', 'The bottom seed under water'),
  ]),
  result: b(
    'অঙ্কুরোদ্গমের জন্য পানি, বাতাস ও উপযুক্ত তাপ দরকার। উপরের বীজ পানি পায়নি, নিচের বীজ পানির নিচে বাতাস পায়নি। শুধু মাঝের বীজ সবকিছু পেয়েছে, তাই সেটি গজিয়েছে।',
    'A seed needs water, air and the right warmth to sprout. The top seed got no water, and the bottom seed got no air under the water. Only the middle seed got everything, so it sprouted.',
  ),
  explain: [
    q(b('উপরের বীজটি গজাল না কেন?', 'Why did the top seed not sprout?'), [b('পানি পায়নি', 'It got no water'), b('আলো পায়নি', 'It got no light'), b('বেশি বাতাস পেয়েছে', 'It got too much air')]),
    q(b('নিচের ডুবে থাকা বীজ ভালোভাবে গজাল না কেন?', 'Why did the drowned bottom seed not sprout well?'), [
      b('যথেষ্ট বাতাস পায়নি', 'It did not get enough air'),
      b('বেশি আলো পেয়েছে', 'It got too much light'),
      b('পানি পায়নি', 'It got no water'),
    ]),
    q(b('বীজ গজাতে কোনগুলো লাগে?', 'What does a seed need to sprout?'), [b('পানি, বাতাস ও উপযুক্ত তাপ', 'Water, air and the right warmth'), b('শুধু মাটি', 'Only soil'), b('শুধু অন্ধকার', 'Only darkness')]),
  ],
}
