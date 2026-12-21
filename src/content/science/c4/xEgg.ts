import { b, q } from '../make'
import type { Experiment } from '../types'

export const xEgg: Experiment = {
  id: 'c4-sci-x-egg',
  classNo: 4,
  source: null,
  extraOf: 'c4-sci-air-weight',
  near: { bookId: 'c4-science', page: 39 },
  sim: 'float-sink',
  title: b('ভাসমান ডিম', 'The floating egg'),
  question: b('সাধারণ পানিতে ডিম ডোবে। লবণ মেশালে কি ডিমটি ভাসানো যায়?', 'An egg sinks in plain water. Can salt make it float?'),
  materials: [b('পানিভর্তি একটি গ্লাস', 'A glass of water'), b('একটি কাঁচা ডিম', 'A raw egg'), b('লবণ', 'Salt'), b('একটি চামচ', 'A spoon')],
  safety: {
    grownUp: true,
    notes: [
      b('ডিম আর কাচের গ্লাস সাবধানে ধরি, বড়দের সাথে করি।', 'Handle the egg and the glass carefully, with a grown-up.'),
      b('কাঁচা ডিম ধরার পর সাবান দিয়ে হাত ধুই।', 'Wash your hands with soap after touching a raw egg.'),
    ],
  },
  scene: 'egg',
  steps: [
    { say: b('গ্লাসে পানি নিয়ে আস্তে করে ডিমটি ছাড়ি। ডিম তলায় ডুবে যায়।', 'Gently put the egg into a glass of water. It sinks to the bottom.'), scene: { salt: 0 } },
    { say: b('ডিম তুলে এক চামচ লবণ মিশিয়ে ভালো করে নাড়ি।', 'Take the egg out, stir in a spoon of salt.'), scene: { salt: 1, out: true } },
    { say: b('আরও দুই চামচ লবণ মেশাই। পানি লবণাক্ত হলো।', 'Stir in two more spoons. The water is now salty.'), scene: { salt: 3, out: true } },
    { say: b('ডিমটি আবার ছাড়ি। এবার ডিম ভেসে ওঠে!', 'Put the egg back in. Now the egg floats!'), scene: { salt: 3, float: true } },
    { say: b('লবণ পানিকে ঘন করে, তাই পানি ডিমকে বেশি জোরে উপরে ঠেলে।', 'Salt makes the water denser, so it pushes the egg up harder.'), scene: { salt: 3, float: true, labels: true } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি গ্লাসে পানি নিয়ে সাবধানে একটি কাঁচা ডিম ছাড়ো।', 'Fill a glass with water and gently put a raw egg in.'),
      b('ডিমটি তুলে নাও। পানিতে ৩ চামচ লবণ মিশিয়ে ভালো করে নাড়ো।', 'Take the egg out. Stir 3 spoons of salt into the water.'),
      b('ডিমটি আবার ছাড়ো। কাজ শেষে সাবান দিয়ে হাত ধোও।', 'Put the egg back in. Wash your hands with soap afterwards.'),
    ],
    ask: b('লবণ পানিতে ডিমের কী হলো?', 'What did the egg do in the salty water?'),
    choices: [b('ভেসে উঠল', 'It floated'), b('তলায় ডুবে থাকল', 'It stayed at the bottom'), b('ফেটে গেল', 'It cracked')],
  },
  predict: q(b('যথেষ্ট লবণ মেশালে ডিমের কী হবে?', 'What will happen to the egg with enough salt in the water?'), [
    b('ডিম ভাসবে', 'It will float'),
    b('আরও দ্রুত ডুববে', 'It will sink faster'),
    b('ডিম ফেটে যাবে', 'It will crack'),
  ]),
  result: b(
    'ডিম সাধারণ পানির চেয়ে একটু ঘন, তাই ডোবে। লবণ মেশালে পানি ঘন হয়। লবণপানি ডিমের চেয়ে ঘন হলে পানি ডিমকে উপরে ঠেলে তোলে, তাই ডিম ভাসে। এ জন্যই সাগরের লোনা পানিতে নদীর পানির চেয়ে সহজে ভাসা যায়।',
    'An egg is a little denser than plain water, so it sinks. Salt makes the water denser. When the salty water is denser than the egg, it pushes the egg up and the egg floats. This is why it is easier to float in salty sea water than in river water.',
  ),
  explain: [
    q(b('লবণ মেশালে পানির কী বদলায়?', 'What does salt change about the water?'), [
      b('পানি ঘন হয়', 'The water gets denser'),
      b('পানি গরম হয়', 'The water gets warmer'),
      b('পানির রং বদলায়', 'The water changes colour'),
    ]),
    q(b('কোথায় সাঁতার কেটে ভেসে থাকা সহজ?', 'Where is it easier to float when swimming?'), [
      b('সাগরের লোনা পানিতে', 'In salty sea water'),
      b('পুকুরের পানিতে', 'In pond water'),
      b('দুটিতে সমান', 'The same in both'),
    ]),
    q(b('এই পরীক্ষায় আমরা কোন একটি জিনিস বদলেছি?', 'Which one thing did we change in this experiment?'), [b('লবণের পরিমাণ', 'The amount of salt'), b('ডিমটি', 'The egg'), b('গ্লাসটি', 'The glass')]),
  ],
}
