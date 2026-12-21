import { b, q } from '../make'
import type { Experiment } from '../types'

export const syringeAir: Experiment = {
  id: 'c3-sci-syringe-air',
  classNo: 3,
  source: { bookId: 'c3-science', page: 72 },
  title: b('বলের প্রভাবে আয়তন পরিবর্তন', 'Squeeze the air in a syringe'),
  question: b('বল প্রয়োগ করে কি বাতাসকে কম জায়গায় চেপে রাখা যায়?', 'Can a push squeeze air into less space?'),
  materials: [b('সুই ছাড়া একটি সিরিঞ্জ', 'A syringe without a needle')],
  safety: { grownUp: true, notes: [b('সিরিঞ্জে কখনো সুই লাগাই না; বড়রা সুই খুলে দেবেন।', 'Never use a syringe with a needle; a grown-up takes the needle off.')] },
  scene: 'syringe',
  steps: [
    { say: b('সুই ছাড়া একটি সিরিঞ্জ নিই। পিস্টন টেনে ভেতরে বাতাস ভরি।', 'Take a syringe without a needle. Pull the piston out to fill it with air.'), scene: { push: 0 } },
    { say: b('এক হাতের আঙুল দিয়ে সিরিঞ্জের মুখ শক্ত করে বন্ধ করি।', 'Close the mouth of the syringe tightly with a finger.'), scene: { push: 0, finger: true } },
    {
      say: b('অন্য হাতে পিস্টনে চাপ দিই। পিস্টন কিছুটা ভেতরে যায়: বাতাস চেপে কম জায়গায় এসেছে।', 'Push the piston with the other hand. It goes in a little: the air is squeezed into less space.'),
      scene: { push: 0.45, finger: true, force: true },
    },
    { say: b('আরও চাপ দিই। এবার পিস্টন খুব শক্ত লাগে, বাতাস বাধা দিচ্ছে।', 'Push harder. Now the piston feels very stiff: the air pushes back.'), scene: { push: 0.6, finger: true, force: true } },
    { say: b('পিস্টন ছেড়ে দিই। চাপা বাতাস পিস্টনকে আবার পেছনে ঠেলে দেয়।', 'Let go of the piston. The squeezed air pushes it back out.'), scene: { push: 0.05, finger: true } },
    { say: b('আঙুল সরিয়ে চাপ দিলে বাতাস মুখ দিয়ে সহজেই বেরিয়ে যায়।', 'Take the finger away and push: the air rushes out of the mouth easily.'), scene: { push: 0.9, out: true, force: true } },
  ],
  home: {
    grownUp: true,
    need: [b('সুঁই ছাড়া একটি সিরিঞ্জ (ওষুধ খাওয়ানোর)', 'A syringe without a needle (the kind for giving medicine)')],
    steps: [
      b('বড়দের কাছ থেকে সুঁই ছাড়া সিরিঞ্জ নাও। সুঁই কখনো নয়।', 'Get a syringe with no needle from a grown-up. Never a needle.'),
      b('পিস্টন টেনে সিরিঞ্জে বাতাস ভরো।', 'Pull the plunger to fill the syringe with air.'),
      b('আঙুল দিয়ে মুখ শক্ত করে বন্ধ রেখে পিস্টন চাপ দাও, তারপর ছেড়ে দাও।', 'Hold your finger tight over the tip, push the plunger in, then let go.'),
    ],
    ask: b('পিস্টন ছেড়ে দিলে কী হলো?', 'What happened when you let go?'),
    choices: [b('পিস্টন আবার পেছনে ফিরে এল', 'The plunger sprang back'), b('পিস্টন ভেতরেই আটকে থাকল', 'The plunger stayed pushed in'), b('বাতাস হারিয়ে গেল', 'The air disappeared')],
  },
  predict: q(b('মুখ বন্ধ রেখে পিস্টনে চাপ দিলে কী হবে?', 'With the mouth closed, what will happen when we push the piston?'), [
    b('একটু ঢুকবে, তারপর শক্ত লাগবে', 'It will go in a little, then feel stiff'),
    b('একটুও ঢুকবে না', 'It will not move at all'),
    b('পুরোটা সহজে ঢুকে যাবে', 'It will slide all the way in easily'),
  ]),
  result: b(
    'বাতাস জায়গা দখল করে। বল প্রয়োগ করলে বাতাসকে চেপে কম জায়গায় আনা যায়, অর্থাৎ বাতাসের আয়তন কমে। বল সরিয়ে নিলে চাপা বাতাস আবার আগের আয়তনে ফিরে আসে।',
    'Air takes up space. A push can squeeze air into less space, so its volume gets smaller. When the push stops, the squeezed air springs back to its old volume.',
  ),
  explain: [
    q(b('পিস্টনে চাপ দিলে কোনটি ছোটো হলো?', 'What got smaller when we pushed the piston?'), [
      b('ভেতরের বাতাসের আয়তন', 'The volume of the air inside'),
      b('সিরিঞ্জটি', 'The syringe'),
      b('আঙুল', 'The finger'),
    ]),
    q(b('পিস্টন ছেড়ে দিলে তা পেছনে ফিরে এলো কেন?', 'Why did the piston come back when we let go?'), [
      b('চাপা বাতাস পিস্টনকে ঠেলে দিল', 'The squeezed air pushed it back'),
      b('চুম্বক টেনে নিল', 'A magnet pulled it'),
      b('সিরিঞ্জ গরম হয়ে গেল', 'The syringe got hot'),
    ]),
    q(b('এই পরীক্ষায় কেমন সিরিঞ্জ ব্যবহার করতে হয়?', 'What kind of syringe is used in this experiment?'), [
      b('সুই ছাড়া সিরিঞ্জ', 'A syringe without a needle'),
      b('সুইসহ সিরিঞ্জ', 'A syringe with a needle'),
      b('ভাঙা সিরিঞ্জ', 'A broken syringe'),
    ]),
  ],
}
