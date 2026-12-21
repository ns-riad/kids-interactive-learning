import { b, q } from '../make'
import type { Experiment } from '../types'

export const shapes: Experiment = {
  id: 'c3-sci-shapes',
  classNo: 3,
  source: { bookId: 'c3-science', page: 44 },
  sim: 'heat-water',
  title: b('ইরেজার ও পানির আকৃতি পরীক্ষা', 'Shape of an eraser and of water'),
  question: b('পাত্র বদলালে কোন জিনিসের আকৃতি বদলায়, আর কোনটির বদলায় না?', 'When we change the container, which things change shape and which do not?'),
  materials: [b('একটি ইরেজার', 'An eraser'), b('পানি', 'Water'), b('ভিন্ন আকৃতির একটি বাটি ও একটি গ্লাস', 'A bowl and a glass of different shapes')],
  safety: { grownUp: false, notes: [b('কাচের গ্লাস সাবধানে ধরি।', 'Hold the glass carefully.')] },
  scene: 'shapes',
  steps: [
    { say: b('একটি ইরেজার নিই এবং এর আকৃতি লক্ষ করি।', 'Take an eraser and look at its shape.'), scene: { eraser: 0 } },
    { say: b('ইরেজারটি চওড়া বাটিতে রাখি। আকৃতি একই আছে।', 'Put the eraser in the wide bowl. Its shape stays the same.'), scene: { eraser: 1 } },
    { say: b('এবার ইরেজারটি লম্বা গ্লাসে রাখি। এখনো আকৃতি একই।', 'Now put it in the tall glass. Still the same shape.'), scene: { eraser: 2 } },
    { say: b('ইরেজার সরিয়ে গ্লাসে পানি ঢালি। পানি গ্লাসের আকৃতি নিয়েছে।', 'Take the eraser out and pour water into the glass. The water takes the shape of the glass.'), scene: { eraser: 0, water: 1 } },
    {
      say: b('একই পানি বাটিতে ঢালি। এবার পানি বাটির আকৃতি নিল, কিন্তু পরিমাণ একই রইল।', 'Pour the same water into the bowl. Now it takes the shape of the bowl, but the amount stays the same.'),
      scene: { eraser: 0, water: 2 },
    },
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি রাবার একটি বাটিতে রাখো, তারপর একটি গ্লাসে। রাবারের আকার দেখো।', 'Put an eraser in a bowl, then in a glass. Look at its shape.'),
      b('এক কাপ পানি একটি বাটিতে ঢালো। পানির আকার দেখো।', 'Pour a cup of water into a bowl. Look at the shape of the water.'),
      b('একই পানি এবার একটি গ্লাসে ঢালো। আবার আকার দেখো।', 'Now pour the same water into a glass. Look at its shape again.'),
    ],
    ask: b('পাত্র বদলালে কী হলো?', 'What happened when you changed the container?'),
    choices: [
      b('পানির আকার বদলাল, রাবারের আকার একই থাকল', 'The water changed shape; the eraser stayed the same'),
      b('দুটোরই আকার বদলাল', 'Both changed shape'),
      b('কোনোটিরই আকার বদলাল না', 'Neither changed shape'),
    ],
  },
  predict: q(b('গ্লাসের পানি বাটিতে ঢাললে পানির আকৃতি কেমন হবে?', 'If we pour the water from the glass into the bowl, what shape will the water have?'), [
    b('বাটির মতো', 'The shape of the bowl'),
    b('গ্লাসের মতোই থাকবে', 'It will keep the shape of the glass'),
    b('গোল বলের মতো হবে', 'It will become a round ball'),
  ]),
  result: b(
    'ইরেজার কঠিন পদার্থ: এর নিজের আকৃতি আছে, যেকোনো পাত্রে রাখলেও তা বদলায় না। পানি তরল পদার্থ: এর নিজের আকৃতি নেই, যে পাত্রে রাখি সেই পাত্রের আকৃতি নেয়। তবে তরলের পরিমাণ (আয়তন) একই থাকে।',
    'An eraser is a solid: it has its own shape, which does not change in any container. Water is a liquid: it has no shape of its own and takes the shape of its container. But the amount (volume) of the liquid stays the same.',
  ),
  explain: [
    q(b('কোনটির নিজের নির্দিষ্ট আকৃতি আছে?', 'Which one has its own fixed shape?'), [b('ইরেজার', 'The eraser'), b('পানি', 'Water'), b('দুধ', 'Milk')]),
    q(b('গ্লাস থেকে বাটিতে ঢাললে পানির পরিমাণ কী হয়?', 'When water is poured from a glass into a bowl, what happens to the amount?'), [
      b('একই থাকে', 'It stays the same'),
      b('বেড়ে যায়', 'It grows'),
      b('কমে যায়', 'It shrinks'),
    ]),
    q(b('ফলের রস, দুধ ও তেল কোন ধরনের পদার্থ?', 'What kind of matter are fruit juice, milk and oil?'), [b('তরল', 'Liquids'), b('কঠিন', 'Solids'), b('বায়বীয়', 'Gases')]),
  ],
}
