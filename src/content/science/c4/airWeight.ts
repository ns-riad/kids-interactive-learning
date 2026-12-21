import { b, q } from '../make'
import type { Experiment } from '../types'

export const airWeight: Experiment = {
  id: 'c4-sci-air-weight',
  classNo: 4,
  source: { bookId: 'c4-science', page: 39 },
  title: b('বাতাসের ওজন আছে', 'Air has weight'),
  question: b('বাতাস কি কঠিন ও তরলের মতো ওজনদার?', 'Does air have weight, like solids and liquids?'),
  materials: [b('একটি রুলার স্কেল', 'A ruler'), b('সুতা', 'Thread'), b('একই রকম দুটি বেলুন', 'Two balloons of the same kind')],
  safety: {
    grownUp: false,
    notes: [b('ফাটা বেলুনের টুকরা মুখে দিই না।', 'Never put pieces of a burst balloon in the mouth.'), b('পলিথিনের ব্যাগ কখনো মাথায় পরি না।', 'Never put a polythene bag over the head.')],
  },
  scene: 'airWeight',
  steps: [
    {
      say: b('রুলারের ঠিক মাঝখানে সুতা বেঁধে ঝুলাই, যাতে রুলার সমান হয়ে থাকে।', 'Tie a thread at the exact middle of the ruler and hang it so it stays level.'),
      scene: { a: 0, b: 0, tilt: 0, balloons: false },
    },
    {
      say: b('দুই প্রান্তে সমান দূরত্বে একটি করে চুপসানো বেলুন বাঁধি। রুলার সমান থাকে।', 'Tie a flat balloon at each end, at the same distance. The ruler stays level.'),
      scene: { a: 0, b: 0, tilt: 0, balloons: true },
    },
    {
      say: b('একটি বেলুন খুলে ফুঁ দিয়ে বাতাসে ভরি, তারপর একই জায়গায় আবার বাঁধি।', 'Untie one balloon, blow it full of air, and tie it back at the same place.'),
      scene: { a: 1, b: 0, tilt: 0, balloons: true },
    },
    { say: b('রুলারটি বাতাসভরা বেলুনের দিকে নিচে হেলে পড়েছে!', 'The ruler tips down on the side of the full balloon!'), scene: { a: 1, b: 0, tilt: 1, balloons: true } },
  ],
  home: {
    grownUp: false,
    need: [b('একটি স্কেল, সুতা', 'A ruler and thread'), b('দুটি একই রকম বেলুন', 'Two balloons of the same kind')],
    steps: [
      b('স্কেলের মাঝখানে সুতা বেঁধে ঝুলিয়ে দাও, যেন সোজা থাকে।', 'Tie a thread to the middle of the ruler and hang it so it hangs level.'),
      b('দুই প্রান্তে দুটি খালি বেলুন বাঁধো। স্কেল সোজা আছে কিনা দেখো।', 'Tie an empty balloon to each end. Check the ruler is still level.'),
      b('একটি বেলুন খুলে ফুলিয়ে আবার একই জায়গায় বাঁধো।', 'Take one balloon off, blow it up and tie it back in the same place.'),
    ],
    ask: b('স্কেলের কী হলো?', 'What did the ruler do?'),
    choices: [
      b('ফোলানো বেলুনের দিকে নেমে গেল', 'It tipped down on the side of the blown-up balloon'),
      b('খালি বেলুনের দিকে নেমে গেল', 'It tipped down on the side of the empty balloon'),
      b('সোজা থাকল', 'It stayed level'),
    ],
  },
  predict: q(b('বাতাসভরা বেলুনটি আবার ঝোলালে রুলারটি কী করবে?', 'When the air-filled balloon hangs again, what will the ruler do?'), [
    b('বাতাসভরা বেলুনের দিকে হেলে পড়বে', 'Tip towards the full balloon'),
    b('চুপসানো বেলুনের দিকে হেলে পড়বে', 'Tip towards the flat balloon'),
    b('সমানই থাকবে', 'Stay level'),
  ]),
  result: b(
    'দুই দিকের বেলুন একই রকম, পার্থক্য শুধু ভেতরের বাতাসে। তাই যে দিক ভারী হলো, তা বাতাসের ওজনের জন্য। বাতাস পদার্থ: এর ওজন আছে এবং এটি জায়গা দখল করে।',
    'The two balloons are the same; the only difference is the air inside. So the side that got heavier did so because of the air’s weight. Air is matter: it has weight and takes up space.',
  ),
  explain: [
    q(b('কোনটির কারণে এক দিক ভারী হলো?', 'What made one side heavier?'), [b('বেলুনের ভেতরের বাতাস', 'The air inside the balloon'), b('বেলুনের রং', 'The balloon’s colour'), b('সুতা', 'The thread')]),
    q(b('দুটি বেলুন একই রকম নেওয়া হলো কেন?', 'Why were the two balloons the same kind?'), [
      b('যাতে পার্থক্য শুধু বাতাসে থাকে', 'So the only difference is the air'),
      b('যাতে দেখতে সুন্দর লাগে', 'So they look nice'),
      b('কোনো কারণ নেই', 'For no reason'),
    ]),
    q(b('বাতাস সম্পর্কে কোনটি ঠিক?', 'Which is true about air?'), [
      b('এর ওজন আছে, এটি জায়গা দখল করে', 'It has weight and takes up space'),
      b('এটি পদার্থ নয়', 'It is not matter'),
      b('এর কোনো ওজন নেই', 'It has no weight'),
    ]),
  ],
}
