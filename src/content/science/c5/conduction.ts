import { b, q } from '../make'
import type { Experiment } from '../types'

export const conduction: Experiment = {
  id: 'c5-sci-conduction',
  classNo: 5,
  source: { bookId: 'c5-science', page: 52 },
  title: b('পরিবহণ পদ্ধতিতে তাপ সঞ্চালন', 'Heat travels along a spoon'),
  question: b('চায়ের কাপে রাখা চামচের হাতল গরম হয়ে যায় কেন?', 'Why does the handle of a spoon in hot tea get hot?'),
  materials: [b('একটি ধাতব চামচ', 'A metal spoon'), b('একটি কাপ ও গরম পানি', 'A cup and hot water'), b('এক টুকরা মোম', 'A small piece of wax')],
  safety: { grownUp: true, notes: [b('বই বলে: পরীক্ষণটি শিক্ষকের সহায়তা নিয়ে করি।', 'The book says: do this with the teacher’s help.'), b('গরম পানি ঢালবেন বড়রা।', 'A grown-up pours the hot water.')] },
  scene: 'conduction',
  steps: [
    { say: b('ধাতব চামচের হাতলের মাথায় ছোটো এক টুকরা মোম লাগাই।', 'Stick a small piece of wax on the end of the metal spoon’s handle.'), scene: { heat: 0 } },
    { say: b('শিক্ষক কাপে গরম পানি ঢালেন।', 'The teacher pours hot water into the cup.'), scene: { heat: 0, water: true } },
    { say: b('চামচের অন্য মাথা গরম পানিতে ডুবিয়ে রাখি।', 'Put the other end of the spoon into the hot water.'), scene: { heat: 0.15, water: true, spoonIn: true } },
    { say: b('তাপ ধীরে ধীরে চামচ বেয়ে উপরের দিকে আসে।', 'Heat slowly travels up along the spoon.'), scene: { heat: 0.6, water: true, spoonIn: true } },
    { say: b('কিছুক্ষণ পর মোম গলে চামচ বেয়ে নেমে আসে!', 'After a while the wax melts and slides down the spoon!'), scene: { heat: 1, water: true, spoonIn: true, melt: true } },
  ],
  home: {
    grownUp: true,
    need: [
      b('একটি স্টিলের চামচ আর একটি প্লাস্টিকের চামচ', 'A steel spoon and a plastic spoon'),
      b('একটি মগ, গরম পানি (বড়রা ঢালবেন)', 'A mug, hot water (a grown-up pours it)'),
      b('একটু মাখন', 'A little butter'),
    ],
    steps: [
      b('দুটি চামচের হাতলের মাথায় একটু করে মাখন লাগাও।', 'Put a dab of butter on the end of each spoon handle.'),
      b('বড়দের দিয়ে মগে গরম পানি ঢালাও, তারপর দুটি চামচ মাথা নিচে রেখে দাঁড় করাও।', 'Ask a grown-up to pour hot water into the mug, then stand both spoons in it, handles up.'),
      b('৫ মিনিট দূর থেকে মাখন দেখো। গরম পানি ছোঁবে না।', 'Watch the butter from a little way off for 5 minutes. Do not touch the hot water.'),
    ],
    ask: b('কোন চামচের মাখন আগে গলল?', 'On which spoon did the butter melt first?'),
    choices: [b('স্টিলের চামচে', 'The steel spoon'), b('প্লাস্টিকের চামচে', 'The plastic spoon'), b('দুটোতে একসাথে', 'Both at the same time')],
  },
  predict: q(b('কিছুক্ষণ পর মোমের কী হবে?', 'What will happen to the wax after a while?'), [
    b('গলে যাবে', 'It will melt'),
    b('একই রকম থাকবে', 'It will stay the same'),
    b('জমে বরফ হবে', 'It will freeze'),
  ]),
  result: b(
    'গরম পানির তাপ চামচের ধাতুর ভেতর দিয়ে গরম অংশ থেকে ঠান্ডা অংশের দিকে ছড়িয়ে পড়ে। কঠিন পদার্থের ভেতর দিয়ে এভাবে তাপ চলাচলকে পরিবহণ বলে। ধাতু ভালো তাপ পরিবাহী।',
    'Heat from the hot water spreads through the metal of the spoon, from the hot part to the cold part. Heat moving through a solid like this is called conduction. Metals conduct heat well.',
  ),
  explain: [
    q(b('কঠিন পদার্থের ভেতর দিয়ে তাপ চলাচলের নাম কী?', 'What is heat moving through a solid called?'), [b('পরিবহণ', 'Conduction'), b('পরিচলন', 'Convection'), b('বিকিরণ', 'Radiation')]),
    q(b('ধাতব চামচের বদলে কাঠের চামচ নিলে কী হতো?', 'What if we used a wooden spoon instead of a metal one?'), [
      b('মোম গলতে অনেক বেশি সময় লাগত বা গলত না', 'The wax would take much longer to melt, or not melt'),
      b('মোম আরও দ্রুত গলত', 'The wax would melt faster'),
      b('মোম সাথে সাথে পানি হয়ে যেত', 'The wax would turn to water at once'),
    ]),
    q(b('রান্নার পাতিলের হাতল কাঠ বা প্লাস্টিকের হয় কেন?', 'Why are cooking pot handles made of wood or plastic?'), [
      b('এগুলো সহজে তাপ পরিবহণ করে না', 'They do not conduct heat easily'),
      b('দেখতে সুন্দর লাগে বলে', 'Because they look nice'),
      b('পাতিল ভারী করতে', 'To make the pot heavy'),
    ]),
  ],
}
