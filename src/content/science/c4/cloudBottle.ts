import { b, q } from '../make'
import type { Experiment } from '../types'

export const cloudBottle: Experiment = {
  id: 'c4-sci-cloud-bottle',
  classNo: 4,
  source: { bookId: 'c4-science', page: 120 },
  title: b('বোতলে মেঘ তৈরি', 'Cloud in a bottle'),
  question: b('আকাশে মেঘ তৈরি হয় কীভাবে?', 'How do clouds form in the sky?'),
  materials: [
    b('একটি পরিষ্কার স্বচ্ছ প্লাস্টিকের বোতল', 'A clean, clear plastic bottle'),
    b('গরম পানি (ফুটন্ত নয়)', 'Warm water (not boiling)'),
    b('একটি দিয়াশলাই (শিক্ষক জ্বালাবেন)', 'A match (the teacher lights it)'),
  ],
  safety: {
    grownUp: true,
    notes: [
      b('দিয়াশলাই শুধু শিক্ষক বা বড়রা জ্বালাবেন। আগুন থাকায় এটি শুধু দেখার পরীক্ষা।', 'Only the teacher or a grown-up lights the match. Because of the fire, this one is for watching only.'),
      b('গরম পানি সাবধানে ঢালি, ফুটন্ত পানি নয়।', 'Pour warm water carefully, never boiling water.'),
    ],
  },
  scene: 'cloudBottle',
  steps: [
    { say: b('একটি পরিষ্কার স্বচ্ছ প্লাস্টিকের বোতল নিই।', 'Take a clean, clear plastic bottle.'), scene: {} },
    {
      say: b(
        'সাবধানে সামান্য গরম পানি ঢেলে ছিপি বন্ধ করে ঝাঁকাই, যাতে ভেতরের গায়ে পানির কণা লেগে যায়। বাড়তি পানি ফেলে দিই। এটি মেঘের প্রথম উপাদান: পানি।',
        'Carefully pour in a little warm water, close the cap and shake so drops wet the inside. Pour the extra out. This is the first ingredient of a cloud: water.',
      ),
      scene: { wet: true },
    },
    {
      say: b(
        'শিক্ষক একটি দিয়াশলাই জ্বালিয়ে নিভিয়ে দেন এবং ধোঁয়াসহ কাঠিটি দ্রুত বোতলে ঢুকিয়ে ছিপি বন্ধ করেন। ধোঁয়ার ক্ষুদ্র কণা দ্বিতীয় উপাদান।',
        'The teacher lights a match, blows it out and quickly drops it in, smoking, then closes the cap. The tiny smoke particles are the second ingredient.',
      ),
      scene: { wet: true, smoke: true },
    },
    {
      say: b(
        'দুই হাতে বোতলের মাঝখানে জোরে চাপ দিই, তারপর দ্রুত ছেড়ে দিই। চাপ ও তাপমাত্রার পরিবর্তন তৃতীয় উপাদান।',
        'Squeeze the middle of the bottle hard with both hands, then let go quickly. The change in pressure and temperature is the third ingredient.',
      ),
      scene: { wet: true, smoke: true, squeeze: true },
    },
    { say: b('কয়েকবার চাপ দিয়ে ছাড়ার পর বোতলের ভেতরে মেঘ দেখা যায়!', 'After squeezing and letting go a few times, a cloud appears inside the bottle!'), scene: { wet: true, cloud: true } },
  ],
  predict: q(b('কয়েকবার চাপ দিয়ে ছেড়ে দিলে বোতলের ভেতরে কী দেখা যাবে?', 'After squeezing and letting go a few times, what will we see inside?'), [
    b('মেঘের মতো কুয়াশা', 'A cloud-like mist'),
    b('বরফের টুকরা', 'Pieces of ice'),
    b('কিছুই না', 'Nothing'),
  ]),
  result: b(
    'বোতল ছেড়ে দিলে ভেতরের বাতাস হঠাৎ একটু ঠান্ডা হয়। তখন জলীয় বাষ্প ধোঁয়ার ক্ষুদ্র কণার উপর জমে অসংখ্য ছোট্ট পানির কণা তৈরি করে: এটাই মেঘ। আকাশেও সূর্যের তাপে বাষ্প হওয়া পানি উপরে ঠান্ডা হয়ে ধূলিকণার উপর জমে মেঘ হয়।',
    'When the bottle is let go, the air inside suddenly cools a little. Water vapour then gathers on the tiny smoke particles as countless little drops: that is a cloud. In the sky too, water evaporated by the Sun cools high up and gathers on dust to make clouds.',
  ),
  explain: [
    q(b('ধোঁয়ার কণার কাজ কী ছিল?', 'What was the job of the smoke particles?'), [
      b('পানির কণা জমার জায়গা দেওয়া', 'To give the water drops something to form on'),
      b('বোতল গরম করা', 'To heat the bottle'),
      b('পানিতে রং দেওয়া', 'To colour the water'),
    ]),
    q(b('মেঘ কী দিয়ে তৈরি?', 'What is a cloud made of?'), [b('অসংখ্য ছোট্ট পানির কণা', 'Countless tiny drops of water'), b('শুধু ধোঁয়া', 'Only smoke'), b('তুলা', 'Cotton')]),
    q(b('প্রকৃতিতে জলীয় বাষ্প তৈরি হয় কীভাবে?', 'In nature, how is water vapour made?'), [
      b('সূর্যের তাপে সাগর ও নদীর পানি বাষ্প হয়', 'The Sun’s heat evaporates water from seas and rivers'),
      b('বাতাস পানি তৈরি করে', 'Wind makes water'),
      b('চাঁদ পানি টেনে নেয়', 'The Moon pulls water up'),
    ]),
  ],
}
