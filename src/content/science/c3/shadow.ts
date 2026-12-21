import { b, q } from '../make'
import type { Experiment } from '../types'

export const shadow: Experiment = {
  id: 'c3-sci-shadow',
  classNo: 3,
  source: { bookId: 'c3-science', page: 116 },
  sim: 'shadows',
  title: b('ছায়া পর্যবেক্ষণ', 'Shadow of a stick through the day'),
  question: b('সূর্যের অবস্থান বদলালে লাঠির ছায়ার দৈর্ঘ্য ও দিক কীভাবে বদলায়?', 'As the Sun moves across the sky, how do the length and direction of a stick’s shadow change?'),
  materials: [b('লম্বা একটি লাঠি', 'A long stick'), b('মাপার ফিতা', 'A measuring tape'), b('খাতা ও পেনসিল', 'A notebook and pencil')],
  safety: { grownUp: false, notes: [b('কখনো সরাসরি সূর্যের দিকে তাকাই না।', 'Never look straight at the Sun.')] },
  scene: 'shadow',
  steps: [
    { say: b('খোলা মাঠে একটি লাঠি সোজা করে মাটিতে পুঁতে দিই।', 'Stand a stick straight up in the ground in an open field.'), scene: { sun: -1 } },
    {
      say: b(
        'সকাল ৯টা: সূর্য পূর্ব আকাশে নিচুতে। ছায়া লম্বা, পড়েছে পশ্চিম দিকে। মেপে খাতায় লিখি।',
        '9 in the morning: the Sun is low in the east. The shadow is long and points west. Measure it and write it down.',
      ),
      scene: { sun: 0, tape: true },
    },
    { say: b('দুপুর ১২টা: সূর্য প্রায় মাথার উপরে। ছায়া সবচেয়ে ছোটো।', '12 noon: the Sun is almost overhead. The shadow is the shortest.'), scene: { sun: 1, tape: true } },
    {
      say: b('বিকেল ৩টা: সূর্য পশ্চিম আকাশে নেমেছে। ছায়া আবার লম্বা, এবার পূর্ব দিকে।', '3 in the afternoon: the Sun has gone down in the west. The shadow is long again, now pointing east.'),
      scene: { sun: 2, tape: true },
    },
  ],
  home: {
    grownUp: false,
    need: [b('একটি লম্বা লাঠি', 'A long stick'), b('একটি ফিতা বা স্কেল, চক বা ইটের টুকরা', 'A tape or ruler, and chalk or a piece of brick')],
    steps: [
      b('রোদ পড়ে এমন খোলা জায়গায় লাঠিটি সোজা পুঁতে দাও।', 'Stand the stick upright in an open, sunny place.'),
      b('সকালে, দুপুরে আর বিকেলে ছায়ার মাথায় একটি দাগ দাও আর ছায়ার দৈর্ঘ্য মাপো।', 'In the morning, at noon and in the afternoon, mark the tip of the shadow and measure its length.'),
      b('সূর্যের দিকে কখনো সরাসরি তাকাবে না।', 'Never look straight at the Sun.'),
    ],
    ask: b('কখন ছায়া সবচেয়ে ছোটো ছিল?', 'When was the shadow shortest?'),
    choices: [b('দুপুরে', 'At noon'), b('সকালে', 'In the morning'), b('বিকেলে', 'In the afternoon')],
  },
  predict: q(b('দুপুর ১২টার দিকে লাঠির ছায়া কেমন হবে?', 'What will the stick’s shadow be like around 12 noon?'), [
    b('সবচেয়ে ছোটো', 'The shortest'),
    b('সবচেয়ে লম্বা', 'The longest'),
    b('সকালের মতোই', 'The same as in the morning'),
  ]),
  result: b(
    'আলো সোজা পথে চলে, লাঠি আলো আটকে দেয়, তাই সূর্যের উল্টো দিকে ছায়া পড়ে। সূর্য নিচুতে থাকলে ছায়া লম্বা হয়, মাথার উপরে থাকলে ছায়া ছোটো হয়। সূর্য পূর্ব থেকে পশ্চিমে সরে, তাই ছায়া পশ্চিম থেকে পূর্বে ঘোরে।',
    'Light travels in straight lines and the stick blocks it, so the shadow falls on the side away from the Sun. A low Sun makes a long shadow; a Sun overhead makes a short one. The Sun moves from east to west, so the shadow turns from west to east.',
  ),
  explain: [
    q(b('সকালে সূর্য পূর্ব দিকে থাকলে ছায়া পড়ে কোন দিকে?', 'In the morning, with the Sun in the east, which way does the shadow point?'), [
      b('পশ্চিম দিকে', 'West'),
      b('পূর্ব দিকে', 'East'),
      b('উত্তর দিকে', 'North'),
    ]),
    q(b('দিনের কোন সময় ছায়া সবচেয়ে ছোটো হয়?', 'At what time of day is the shadow shortest?'), [b('দুপুরের দিকে', 'Around noon'), b('ভোরে', 'At dawn'), b('সন্ধ্যার আগে', 'Just before evening')]),
    q(b('ছায়া তৈরি হয় কেন?', 'Why does a shadow form?'), [
      b('বস্তু আলোর পথ আটকে দেয়', 'An object blocks the path of light'),
      b('বস্তু নিজে অন্ধকার তৈরি করে', 'The object makes darkness'),
      b('সূর্য ঠান্ডা হয়ে যায়', 'The Sun gets cold'),
    ]),
  ],
}
