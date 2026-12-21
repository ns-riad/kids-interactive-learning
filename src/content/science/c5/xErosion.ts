import { b, q } from '../make'
import type { Experiment } from '../types'

export const xErosion: Experiment = {
  id: 'c5-sci-x-erosion',
  classNo: 5,
  source: null,
  near: { bookId: 'c5-science', page: 80 },
  title: b('মাটির ঢালে বৃষ্টি', 'Rain on a hill of soil'),
  question: b('বৃষ্টির পানি কি খোলা মাটি আর ঘাসে ঢাকা মাটিকে একইভাবে ধুয়ে নেয়?', 'Does rain wash away bare soil and grass-covered soil in the same way?'),
  materials: [
    b('মাটিভর্তি দুটি ট্রে', 'Two trays of soil'),
    b('কিছু ঘাস বা পাতা', 'Some grass or leaves'),
    b('তলায় ছিদ্র করা একটি কাপ', 'A cup with small holes in the bottom'),
    b('এক বালতি পানি', 'A bucket of water'),
  ],
  safety: { grownUp: false, notes: [b('বাইরে করি, যেন ঘর নোংরা না হয়।', 'Do it outside so nothing gets messy.'), b('শেষে সাবান দিয়ে হাত ধুই।', 'Wash your hands with soap afterwards.')] },
  scene: 'erosion',
  steps: [
    {
      say: b('দুটি ট্রেতে মাটি দিয়ে ঢালু করে রাখি। একটির মাটি খোলা, অন্যটি ঘাস আর পাতায় ঢাকা।', 'Fill two trays with soil and tilt them. Leave one bare and cover the other with grass and leaves.'),
      scene: { rain: 0 },
    },
    { say: b('ছিদ্র করা কাপ দিয়ে দুই ট্রেতে সমান পানি ঢালি, যেন বৃষ্টি হচ্ছে।', 'Pour the same water on both trays through the cup with holes, like rain.'), scene: { rain: 1 } },
    { say: b('আরও বৃষ্টি: খোলা মাটি গড়িয়ে নিচে নামছে, পানি ঘোলা।', 'More rain: the bare soil slides down and the water is muddy.'), scene: { rain: 2 } },
    { say: b('ঘাসে ঢাকা মাটি জায়গায় আছে, নিচের পানি প্রায় পরিষ্কার।', 'The grass-covered soil stays in place, and the water below is nearly clear.'), scene: { rain: 3, labels: true } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('উঠানে দুটি ছোটো মাটির ঢিবি বানাও: একটি খালি, অন্যটিতে ঘাস বা পাতা বিছিয়ে দাও।', 'Outside, make two small heaps of soil: one bare, one covered with grass or leaves.'),
      b('ছিদ্র করা মগ দিয়ে দুটির ওপর একই পরিমাণ পানি বৃষ্টির মতো ঢালো।', 'Sprinkle the same amount of water over both from a cup with holes, like rain.'),
      b('নিচে গড়িয়ে আসা পানি দেখো। শেষে হাত ধোও।', 'Look at the water that runs down. Wash your hands afterwards.'),
    ],
    ask: b('কোন ঢিবি থেকে বেশি মাটি ধুয়ে গেল?', 'Which heap lost more soil?'),
    choices: [b('খালি ঢিবি', 'The bare one'), b('ঘাসে ঢাকা ঢিবি', 'The grass-covered one'), b('দুটো থেকে সমান', 'Both the same')],
  },
  predict: q(b('কোন ট্রের মাটি বেশি ধুয়ে যাবে?', 'Which tray will lose more soil?'), [
    b('খোলা মাটির ট্রে', 'The bare soil tray'),
    b('ঘাসে ঢাকা ট্রে', 'The grass-covered tray'),
    b('দুটি সমান', 'Both the same'),
  ]),
  result: b(
    'বৃষ্টি আর বয়ে যাওয়া পানি খোলা মাটি ধুয়ে নিয়ে যায়। একে মাটির ক্ষয় বলে। গাছের শিকড় মাটি আঁকড়ে ধরে আর ঘাস-পাতা বৃষ্টির ফোঁটার আঘাত থেকে মাটি রক্ষা করে। তাই পাহাড়ে আর নদীর পাড়ে গাছ লাগালে মাটির ক্ষয় কমে।',
    'Rain and running water carry bare soil away. This is called soil erosion. Plant roots hold the soil, and grass and leaves shield it from the raindrops. That is why planting trees on hills and riverbanks reduces erosion.',
  ),
  explain: [
    q(b('ঘাসে ঢাকা মাটি কম ধুয়ে যায় কেন?', 'Why does grass-covered soil wash away less?'), [
      b('শিকড় আর পাতা মাটি ধরে রাখে', 'Roots and leaves hold the soil'),
      b('ঘাস পানি তৈরি করে', 'Grass makes water'),
      b('ঘাসের মাটি ভারী', 'The soil under grass is heavier'),
    ]),
    q(b('নদীভাঙন কমাতে কী করা যায়?', 'What can reduce riverbank erosion?'), [
      b('পাড়ে গাছ লাগানো', 'Plant trees on the bank'),
      b('পাড়ের গাছ কেটে ফেলা', 'Cut down the trees on the bank'),
      b('পাড়ের মাটি খুঁড়ে ফেলা', 'Dig up the bank'),
    ]),
    q(b('দুই ট্রেতে সমান পানি ঢাললাম কেন?', 'Why did we pour the same amount of water on both trays?'), [
      b('যেন শুধু ঘাস থাকা-না-থাকাই আলাদা হয়', 'So that only the grass cover is different'),
      b('যেন ট্রে পরিষ্কার হয়', 'To clean the trays'),
      b('যেন পানি কম লাগে', 'To use less water'),
    ]),
  ],
}
