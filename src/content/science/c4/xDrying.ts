import { b, q } from '../make'
import type { Experiment } from '../types'

export const xDrying: Experiment = {
  id: 'c4-sci-x-drying',
  classNo: 4,
  source: null,
  extraOf: 'c4-sci-condensation',
  near: { bookId: 'c4-science', page: 120 },
  title: b('কোন রুমাল আগে শুকায়?', 'Which cloth dries first?'),
  question: b('একই রকম ভেজা দুটি রুমালের একটি রোদে, একটি ছায়ায় রাখলে কোনটি আগে শুকাবে?', 'Two handkerchiefs are equally wet. One hangs in the sun, one in the shade. Which dries first?'),
  materials: [b('একই রকম দুটি রুমাল', 'Two handkerchiefs of the same kind'), b('এক বাটি পানি', 'A bowl of water'), b('দুটি ক্লিপ ও দড়ি', 'Two clips and a line'), b('একটি ঘড়ি', 'A clock')],
  safety: { grownUp: false, notes: [b('রোদে বেশিক্ষণ থাকলে টুপি পরি আর পানি পান করি।', 'If you stay in the sun, wear a hat and drink water.')] },
  scene: 'drying',
  steps: [
    {
      say: b(
        'দুটি রুমাল একই পানিতে ভিজিয়ে একইভাবে চিপে নিই। একটি রোদে, একটি ছায়ায় ঝুলাই।',
        'Wet both handkerchiefs in the same water and wring them the same way. Hang one in the sun, one in the shade.',
      ),
      scene: { h: 0 },
    },
    { say: b('১ ঘণ্টা পর: রোদের রুমাল থেকে বাষ্প হয়ে পানি উড়ে যাচ্ছে।', 'After 1 hour: water is leaving the sunny handkerchief as vapour.'), scene: { h: 1 } },
    { say: b('২ ঘণ্টা পর: রোদের রুমাল শুকিয়ে গেছে। ছায়ারটি এখনো ভেজা।', 'After 2 hours: the sunny one is dry. The one in the shade is still wet.'), scene: { h: 2 } },
    { say: b('৩ ঘণ্টা পর: ছায়ার রুমাল এখনো একটু স্যাঁতসেঁতে।', 'After 3 hours: the shady one is still a little damp.'), scene: { h: 3 } },
    { say: b('৪ ঘণ্টা পর: দুটিই শুকনো। রোদের রুমাল অনেক আগে শুকিয়েছে।', 'After 4 hours: both are dry. The sunny one dried much sooner.'), scene: { h: 4 } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('দুটি একই রকম রুমাল পানিতে ভিজিয়ে চিপে নাও।', 'Wet two handkerchiefs of the same kind and wring them out.'),
      b('একটি রোদে, একটি ছায়ায় মেলে দাও।', 'Hang one in the sun and one in the shade.'),
      b('প্রতি ঘণ্টায় হাত দিয়ে দেখো কোনটি শুকিয়েছে।', 'Every hour, feel which one has dried.'),
    ],
    ask: b('কোন রুমাল আগে শুকাল?', 'Which one dried first?'),
    choices: [b('রোদের রুমাল', 'The one in the sun'), b('ছায়ার রুমাল', 'The one in the shade'), b('দুটো একসাথে', 'Both at the same time')],
  },
  predict: q(b('কোন রুমাল আগে শুকাবে?', 'Which handkerchief will dry first?'), [
    b('রোদের রুমাল', 'The one in the sun'),
    b('ছায়ার রুমাল', 'The one in the shade'),
    b('দুটি একসাথে', 'Both at the same time'),
  ]),
  result: b(
    'রুমালের পানি জলীয় বাষ্প হয়ে বাতাসে মিশে যায়। একে বাষ্পীভবন বলে। রোদের তাপ পানিকে তাড়াতাড়ি বাষ্প করে, তাই রোদের রুমাল আগে শুকায়। বাতাস বইলেও কাপড় আরও দ্রুত শুকায়।',
    'The water in the cloth turns into water vapour and goes into the air. This is called evaporation. The sun’s heat makes water evaporate faster, so the sunny handkerchief dries first. Wind also makes clothes dry faster.',
  ),
  explain: [
    q(b('ভেজা কাপড়ের পানি কোথায় যায়?', 'Where does the water in a wet cloth go?'), [
      b('বাষ্প হয়ে বাতাসে মেশে', 'Into the air as vapour'),
      b('কাপড়ের ভেতরে লুকিয়ে থাকে', 'It hides inside the cloth'),
      b('মাটিতে পড়ে যায়', 'It all drips onto the ground'),
    ]),
    q(b('পরীক্ষাটি ন্যায্য করতে কোনটি একই রাখা দরকার?', 'What must stay the same to make this a fair test?'), [
      b('রুমাল আর পানির পরিমাণ', 'The handkerchiefs and how wet they are'),
      b('রোদ আর ছায়া', 'The sun and the shade'),
      b('কিছুই না', 'Nothing'),
    ]),
    q(b('বর্ষার মেঘলা দিনে কাপড় দেরিতে শুকায় কেন?', 'Why do clothes dry slowly on a cloudy rainy day?'), [
      b('তাপ কম থাকে', 'There is less heat'),
      b('কাপড় ভারী হয়', 'The clothes get heavier'),
      b('বাতাস গরম থাকে', 'The air is hot'),
    ]),
  ],
}
