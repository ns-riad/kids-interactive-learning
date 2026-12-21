import { b, q } from '../make'
import type { Experiment } from '../types'

export const stemWater: Experiment = {
  id: 'c3-sci-stem-water',
  classNo: 3,
  source: { bookId: 'c3-science', page: 3 },
  title: b('কাণ্ডের মাধ্যমে পানি পরিবহণ', 'Water moves up the stem'),
  question: b('গাছ মাটি থেকে যে পানি নেয়, তা পাতায় পৌঁছায় কীভাবে?', 'A plant takes water from the soil. How does it reach the leaves?'),
  materials: [
    b('নরম কাণ্ডের একটি গাছ (পেপেরোমিয়া বা কলমি শাক)', 'A soft-stemmed plant (peperomia or water spinach)'),
    b('একটি স্বচ্ছ গ্লাস ও পানি', 'A clear glass and water'),
    b('লাল খাবারের রং', 'Red food colour'),
  ],
  safety: { grownUp: false, notes: [b('শুধু খাবারের রং ব্যবহার করি, কালি বা রাসায়নিক নয়।', 'Use food colour only, never ink or chemicals.')] },
  scene: 'stemWater',
  steps: [
    { say: b('একটি স্বচ্ছ গ্লাসে পানি নিই।', 'Pour water into a clear glass.'), scene: { water: 1 } },
    { say: b('পানিতে কয়েক ফোঁটা লাল রং মেশাই।', 'Mix a few drops of red colour into the water.'), scene: { water: 1, red: true } },
    { say: b('নরম কাণ্ডের গাছটি গোড়াসহ লাল পানিতে রাখি।', 'Stand the soft-stemmed plant in the red water, roots first.'), scene: { water: 1, red: true, plant: true } },
    {
      say: b('৬ থেকে ৭ ঘণ্টা অপেক্ষা করি। লাল পানি ধীরে ধীরে কাণ্ড বেয়ে উপরে ওঠে।', 'Wait 6 to 7 hours. The red water slowly climbs up the stem.'),
      scene: { water: 0.8, red: true, plant: true, rise: 0.6, clock: 1 },
    },
    {
      say: b('পাতার শিরাগুলো লালচে হয়ে গেছে। লাল পানি পাতায় পৌঁছে গেছে!', 'The veins of the leaves have turned reddish. The red water has reached the leaves!'),
      scene: { water: 0.7, red: true, plant: true, rise: 1, leaves: 1, clock: 1 },
    },
  ],
  home: {
    grownUp: true,
    need: [b('একটি নরম কাণ্ডের গাছ বা কলমি শাক', 'A soft-stemmed plant or a stalk of kolmi shak'), b('একটি গ্লাস পানি', 'A glass of water'), b('লাল খাবারের রং', 'Red food colour')],
    steps: [
      b('গ্লাসের পানিতে কয়েক ফোঁটা লাল খাবারের রং মেশাও।', 'Mix a few drops of red food colour into the glass of water.'),
      b('বড়দের সাহায্যে শাকের ডাঁটার নিচের দিক একটু কেটে নাও, তারপর ডাঁটাটি রঙিন পানিতে দাঁড় করাও।', 'Ask a grown-up to cut the bottom of the stalk, then stand it in the coloured water.'),
      b('৬ থেকে ৭ ঘণ্টা রেখে দাও। মাঝে মাঝে পাতা আর ডাঁটা দেখো।', 'Leave it for 6 to 7 hours. Look at the leaves and the stalk now and then.'),
    ],
    ask: b('পাতা আর ডাঁটায় কী দেখলে?', 'What did you see in the leaves and the stalk?'),
    choices: [
      b('লাল রং পাতা পর্যন্ত উঠে গেছে', 'The red colour went up to the leaves'),
      b('রং শুধু পানিতেই রয়ে গেছে', 'The colour stayed in the water only'),
      b('পাতা সাদা হয়ে গেছে', 'The leaves turned white'),
    ],
  },
  predict: q(b('লাল পানিতে গাছ রাখলে ৬ থেকে ৭ ঘণ্টা পর কী হবে?', 'What will happen 6 to 7 hours after the plant stands in red water?'), [
    b('পাতার শিরা লালচে হবে', 'The leaf veins will turn reddish'),
    b('কিছুই বদলাবে না', 'Nothing will change'),
    b('গাছটি সাদা হয়ে যাবে', 'The plant will turn white'),
  ]),
  result: b(
    'কাণ্ডের ভেতরে সরু নলের মতো পথ আছে। মূল যে পানি শোষণ করে, কাণ্ড সেই পানি এই পথে পাতায় পৌঁছে দেয়। লাল রং সেই পথটি আমাদের চোখে দেখিয়ে দিল।',
    'Inside the stem are thin tube-like paths. The stem carries the water the roots take up along these paths to the leaves. The red colour let us see that path.',
  ),
  explain: [
    q(b('মূল থেকে পাতায় পানি পৌঁছে দেয় গাছের কোন অংশ?', 'Which part of the plant carries water from the roots to the leaves?'), [b('কাণ্ড', 'The stem'), b('ফুল', 'The flower'), b('ফল', 'The fruit')]),
    q(b('পানিতে লাল রং মেশানো হলো কেন?', 'Why did we mix red colour into the water?'), [
      b('পানি কোন পথে যায় তা দেখার জন্য', 'To see which way the water goes'),
      b('গাছ তাড়াতাড়ি বড় করার জন্য', 'To make the plant grow faster'),
      b('গাছকে খাবার দেওয়ার জন্য', 'To feed the plant'),
    ]),
    q(b('কাণ্ড বেয়ে ওঠা পানি শেষে কোথায় পৌঁছায়?', 'Where does the water that climbs the stem finally reach?'), [
      b('পাতায়', 'The leaves'),
      b('আবার গ্লাসে', 'Back into the glass'),
      b('শুধু মূলে', 'Only the roots'),
    ]),
  ],
}
