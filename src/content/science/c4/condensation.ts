import { b, q } from '../make'
import type { Experiment } from '../types'

export const condensation: Experiment = {
  id: 'c4-sci-condensation',
  classNo: 4,
  source: { bookId: 'c4-science', page: 120 },
  sim: 'heat-water',
  title: b('জলীয় বাষ্প থেকে পানি তৈরি', 'Water from water vapour'),
  question: b('বৃষ্টি হয় কীভাবে?', 'How does rain form?'),
  materials: [b('একটি স্বচ্ছ কাচের গ্লাস', 'A clear glass'), b('গরম পানি', 'Hot water'), b('কয়েক টুকরা বরফ', 'A few pieces of ice'), b('একটি স্টিলের প্লেট', 'A steel plate')],
  safety: { grownUp: true, notes: [b('গরম পানি ঢালবেন বড়রা।', 'A grown-up pours the hot water.'), b('কাচের গ্লাস সাবধানে ধরি।', 'Hold the glass carefully.')] },
  scene: 'condensation',
  steps: [
    { say: b('একটি স্বচ্ছ কাচের গ্লাসে সাবধানে গরম পানি নিই। ভাপ উঠছে।', 'Carefully pour hot water into a clear glass. Steam rises.'), scene: { hot: true } },
    { say: b('গ্লাসটি একটি স্টিলের প্লেট দিয়ে ঢেকে দিই।', 'Cover the glass with a steel plate.'), scene: { hot: true, plate: true } },
    { say: b('প্লেটের উপর কয়েক টুকরা বরফ রাখি। প্লেট ঠান্ডা হয়ে যায়।', 'Put a few pieces of ice on the plate. The plate gets cold.'), scene: { hot: true, plate: true, ice: true } },
    { say: b('প্লেটের নিচের দিকে লক্ষ করি: বিন্দু বিন্দু পানির ফোঁটা জমছে।', 'Look under the plate: little drops of water are forming.'), scene: { hot: true, plate: true, ice: true, drops: 1 } },
    { say: b('ফোঁটাগুলো বড় ও ভারী হয়ে বৃষ্টির মতো নিচে পড়ে।', 'The drops grow big and heavy and fall like rain.'), scene: { hot: true, plate: true, ice: true, drops: 2 } },
  ],
  home: {
    grownUp: false,
    need: [b('একটি স্টিলের গ্লাস', 'A steel glass'), b('কয়েকটি বরফের টুকরা আর পানি', 'A few ice cubes and water')],
    steps: [
      b('গ্লাসের বাইরেটা শুকনো কাপড় দিয়ে মুছে নাও।', 'Wipe the outside of the glass dry with a cloth.'),
      b('গ্লাসে বরফ আর একটু পানি দাও।', 'Put ice and a little water in the glass.'),
      b('১০ মিনিট পর গ্লাসের বাইরের দিকে আঙুল বুলিয়ে দেখো।', 'After 10 minutes, run a finger over the outside of the glass.'),
    ],
    ask: b('গ্লাসের বাইরে কী পেলে?', 'What did you find on the outside of the glass?'),
    choices: [b('পানির ফোঁটা', 'Drops of water'), b('কিছুই না, শুকনো', 'Nothing, it was dry'), b('বরফের টুকরা', 'Pieces of ice')],
  },
  predict: q(b('বরফ রাখা প্লেটের নিচে কী দেখা যাবে?', 'What will we see under the plate with ice on it?'), [b('পানির ফোঁটা', 'Drops of water'), b('বরফ', 'Ice'), b('ধোঁয়া', 'Smoke')]),
  result: b(
    'গরম পানি থেকে জলীয় বাষ্প ওঠে। বাষ্প ঠান্ডা প্লেটের সংস্পর্শে এসে আবার পানির ফোঁটায় পরিণত হয়। আকাশেও বাষ্প ঠান্ডা হয়ে মেঘের কণা হয়, কণাগুলো মিলে বড় ও ভারী হলে বৃষ্টি হয়ে পড়ে।',
    'Water vapour rises from the hot water. When it touches the cold plate it turns back into drops of water. In the sky too, vapour cools into cloud drops; when they join into big, heavy drops, they fall as rain.',
  ),
  explain: [
    q(b('প্লেটের নিচের পানির ফোঁটা কোথা থেকে এলো?', 'Where did the drops under the plate come from?'), [
      b('গরম পানির বাষ্প ঠান্ডা প্লেটে জমে', 'Vapour from the hot water cooled on the cold plate'),
      b('বরফ প্লেট ফুটো করে চুইয়ে পড়েছে', 'The ice leaked through the plate'),
      b('স্টিল নিজেই পানি তৈরি করেছে', 'The steel made water'),
    ]),
    q(b('বাড়িতে কোথায় এমন দেখা যায়?', 'Where do we see the same thing at home?'), [
      b('ভাত রান্নার পাতিলের ঢাকনার নিচে', 'Under the lid of a rice pot'),
      b('শুকনো তোয়ালেতে', 'On a dry towel'),
      b('বৈদ্যুতিক পাখায়', 'On an electric fan'),
    ]),
    q(b('মেঘের ফোঁটা বড় ও ভারী হলে কী হয়?', 'What happens when cloud drops get big and heavy?'), [
      b('বৃষ্টি হয়ে পড়ে', 'They fall as rain'),
      b('আরও উপরে ওঠে', 'They rise higher'),
      b('ধোঁয়া হয়ে যায়', 'They turn into smoke'),
    ]),
  ],
}
