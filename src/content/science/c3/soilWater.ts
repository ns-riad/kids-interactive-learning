import { b, q } from '../make'
import type { Experiment } from '../types'

export const soilWater: Experiment = {
  id: 'c3-sci-soil-water',
  classNo: 3,
  source: { bookId: 'c3-science', page: 98 },
  sim: 'soil-drain',
  title: b('মাটির পানিধারণ ক্ষমতা', 'Which soil holds water?'),
  question: b('বেলে, দোআঁশ আর এঁটেল মাটির মধ্যে কোনটি সবচেয়ে বেশি পানি ধরে রাখে?', 'Of sandy soil, loam and clay, which one holds the most water?'),
  materials: [
    b('বেলে, দোআঁশ ও এঁটেল মাটি', 'Sandy soil, loam and clay'),
    b('তিনটি প্লাস্টিকের বোতল, কাপড়ের টুকরা, রাবার ব্যান্ড', 'Three plastic bottles, pieces of cloth, rubber bands'),
    b('তিনটি গ্লাস ও পানি', 'Three glasses and water'),
  ],
  safety: { grownUp: true, notes: [b('বোতল কাটবেন বড়রা বা শিক্ষক।', 'A grown-up or the teacher cuts the bottles.'), b('কাজ শেষে সাবান দিয়ে হাত ধুই।', 'Wash hands with soap afterwards.')] },
  scene: 'soilWater',
  steps: [
    {
      say: b(
        'শিক্ষকের সাহায্যে তিনটি বোতলের উপরের অংশ কেটে মুখে কাপড় বেঁধে তিনটি ফানেল বানাই।',
        'With the teacher’s help, cut the tops off three bottles and tie cloth over the mouths to make three funnels.',
      ),
      scene: {},
    },
    {
      say: b('ফানেলগুলো তিনটি গ্লাসের উপর বসাই এবং সমান পরিমাণে বেলে, দোআঁশ ও এঁটেল মাটি নিই।', 'Set the funnels on three glasses and fill them with equal amounts of sandy soil, loam and clay.'),
      scene: { soil: true },
    },
    { say: b('প্রতিটি ফানেলে ধীরে ধীরে একই পরিমাণ পানি ঢালি।', 'Slowly pour the same amount of water into each funnel.'), scene: { soil: true, pour: true } },
    { say: b('বেলে মাটির নিচের গ্লাসে পানি সবচেয়ে দ্রুত জমছে।', 'Water collects fastest in the glass under the sandy soil.'), scene: { soil: true, sand: 0.5, loam: 0.15, clay: 0.03 } },
    {
      say: b('কিছুক্ষণ পর তুলনা করি: বেলে মাটির গ্লাসে সবচেয়ে বেশি পানি, এঁটেল মাটির গ্লাসে সবচেয়ে কম।', 'After a while, compare: the most water under the sandy soil, the least under the clay.'),
      scene: { soil: true, sand: 0.8, loam: 0.45, clay: 0.15, wet: true },
    },
  ],
  home: {
    grownUp: true,
    need: [
      b('বালু, দোআঁশ মাটি আর এঁটেল মাটি', 'Sand, loam and clay soil'),
      b('তিনটি প্লাস্টিকের কাপ, নিচে ছোট ছিদ্র করা', 'Three plastic cups with small holes in the bottom'),
      b('তিনটি গ্লাস, পানি', 'Three glasses, water'),
    ],
    steps: [
      b('বড়দের দিয়ে তিনটি কাপের নিচে কয়েকটি ছোট ছিদ্র করিয়ে নাও।', 'Ask a grown-up to make a few small holes in the bottom of three cups.'),
      b('প্রতিটি কাপে আলাদা মাটি সমান পরিমাণে ভরো, আর প্রতিটি কাপ একটি গ্লাসের ওপর বসাও।', 'Fill each cup with the same amount of a different soil and set each cup on a glass.'),
      b('প্রতিটি কাপে সমান পানি ঢালো, তারপর ১০ মিনিট দেখো কোন গ্লাসে কত পানি জমে।', 'Pour the same amount of water into each cup, then watch for 10 minutes how much drips into each glass.'),
      b('কাজ শেষে সাবান দিয়ে হাত ধোও।', 'Wash your hands with soap afterwards.'),
    ],
    ask: b('কোন মাটির নিচের গ্লাসে সবচেয়ে বেশি পানি জমল?', 'Under which soil did the most water collect?'),
    choices: [b('বালু', 'Sand'), b('এঁটেল মাটি', 'Clay'), b('তিনটিতে সমান', 'The same under all three')],
  },
  predict: q(b('কোন মাটির মধ্য দিয়ে পানি সবচেয়ে দ্রুত চুইয়ে পড়বে?', 'Through which soil will water seep fastest?'), [b('বেলে মাটি', 'Sandy soil'), b('এঁটেল মাটি', 'Clay'), b('দোআঁশ মাটি', 'Loam')]),
  result: b(
    'বেলে মাটির কণা বড়, কণার মাঝে ফাঁকও বড়, তাই পানি দ্রুত বেরিয়ে যায়। এঁটেল মাটির কণা সবচেয়ে ছোটো, তাই এটি সবচেয়ে বেশি পানি ধরে রাখে। দোআঁশ মাটি মাঝামাঝি, তাই অনেক ফসলের জন্য ভালো।',
    'Sandy soil has big grains with big gaps between them, so water runs through fast. Clay has the smallest grains, so it holds the most water. Loam is in between, which is why it suits many crops.',
  ),
  explain: [
    q(b('কোন মাটি সবচেয়ে বেশি পানি ধরে রাখে?', 'Which soil holds the most water?'), [b('এঁটেল মাটি', 'Clay'), b('বেলে মাটি', 'Sandy soil'), b('দোআঁশ মাটি', 'Loam')]),
    q(b('প্রতিটি ফানেলে একই পরিমাণ পানি ও মাটি দেওয়া হলো কেন?', 'Why did each funnel get the same amount of soil and water?'), [
      b('যাতে ঠিকভাবে তুলনা করা যায়', 'So the comparison is fair'),
      b('যাতে কাজ তাড়াতাড়ি শেষ হয়', 'So the work ends sooner'),
      b('কোনো কারণ নেই', 'For no reason'),
    ]),
    q(b('কোন মাটির কণা সবচেয়ে বড়?', 'Which soil has the biggest grains?'), [b('বেলে মাটি', 'Sandy soil'), b('এঁটেল মাটি', 'Clay'), b('দোআঁশ মাটি', 'Loam')]),
  ],
}
