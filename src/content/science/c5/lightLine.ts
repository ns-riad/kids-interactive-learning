import { b, q } from '../make'
import type { Experiment } from '../types'

export const lightLine: Experiment = {
  id: 'c5-sci-light-line',
  classNo: 5,
  source: { bookId: 'c5-science', page: 56 },
  sim: 'shadows',
  title: b('আলো চলার পথ পর্যবেক্ষণ', 'Light travels in straight lines'),
  question: b('আলো কি বাঁকা পথে চলতে পারে?', 'Can light travel along a bent path?'),
  materials: [b('একটি মোমবাতি (শিক্ষক জ্বালাবেন)', 'A candle (the teacher lights it)'), b('মাঝখানে একই মাপের ছিদ্রসহ তিনটি শক্ত কাগজ', 'Three stiff cards with a same-sized hole in the middle')],
  safety: {
    grownUp: true,
    notes: [
      b('মোমবাতি জ্বালাবেন শিক্ষক; চুল ও কাগজ আগুন থেকে দূরে রাখি।', 'The teacher lights the candle; keep hair and paper away from the flame.'),
      b('বাড়িতে মোমবাতির বদলে টর্চ ব্যবহার করি।', 'At home, use a torch instead of a candle.'),
    ],
  },
  scene: 'lightLine',
  steps: [
    { say: b('শিক্ষকের সহায়তায় টেবিলে একটি মোমবাতি জ্বালাই।', 'With the teacher’s help, light a candle on the table.'), scene: { shift: 0 } },
    { say: b('মোমবাতির সামনে পর পর তিনটি ছিদ্রওয়ালা শক্ত কাগজ দাঁড় করাই।', 'Stand the three cards with holes one behind another in front of the candle.'), scene: { cards: true, shift: 0 } },
    {
      say: b('ছিদ্রগুলো যেন একই সরলরেখায় থাকে তা নিশ্চিত করি। অপর প্রান্ত থেকে তাকালে শিখা দেখা যায়।', 'Make sure the holes are in one straight line. Looking from the other end, we see the flame.'),
      scene: { cards: true, shift: 0, ray: true, eye: true },
    },
    {
      say: b('মাঝের কাগজটি একটু ডানে-বামে সরাই। এবার আর শিখা দেখা যায় না!', 'Move the middle card a little to one side. Now the flame cannot be seen!'),
      scene: { cards: true, shift: 1, ray: true, eye: true },
    },
  ],
  predict: q(b('মাঝের কাগজটি একটু সরালে শিখা কি দেখা যাবে?', 'If the middle card moves a little, will we still see the flame?'), [
    b('না, দেখা যাবে না', 'No, we will not'),
    b('হ্যাঁ, আরও উজ্জ্বল দেখাবে', 'Yes, even brighter'),
    b('হ্যাঁ, আলো ঘুরে আসবে', 'Yes, the light will bend round'),
  ]),
  result: b(
    'ছিদ্রগুলো এক সরলরেখায় থাকলে আলো সোজা পথে চোখে পৌঁছায়। একটি কাগজ সরালে সোজা পথ বন্ধ হয়ে যায়, আর আলো বেঁকে ঘুরে আসতে পারে না। এ থেকে বোঝা যায়, আলো সরলরেখায় চলে।',
    'With the holes in one straight line, light reaches the eye along a straight path. Moving one card blocks that path, and light cannot bend round it. This shows that light travels in straight lines.',
  ),
  explain: [
    q(b('আলো কীভাবে চলে?', 'How does light travel?'), [b('সরলরেখায়', 'In straight lines'), b('বাঁকা পথে', 'Along curves'), b('আঁকাবাঁকা পথে', 'In zigzags')]),
    q(b('আলোর পথে অস্বচ্ছ বস্তু থাকলে ছায়া হয় কেন?', 'Why does an object in the path of light make a shadow?'), [
      b('আলো বস্তুর চারপাশে বেঁকে যেতে পারে না', 'Light cannot bend round the object'),
      b('বস্তু অন্ধকার ছুড়ে দেয়', 'The object throws out darkness'),
      b('আলো ক্লান্ত হয়ে থেমে যায়', 'Light gets tired and stops'),
    ]),
    q(b('বাড়িতে নিরাপদে এই পরীক্ষা করতে মোমবাতির বদলে কী নেব?', 'To do this safely at home, what can replace the candle?'), [
      b('একটি টর্চ', 'A torch'),
      b('গ্যাসের চুলা', 'A gas stove'),
      b('জ্বলন্ত দিয়াশলাই', 'A burning match'),
    ]),
  ],
}
