import { b, q } from '../make'
import type { Experiment } from '../types'

export const xWarmSugar: Experiment = {
  id: 'c5-sci-x-warm-sugar',
  classNo: 5,
  source: null,
  extraOf: 'c5-sci-conduction',
  near: { bookId: 'c5-science', page: 52 },
  title: b('ঠান্ডা আর গরম পানিতে চিনি', 'Sugar in warm and cold water'),
  question: b('চিনি ঠান্ডা পানিতে আগে মেশে, নাকি গরম পানিতে?', 'Does sugar dissolve faster in cold water or in warm water?'),
  materials: [
    b('দুটি একই রকম গ্লাস', 'Two glasses of the same kind'),
    b('ঠান্ডা পানি আর হালকা গরম পানি', 'Cold water and warm water'),
    b('চিনি আর একটি চামচ', 'Sugar and a spoon'),
    b('একটি ঘড়ি', 'A clock'),
  ],
  safety: {
    grownUp: true,
    notes: [
      b('গরম পানি বড়রা ঢেলে দেবেন। ফুটন্ত পানি নয়, শুধু হালকা গরম।', 'A grown-up pours the warm water. Never boiling, only warm.'),
      b('পরীক্ষার পানি খাই না।', 'Do not drink the water from an experiment.'),
    ],
  },
  scene: 'dissolve',
  steps: [
    { say: b('একটি গ্লাসে ঠান্ডা পানি, অন্যটিতে সমান পরিমাণ হালকা গরম পানি নিই।', 'Put cold water in one glass and the same amount of warm water in the other.'), scene: { mode: 1, t: 0 } },
    { say: b('দুই গ্লাসে সমান এক চামচ চিনি দিই।', 'Add one equal spoon of sugar to each glass.'), scene: { mode: 1, added: true, t: 0 } },
    {
      say: b('দুটিই সমানভাবে নাড়ি। ১ মিনিট পর গরম পানির চিনি প্রায় মিশে গেছে।', 'Stir both the same way. After 1 minute the sugar in the warm water has nearly gone.'),
      scene: { mode: 1, added: true, stir: true, t: 0.4 },
    },
    {
      say: b('৩ মিনিট পর: গরম পানি পুরো পরিষ্কার। ঠান্ডা পানির তলায় এখনো চিনির দানা।', 'After 3 minutes: the warm water is clear. There are still sugar grains in the cold glass.'),
      scene: { mode: 1, added: true, t: 1 },
    },
    { say: b('গরম পানিতে চিনি দ্রুত দ্রবীভূত হয়।', 'Sugar dissolves faster in warm water.'), scene: { mode: 1, added: true, t: 1, labels: true } },
  ],
  home: {
    grownUp: true,
    steps: [
      b('দুটি গ্লাস নাও: একটিতে ঠান্ডা পানি, অন্যটিতে বড়রা কুসুম গরম পানি ঢালবেন।', 'Take two glasses: cold water in one, and a grown-up pours warm water into the other.'),
      b('দুটিতে এক চামচ করে চিনি দাও, একসাথে নাড়া শুরু করো।', 'Add a spoon of sugar to each and start stirring both at once.'),
      b('ঘড়ি দেখে লক্ষ করো কোনটিতে চিনি আগে মিশে যায়।', 'Watch the clock: in which glass does the sugar disappear first?'),
    ],
    ask: b('কোন গ্লাসে চিনি আগে মিশে গেল?', 'In which glass did the sugar dissolve first?'),
    choices: [b('গরম পানির গ্লাসে', 'The warm one'), b('ঠান্ডা পানির গ্লাসে', 'The cold one'), b('দুটোতে একসাথে', 'Both at the same time')],
  },
  predict: q(b('কোন গ্লাসে চিনি আগে মিশে যাবে?', 'In which glass will the sugar dissolve first?'), [
    b('গরম পানির গ্লাসে', 'The warm water'),
    b('ঠান্ডা পানির গ্লাসে', 'The cold water'),
    b('দুটিতে একসাথে', 'Both at the same time'),
  ]),
  result: b(
    'গরম পানির কণাগুলো দ্রুত নড়াচড়া করে, তাই চিনির দানায় বেশি জোরে ধাক্কা দিয়ে তাড়াতাড়ি ভেঙে ছড়িয়ে দেয়। তাই গরম পানিতে চিনি দ্রুত দ্রবীভূত হয়। চা গরম থাকতেই চিনি মেশানো সহজ।',
    'The particles in warm water move faster, so they bump the sugar grains harder and spread them out sooner. That is why sugar dissolves faster in warm water. It is easier to sweeten tea while it is hot.',
  ),
  explain: [
    q(b('গরম পানিতে চিনি দ্রুত মেশে কেন?', 'Why does sugar dissolve faster in warm water?'), [
      b('পানির কণা দ্রুত নড়ে', 'The water particles move faster'),
      b('গরম পানিতে চিনি কম লাগে', 'Warm water needs less sugar'),
      b('গরম পানি বেশি ভারী', 'Warm water is heavier'),
    ]),
    q(b('পরীক্ষাটি ন্যায্য রাখতে কোনটি দুই গ্লাসে সমান রাখি?', 'What do we keep the same in both glasses to make it fair?'), [
      b('পানি আর চিনির পরিমাণ', 'The amount of water and sugar'),
      b('পানির তাপমাত্রা', 'The water temperature'),
      b('কিছুই না', 'Nothing'),
    ]),
    q(b('এখানে আমরা কোন একটি জিনিস বদলেছি?', 'Which one thing did we change?'), [
      b('পানির তাপমাত্রা', 'The temperature of the water'),
      b('চিনির পরিমাণ', 'The amount of sugar'),
      b('গ্লাসের আকার', 'The size of the glass'),
    ]),
  ],
}
