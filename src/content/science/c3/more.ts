import { b, q } from '../make'
import type { Experiment } from '../types'

/** Class 3 experiments and observations added in phase 6 (science-inventory.md), in book order. */

export const plantParts: Experiment = {
  id: 'c3-sci-plant-parts',
  classNo: 3,
  source: { bookId: 'c3-science', page: 1 },
  title: b('উদ্ভিদের অংশ পর্যবেক্ষণ', 'Observe the parts of a plant'),
  question: b('একটি গাছের কী কী অংশ থাকে, আর প্রতিটি কী কাজ করে?', 'What parts does a plant have, and what does each part do?'),
  materials: [b('বাইরে থেকে আনা একটি ছোটো গাছ (মাটিসহ)', 'A small plant from outside, with its soil'), b('একটি সাদা কাগজ', 'A sheet of white paper')],
  safety: { grownUp: false, notes: [b('কাঁটাওয়ালা বা অচেনা গাছ ছিঁড়বে না।', 'Do not pull up thorny or unknown plants.'), b('কাজ শেষে হাত ধুই।', 'Wash hands afterwards.')] },
  scene: 'plantParts',
  steps: [
    { say: b('একটি ছোটো গাছ মাটিসহ তুলে আনি আর সাদা কাগজে রাখি।', 'Lift a small plant out with its soil and lay it on white paper.'), scene: { part: 0 } },
    { say: b('মাটির নিচের অংশ মূল। মূল গাছকে মাটিতে আটকে রাখে আর পানি শুষে নেয়।', 'The part under the soil is the root. It holds the plant in the soil and takes in water.'), scene: { part: 1 } },
    { say: b('মূলের ওপরে কাণ্ড। কাণ্ড গাছকে খাড়া রাখে আর পানি ওপরে পাঠায়।', 'Above the root is the stem. It holds the plant up and carries water upward.'), scene: { part: 2 } },
    { say: b('সবুজ পাতা সূর্যের আলো দিয়ে গাছের খাবার তৈরি করে।', 'The green leaves make the plant’s food using sunlight.'), scene: { part: 3 } },
    { say: b('ফুল থেকে ফল হয়, আর ফলের ভেতরে থাকে বীজ।', 'Flowers turn into fruits, and fruits hold the seeds.'), scene: { part: 5 } },
    { say: b('মূল, কাণ্ড, পাতা, ফুল আর ফল: সব মিলে একটি পূর্ণ গাছ।', 'Root, stem, leaf, flower and fruit: together they make a whole plant.'), scene: { part: 0, all: true } },
  ],
  predict: q(b('গাছের কোন অংশ মাটির নিচে থাকে?', 'Which part of a plant is under the soil?'), [b('মূল', 'The root'), b('ফুল', 'The flower'), b('পাতা', 'The leaf')]),
  result: b(
    'একটি সপুষ্পক গাছের প্রধান অংশ মূল, কাণ্ড, পাতা, ফুল ও ফল। মূল মাটি থেকে পানি নেয়, কাণ্ড তা ওপরে পাঠায়, পাতা খাবার তৈরি করে আর ফুল থেকে ফল ও বীজ হয়।',
    'The main parts of a flowering plant are the root, stem, leaf, flower and fruit. The root takes water from the soil, the stem carries it up, the leaves make food, and flowers become fruits with seeds.',
  ),
  explain: [
    q(b('গাছের খাবার তৈরি করে কোন অংশ?', 'Which part makes the plant’s food?'), [b('পাতা', 'The leaf'), b('মূল', 'The root'), b('ফল', 'The fruit')]),
    q(b('মূলের একটি কাজ কী?', 'What is one job of the root?'), [
      b('মাটি থেকে পানি শুষে নেওয়া', 'Taking in water from the soil'),
      b('ফুল ফোটানো', 'Making flowers bloom'),
      b('আলো তৈরি করা', 'Making light'),
    ]),
    q(b('বীজ কোথায় থাকে?', 'Where are the seeds?'), [b('ফলের ভেতরে', 'Inside the fruit'), b('কাণ্ডের ভেতরে', 'Inside the stem'), b('পাতার ওপরে', 'On the leaves')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('বাড়ির আশপাশে একটি ছোটো গাছ খুঁজে বের করো, যেমন একটি আগাছা।', 'Find a small plant near your home, such as a weed.'),
      b('সাবধানে মাটিসহ তুলে কাগজে রাখো।', 'Lift it out carefully with its soil and lay it on paper.'),
      b('মূল, কাণ্ড, পাতা খুঁজে বের করো। ফুল বা ফল থাকলে সেগুলোও খোঁজো।', 'Find the root, the stem and the leaves. Look for flowers or fruits too.'),
    ],
    ask: b('তোমার গাছে কোন অংশগুলো খুঁজে পেলে?', 'Which parts did you find on your plant?'),
    choices: [b('মূল, কাণ্ড আর পাতা', 'Root, stem and leaves'), b('শুধু ফুল', 'Only a flower'), b('কোনো অংশই নয়', 'No parts at all')],
  },
}

export const animals: Experiment = {
  id: 'c3-sci-animals',
  classNo: 3,
  source: { bookId: 'c3-science', page: 11 },
  title: b('আশপাশের প্রাণী পর্যবেক্ষণ', 'Observe animals around us'),
  question: b('আমাদের চারপাশের প্রাণীরা কোথায় থাকে আর কীভাবে চলে?', 'Where do the animals around us live, and how do they move?'),
  materials: [b('একটি খাতা আর পেনসিল', 'A notebook and pencil'), b('বাড়ির উঠান, বাগান বা পুকুরপাড়', 'A yard, garden or pond')],
  safety: { grownUp: false, notes: [b('প্রাণীদের দূর থেকে দেখি, ছুঁই না।', 'Watch animals from a distance; do not touch them.'), b('পুকুরের ধারে বড়দের সাথে যাই।', 'Go near a pond only with a grown-up.')] },
  scene: 'animals',
  steps: [
    { say: b('একটি খাতা নিয়ে বাইরে যাই আর চুপচাপ চারপাশ দেখি।', 'Take a notebook outside and look around quietly.'), scene: { show: 0 } },
    { say: b('গাছের ডালে একটি পাখি। পাখি উড়ে চলে।', 'A bird is on a branch. Birds move by flying.'), scene: { show: 1 } },
    { say: b('মাঠে একটি গরু ঘাস খাচ্ছে। গরু হেঁটে চলে।', 'A cow eats grass in the field. Cows move by walking.'), scene: { show: 2 } },
    { say: b('পুকুরে মাছ সাঁতার কাটছে।', 'Fish swim in the pond.'), scene: { show: 3 } },
    { say: b('ভেজা মাটিতে কেঁচো বুকে ভর দিয়ে চলে।', 'An earthworm crawls through the damp soil.'), scene: { show: 4 } },
    { say: b('খাতায় লিখি: কে কোথায় থাকে আর কীভাবে চলে।', 'Write down who lives where and how each one moves.'), scene: { show: 4, labels: true } },
  ],
  predict: q(b('মাছ কোথায় থাকে?', 'Where do fish live?'), [b('পানিতে', 'In water'), b('গাছে', 'In trees'), b('মাটির নিচে', 'Under the soil')]),
  result: b(
    'প্রাণীরা নানা জায়গায় থাকে: কেউ গাছে, কেউ মাঠে, কেউ পানিতে, কেউ মাটির নিচে। থাকার জায়গা অনুযায়ী তারা নানাভাবে চলে: ওড়ে, হাঁটে, সাঁতার কাটে বা বুকে ভর দিয়ে চলে।',
    'Animals live in many places: in trees, on land, in water and under the soil. They move in ways that suit where they live: flying, walking, swimming or crawling.',
  ),
  explain: [
    q(b('পাখি সাধারণত কীভাবে চলে?', 'How do birds usually move?'), [b('উড়ে', 'By flying'), b('সাঁতার কেটে', 'By swimming'), b('বুকে ভর দিয়ে', 'By crawling')]),
    q(b('কেঁচো কোথায় থাকে?', 'Where does an earthworm live?'), [b('মাটির নিচে', 'Under the soil'), b('গাছের ডালে', 'On branches'), b('পুকুরের পানিতে', 'In pond water')]),
    q(b('প্রাণী দেখার সময় কী করা উচিত?', 'What should we do when watching animals?'), [
      b('দূর থেকে চুপচাপ দেখা', 'Watch quietly from a distance'),
      b('ধরে টানাটানি করা', 'Catch and pull them'),
      b('ঢিল ছোঁড়া', 'Throw stones'),
    ]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('১০ মিনিট উঠানে বা জানালার পাশে চুপচাপ বসো।', 'Sit quietly in the yard or by a window for 10 minutes.'),
      b('যত প্রাণী দেখো, খাতায় নাম লেখো বা ছবি আঁকো।', 'Write the name or draw each animal you see.'),
      b('প্রতিটির পাশে লেখো: কোথায় ছিল আর কীভাবে চলছিল।', 'Next to each, write where it was and how it moved.'),
    ],
    ask: b('কতগুলো আলাদা প্রাণী দেখলে?', 'How many different animals did you see?'),
    choices: [b('৩টি বা তার বেশি', '3 or more'), b('১ বা ২টি', '1 or 2'), b('একটিও না', 'None')],
  },
}

export const insect: Experiment = {
  id: 'c3-sci-insect',
  classNo: 3,
  source: { bookId: 'c3-science', page: 19 },
  title: b('কীটপতঙ্গের দেহের অংশ', 'Observe the parts of an insect'),
  question: b('একটি পোকার দেহ কয়টি ভাগে ভাগ করা, আর তার কয়টি পা?', 'How many parts does an insect’s body have, and how many legs?'),
  materials: [
    b('একটি ছোটো পোকা (যেমন ঘাসফড়িং)', 'A small insect, such as a grasshopper'),
    b('ঢাকনায় ছিদ্র করা একটি স্বচ্ছ বয়াম', 'A clear jar with holes in the lid'),
    b('একটি আতশ কাচ (থাকলে)', 'A magnifying glass, if you have one'),
  ],
  safety: {
    grownUp: true,
    notes: [
      b('মৌমাছি, বোলতা বা পিঁপড়ার মতো কামড়ানো পোকা ধরবে না।', 'Never catch stinging or biting insects such as bees, wasps or ants.'),
      b('দেখা শেষে পোকাটিকে ছেড়ে দাও। পরে হাত ধোও।', 'Let the insect go when you finish. Wash your hands.'),
    ],
  },
  scene: 'insect',
  steps: [
    { say: b('বড়দের সাহায্যে একটি ঘাসফড়িং বয়ামে রাখি। ঢাকনায় বাতাসের ছিদ্র আছে।', 'With a grown-up, put a grasshopper in a jar. The lid has air holes.'), scene: { part: 0, jar: true } },
    { say: b('সামনের অংশ মাথা। এখানে চোখ আর দুটি শুঁড় থাকে।', 'The front part is the head. It has the eyes and two feelers.'), scene: { part: 1, jar: true } },
    { say: b('মাঝের অংশ বক্ষ। পা আর ডানা এখানে লাগানো।', 'The middle part is the thorax. The legs and wings join here.'), scene: { part: 2, jar: true } },
    { say: b('পেছনের লম্বা অংশ উদর।', 'The long back part is the abdomen.'), scene: { part: 3, jar: true } },
    { say: b('পা গুনি: বক্ষের দুই পাশে তিনটি করে, মোট ছয়টি পা।', 'Count the legs: three on each side of the thorax, six in all.'), scene: { part: 4, jar: true } },
    { say: b('দেখা শেষ, পোকাটিকে যেখানে পেয়েছিলাম সেখানে ছেড়ে দিই।', 'Done: let the insect go where we found it.'), scene: { part: 5 } },
  ],
  predict: q(b('একটি পোকার কয়টি পা থাকে?', 'How many legs does an insect have?'), [b('ছয়টি', 'Six'), b('চারটি', 'Four'), b('আটটি', 'Eight')]),
  result: b(
    'পোকার দেহ তিন ভাগে ভাগ করা: মাথা, বক্ষ আর উদর। বক্ষে তিন জোড়া, অর্থাৎ ছয়টি পা থাকে। তাই মাকড়সা পোকা নয়: তার আটটি পা।',
    'An insect’s body has three parts: head, thorax and abdomen. Three pairs of legs, six in all, join the thorax. That is why a spider is not an insect: it has eight legs.',
  ),
  explain: [
    q(b('পোকার দেহের তিনটি ভাগ কী কী?', 'What are the three parts of an insect’s body?'), [
      b('মাথা, বক্ষ, উদর', 'Head, thorax, abdomen'),
      b('মূল, কাণ্ড, পাতা', 'Root, stem, leaf'),
      b('মাথা, লেজ, পাখনা', 'Head, tail, fins'),
    ]),
    q(b('পোকার পা দেহের কোন অংশে লাগানো?', 'Which part of the body do the legs join?'), [b('বক্ষ', 'The thorax'), b('মাথা', 'The head'), b('উদর', 'The abdomen')]),
    q(b('মাকড়সা পোকা নয় কেন?', 'Why is a spider not an insect?'), [b('এর আটটি পা', 'It has eight legs'), b('এটি খুব ছোটো', 'It is very small'), b('এটি উড়তে পারে', 'It can fly')]),
  ],
  home: {
    grownUp: true,
    steps: [
      b('বড়দের সাথে বাগানে একটি ঘাসফড়িং বা প্রজাপতি খোঁজো। কামড়ানো পোকা নয়।', 'With a grown-up, look for a grasshopper or butterfly in the garden. No biting insects.'),
      b('ধরার দরকার নেই: কাছ থেকে দেখো, বা বয়ামে অল্প সময় রেখে দেখো।', 'You need not catch it: look closely, or keep it in a jar for a short time.'),
      b('মাথা, বক্ষ, উদর খোঁজো আর পা গুনে দেখো। তারপর ছেড়ে দাও আর হাত ধোও।', 'Find the head, thorax and abdomen and count the legs. Then let it go and wash your hands.'),
    ],
    ask: b('তোমার পোকার কয়টি পা গুনলে?', 'How many legs did you count?'),
    choices: [b('ছয়টি', 'Six'), b('চারটি', 'Four'), b('আটটি', 'Eight')],
  },
}

export const ballOrange: Experiment = {
  id: 'c3-sci-ball-orange',
  classNo: 3,
  source: { bookId: 'c3-science', page: 39 },
  title: b('ফুটবল আর কমলার তুলনা', 'Compare a football and an orange'),
  question: b('ফুটবল আর কমলার মধ্যে কী কী মিল আছে?', 'What do a football and an orange have in common?'),
  materials: [b('একটি ফুটবল', 'A football'), b('একটি কমলা', 'An orange')],
  safety: { grownUp: false, notes: [b('ঘরের ভেতরে বল ছুঁড়বে না।', 'Do not throw the ball indoors.')] },
  scene: 'ballOrange',
  steps: [
    { say: b('একটি ফুটবল আর একটি কমলা পাশাপাশি রাখি।', 'Put a football and an orange side by side.'), scene: { step: 0 } },
    { say: b('দুটো দুই হাতে নিই বা দাঁড়িপাল্লায় তুলি: দুটোরই ওজন আছে।', 'Hold one in each hand, or put them on a balance: both have weight.'), scene: { step: 1 } },
    { say: b('দুটোই কিছুটা জায়গা দখল করে। এই জায়গাকে বলে আয়তন।', 'Both take up some space. That space is called volume.'), scene: { step: 2 } },
    { say: b('দুটোরই নিজস্ব আকার আছে: গোল।', 'Both have their own shape: round.'), scene: { step: 3 } },
    { say: b('যার ওজন আছে আর যা জায়গা দখল করে, তাই পদার্থ।', 'Anything that has weight and takes up space is matter.'), scene: { step: 3 } },
  ],
  predict: q(b('ফুটবল আর কমলার মধ্যে কোনটি সত্যি?', 'Which is true for both the football and the orange?'), [
    b('দুটোরই ওজন আছে', 'Both have weight'),
    b('শুধু কমলার ওজন আছে', 'Only the orange has weight'),
    b('কোনোটিরই ওজন নেই', 'Neither has weight'),
  ]),
  result: b(
    'ফুটবল আর কমলা দুটোই পদার্থ। পদার্থের ওজন আছে, এটি জায়গা দখল করে (আয়তন) আর কঠিন পদার্থের নিজস্ব আকার থাকে।',
    'A football and an orange are both matter. Matter has weight, takes up space (volume), and a solid has its own shape.',
  ),
  explain: [
    q(b('কোনো বস্তু যে জায়গা দখল করে তাকে কী বলে?', 'What do we call the space a thing takes up?'), [b('আয়তন', 'Volume'), b('ওজন', 'Weight'), b('রং', 'Colour')]),
    q(b('পদার্থ কোনটি?', 'What is matter?'), [
      b('যার ওজন আছে ও যা জায়গা দখল করে', 'Anything with weight that takes up space'),
      b('শুধু যা খাওয়া যায়', 'Only things we can eat'),
      b('শুধু যা গোল', 'Only round things'),
    ]),
    q(b('ফুটবল আর কমলার আকার কেমন?', 'What shape are the football and the orange?'), [b('গোল', 'Round'), b('চারকোনা', 'Square'), b('তিনকোনা', 'Triangle')]),
  ],
  home: {
    grownUp: false,
    need: [b('একটি বল আর একটি ফল (কমলা, আপেল বা পেয়ারা)', 'A ball and a fruit (an orange, apple or guava)')],
    steps: [
      b('এক হাতে বল, অন্য হাতে ফল নাও।', 'Hold the ball in one hand and the fruit in the other.'),
      b('চোখ বন্ধ করে বলো কোনটি বেশি ভারী লাগছে।', 'Close your eyes and say which feels heavier.'),
      b('দুটোর আকার দেখো আর কতটা জায়গা নেয় তুলনা করো।', 'Look at their shapes and compare how much space each takes.'),
    ],
    ask: b('দুটোর মধ্যে কোন মিল পেলে?', 'What did both have?'),
    choices: [b('দুটোরই ওজন ও আকার আছে', 'Both have weight and a shape'), b('শুধু বলের ওজন আছে', 'Only the ball has weight'), b('কোনো মিল নেই', 'Nothing in common')],
  },
}

export const stoneVolume: Experiment = {
  id: 'c3-sci-stone-volume',
  classNo: 3,
  source: { bookId: 'c3-science', page: 40 },
  title: b('কোনটির আয়তন বেশি?', 'Find the bigger one'),
  question: b('পানির সাহায্যে কীভাবে বুঝব কোন পাথরের আয়তন বেশি?', 'How can water show which stone has more volume?'),
  materials: [b('দুটি একই রকম গ্লাস', 'Two glasses of the same size'), b('পানি', 'Water'), b('একটি ছোটো ও একটি বড় পাথর', 'A small and a big stone'), b('চারটি রাবার ব্যান্ড', 'Four rubber bands')],
  safety: { grownUp: false, notes: [b('পাথর আস্তে ছাড়ো, যেন গ্লাস না ভাঙে।', 'Lower the stones gently so the glass does not break.')] },
  scene: 'stoneVolume',
  steps: [
    { say: b('দুটি গ্লাসে সমান পানি নিই আর পানির ওপরে রাবার ব্যান্ড দিয়ে দাগ দিই।', 'Fill two glasses with the same amount of water and mark the level with a rubber band.'), scene: {} },
    { say: b('প্রথম গ্লাসে ছোটো পাথরটি আস্তে ছেড়ে দিই।', 'Gently lower the small stone into the first glass.'), scene: { small: true } },
    { say: b('দ্বিতীয় গ্লাসে বড় পাথরটি ছেড়ে দিই।', 'Lower the big stone into the second glass.'), scene: { small: true, big: true } },
    { say: b('নতুন পানির উচ্চতায় আরেকটি রাবার ব্যান্ড বাঁধি আর তুলনা করি।', 'Mark the new water level with another rubber band and compare.'), scene: { small: true, big: true, marks: true } },
  ],
  predict: q(b('কোন গ্লাসে পানি বেশি উঠবে?', 'In which glass will the water rise more?'), [
    b('বড় পাথরের গ্লাসে', 'The glass with the big stone'),
    b('ছোটো পাথরের গ্লাসে', 'The glass with the small stone'),
    b('দুটোতে সমান', 'Both the same'),
  ]),
  result: b(
    'পাথর পানিতে ঢুকলে নিজের জায়গার সমান পানি সরিয়ে দেয়, তাই পানির উচ্চতা বাড়ে। বড় পাথর বেশি জায়গা নেয়, অর্থাৎ তার আয়তন বেশি, তাই পানিও বেশি ওঠে।',
    'A stone in water pushes aside as much water as the space it takes, so the level rises. The big stone takes more space, so it has more volume and the water rises more.',
  ),
  explain: [
    q(b('পাথর দিলে পানির উচ্চতা বাড়ল কেন?', 'Why did the water level rise?'), [
      b('পাথর জায়গা দখল করে পানি সরিয়েছে', 'The stone took up space and pushed the water aside'),
      b('পাথর থেকে পানি বেরিয়েছে', 'Water came out of the stone'),
      b('পানি গরম হয়েছে', 'The water got warm'),
    ]),
    q(b('বেশি পানি সরাল যে পাথর, তার কী বেশি?', 'The stone that moved more water has more what?'), [b('আয়তন', 'Volume'), b('রং', 'Colour'), b('ঠান্ডা', 'Coldness')]),
    q(b('পরীক্ষাটি ন্যায্য করতে কী একই রাখলাম?', 'What did we keep the same to make it fair?'), [
      b('গ্লাস আর পানির পরিমাণ', 'The glasses and the amount of water'),
      b('পাথরের আকার', 'The size of the stones'),
      b('কিছুই না', 'Nothing'),
    ]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('দুটি একই গ্লাসে সমান পানি নিয়ে বাইরে থেকে কলম দিয়ে পানির দাগ দাও।', 'Put the same amount of water in two same glasses and mark the level with a pen outside.'),
      b('একটিতে ছোটো, অন্যটিতে বড় একটি পাথর বা চাবির গোছা আস্তে ছাড়ো।', 'Gently lower a small stone into one and a big stone or a bunch of keys into the other.'),
      b('নতুন উচ্চতায় আবার দাগ দিয়ে তুলনা করো।', 'Mark the new levels and compare.'),
    ],
    ask: b('কোন গ্লাসে পানি বেশি উঠল?', 'In which glass did the water rise more?'),
    choices: [b('বড় জিনিসের গ্লাসে', 'The one with the bigger thing'), b('ছোটো জিনিসের গ্লাসে', 'The one with the smaller thing'), b('দুটোতে সমান', 'Both the same')],
  },
}

export const waterStates: Experiment = {
  id: 'c3-sci-water-states',
  classNo: 3,
  source: { bookId: 'c3-science', page: 47 },
  sim: 'heat-water',
  title: b('পানির অবস্থার পরিবর্তন', 'Water changes state'),
  question: b('তাপ দিলে বরফের কী হয়, আর বাষ্প ঠান্ডা হলে কী হয়?', 'What happens to ice when heated, and to steam when it cools?'),
  materials: [b('কয়েক টুকরা বরফ', 'A few pieces of ice'), b('একটি পাতিল আর ঢাকনা', 'A pot with a lid'), b('চুলা (শুধু বড়রা জ্বালাবেন)', 'A stove (only grown-ups light it)')],
  safety: {
    grownUp: true,
    notes: [
      b('চুলা, আগুন আর গরম পানি শুধু বড়রা ব্যবহার করবেন।', 'Only grown-ups use the stove, fire and hot water.'),
      b('বাষ্পে হাত দেবে না: বাষ্পে মারাত্মক পোড়া লাগে।', 'Keep hands out of steam: it burns badly.'),
    ],
  },
  scene: 'waterStates',
  steps: [
    { say: b('পাতিলে কয়েক টুকরা বরফ রাখি। বরফ কঠিন, এর নিজের আকার আছে।', 'Put some ice in a pot. Ice is a solid with its own shape.'), scene: { stage: 0 } },
    { say: b('বড়রা চুলা জ্বালান। তাপে বরফ গলে তরল পানি হয়।', 'A grown-up lights the stove. The heat melts the ice into liquid water.'), scene: { stage: 1 } },
    { say: b('আরও তাপ দিলে পানি ফুটতে থাকে আর বাষ্প হয়ে উড়ে যায়।', 'With more heat the water boils and goes off as steam.'), scene: { stage: 2 } },
    { say: b('পাতিলে ঢাকনা দিই। বাষ্প ঠান্ডা ঢাকনায় লেগে আবার পানির ফোঁটা হয়।', 'Put the lid on. Steam touches the cooler lid and turns back into drops of water.'), scene: { stage: 3, lid: true } },
  ],
  predict: q(b('বরফে তাপ দিলে প্রথমে কী হবে?', 'What happens first when ice is heated?'), [
    b('গলে পানি হবে', 'It melts into water'),
    b('সরাসরি বাষ্প হবে', 'It turns straight into steam'),
    b('আরও শক্ত হবে', 'It gets harder'),
  ]),
  result: b(
    'পানি তিন অবস্থায় থাকে: কঠিন (বরফ), তরল (পানি) আর বায়বীয় (বাষ্প)। তাপ দিলে বরফ গলে পানি হয়, পানি ফুটে বাষ্প হয়। বাষ্প ঠান্ডা হলে আবার পানি হয়।',
    'Water comes in three states: solid (ice), liquid (water) and gas (steam). Heat melts ice into water and boils water into steam. When steam cools it turns back into water.',
  ),
  explain: [
    q(b('বরফ পানির কোন অবস্থা?', 'Which state of water is ice?'), [b('কঠিন', 'Solid'), b('তরল', 'Liquid'), b('বায়বীয়', 'Gas')]),
    q(b('ঢাকনার নিচে পানির ফোঁটা জমল কেন?', 'Why did drops form under the lid?'), [
      b('বাষ্প ঠান্ডা হয়ে পানি হয়েছে', 'Steam cooled and turned into water'),
      b('ঢাকনা থেকে পানি বেরিয়েছে', 'Water came out of the lid'),
      b('বরফ উড়ে গেছে', 'The ice flew up'),
    ]),
    q(b('পানিকে বাষ্প করতে কী লাগে?', 'What turns water into steam?'), [b('তাপ', 'Heat'), b('ঠান্ডা', 'Cold'), b('লবণ', 'Salt')]),
  ],
  home: {
    grownUp: false,
    need: [b('দুটি বরফের টুকরা', 'Two ice cubes'), b('দুটি বাটি', 'Two bowls')],
    steps: [
      b('দুটি বাটিতে একটি করে বরফের টুকরা রাখো।', 'Put an ice cube in each of two bowls.'),
      b('একটি বাটি রোদে বা উষ্ণ জায়গায়, অন্যটি ঠান্ডা ছায়ায় রাখো।', 'Put one bowl in the sun or a warm place and the other in cool shade.'),
      b('১৫ মিনিট পরপর দেখো কোনটি আগে গলে।', 'Check every 15 minutes which one melts first.'),
    ],
    ask: b('কোন বরফ আগে গলে পানি হলো?', 'Which ice cube melted first?'),
    choices: [b('উষ্ণ জায়গার বরফ', 'The one in the warm place'), b('ছায়ার বরফ', 'The one in the shade'), b('দুটো একসাথে', 'Both at the same time')],
  },
}

export const solids: Experiment = {
  id: 'c3-sci-solids',
  classNo: 3,
  source: { bookId: 'c3-science', page: 50 },
  title: b('বিভিন্ন কঠিন পদার্থ স্পর্শ করি', 'Feel different solids'),
  question: b('সব কঠিন পদার্থ কি দেখতে আর ছুঁতে একই রকম?', 'Do all solids look and feel the same?'),
  materials: [b('একটি কাঠের টুকরা', 'A piece of wood'), b('এক টুকরা কাপড়', 'A piece of cloth'), b('একটি পাথর', 'A stone'), b('একটি প্লাস্টিকের জিনিস', 'Something made of plastic')],
  safety: { grownUp: false, notes: [b('ধারালো কিনারা আছে এমন জিনিস নেবে না।', 'Do not use things with sharp edges.')] },
  scene: 'solids',
  steps: [
    { say: b('কাঠ, কাপড়, পাথর আর প্লাস্টিক টেবিলে রাখি।', 'Put wood, cloth, a stone and plastic on the table.'), scene: { item: 0 } },
    { say: b('কাঠ ছুঁয়ে দেখি: শক্ত আর একটু খসখসে।', 'Touch the wood: hard and a little rough.'), scene: { item: 1 } },
    { say: b('কাপড় নরম, সহজে ভাঁজ হয়।', 'The cloth is soft and folds easily.'), scene: { item: 2 } },
    { say: b('পাথর খুব শক্ত আর ভারী।', 'The stone is very hard and heavy.'), scene: { item: 3 } },
    { say: b('প্লাস্টিক মসৃণ আর হালকা। সবগুলোই কঠিন পদার্থ, কিন্তু গুণ আলাদা।', 'The plastic is smooth and light. All are solids, but their properties differ.'), scene: { item: 4, all: true } },
  ],
  predict: q(b('এদের মধ্যে কোনটি সবচেয়ে নরম?', 'Which of these is softest?'), [b('কাপড়', 'The cloth'), b('পাথর', 'The stone'), b('কাঠ', 'The wood')]),
  result: b(
    'কঠিন পদার্থের নিজস্ব আকার আছে, কিন্তু সবার গুণ এক নয়। কোনোটি শক্ত, কোনোটি নরম; কোনোটি খসখসে, কোনোটি মসৃণ; কোনোটি ভারী, কোনোটি হালকা। গুণ দেখে আমরা কাজের জন্য ঠিক জিনিসটি বেছে নিই।',
    'Solids keep their own shape, but their properties differ: hard or soft, rough or smooth, heavy or light. We choose the right material for a job by its properties.',
  ),
  explain: [
    q(b('বালিশের কভার বানাতে কোনটি ভালো?', 'Which is best for a pillow cover?'), [b('কাপড়', 'Cloth'), b('পাথর', 'Stone'), b('কাঠ', 'Wood')]),
    q(b('কোনটি সবচেয়ে শক্ত?', 'Which is the hardest?'), [b('পাথর', 'The stone'), b('কাপড়', 'The cloth'), b('ফোম', 'Foam')]),
    q(b('এই সবগুলো জিনিসের মধ্যে মিল কী?', 'What do all these things share?'), [
      b('সবই কঠিন পদার্থ', 'They are all solids'),
      b('সবই তরল', 'They are all liquids'),
      b('সবগুলো সমান ভারী', 'They weigh the same'),
    ]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('ঘর থেকে পাঁচটি ভিন্ন কঠিন জিনিস জোগাড় করো।', 'Collect five different solid things at home.'),
      b('চোখ বন্ধ করে একে একে ছুঁয়ে দেখো: শক্ত না নরম, মসৃণ না খসখসে।', 'Close your eyes and feel each one: hard or soft, smooth or rough.'),
      b('দুটি দলে ভাগ করো: শক্ত আর নরম।', 'Sort them into two groups: hard and soft.'),
    ],
    ask: b('তোমার জিনিসগুলো কি সব একই রকম ছিল?', 'Were all your things the same?'),
    choices: [b('না, কোনোটি শক্ত কোনোটি নরম', 'No, some were hard and some soft'), b('হ্যাঁ, সব একই রকম', 'Yes, all the same'), b('সবগুলো তরল ছিল', 'They were all liquids')],
  },
}

export const forceShape: Experiment = {
  id: 'c3-sci-force-shape',
  classNo: 3,
  source: { bookId: 'c3-science', page: 70 },
  title: b('বল প্রয়োগে আকারের পরিবর্তন', 'A force changes shape'),
  question: b('চাপ, টান বা বাঁকানো দিয়ে কি জিনিসের আকার বদলানো যায়?', 'Can pushing, pulling or bending change a thing’s shape?'),
  materials: [b('এক দলা কাদামাটি বা আটা মাখা', 'A lump of clay or dough'), b('একটি রাবার ব্যান্ড', 'A rubber band'), b('একটি প্লাস্টিকের স্কেল', 'A plastic ruler'), b('এক টুকরা কাগজ', 'A piece of paper')],
  safety: {
    grownUp: false,
    notes: [b('রাবার ব্যান্ড কারও মুখের দিকে ছুঁড়বে না।', 'Never flick a rubber band at anyone’s face.'), b('স্কেল বেশি বাঁকাবে না, ভেঙে যেতে পারে।', 'Do not bend the ruler too far; it can snap.')],
  },
  scene: 'forceShape',
  steps: [
    { say: b('কাদামাটি, রাবার ব্যান্ড, স্কেল আর কাগজ সাজিয়ে রাখি।', 'Lay out the clay, the rubber band, the ruler and the paper.'), scene: { item: 0 } },
    { say: b('কাদামাটির দলায় হাত দিয়ে চাপ দিই: চ্যাপ্টা হয়ে যায়।', 'Press the clay with a hand: it goes flat.'), scene: { item: 1 } },
    { say: b('রাবার ব্যান্ড দুই আঙুলে টানি: লম্বা হয়।', 'Pull the rubber band with two fingers: it stretches.'), scene: { item: 2 } },
    { say: b('স্কেলের দুই মাথা ধরে আলতো বাঁকাই।', 'Hold both ends of the ruler and bend it gently.'), scene: { item: 3 } },
    { say: b('কাগজ ভাঁজ করি। প্রতিবার বল প্রয়োগে আকার বদলায়।', 'Fold the paper. Each time, a force changes the shape.'), scene: { item: 4, done: true } },
  ],
  predict: q(b('কাদামাটির দলায় চাপ দিলে কী হবে?', 'What happens when you press the clay?'), [b('চ্যাপ্টা হবে', 'It goes flat'), b('কিছুই হবে না', 'Nothing'), b('গলে পানি হবে', 'It melts into water')]),
  result: b(
    'ধাক্কা, টান, চাপ বা বাঁকানো হলো বল। বল প্রয়োগ করে আমরা জিনিসের আকার বদলাতে পারি। রাবার ব্যান্ড ও স্কেল ছেড়ে দিলে আগের আকারে ফেরে, কিন্তু কাদামাটি নতুন আকারেই থাকে।',
    'A push, a pull, a squeeze or a bend is a force, and a force can change a thing’s shape. A rubber band and a ruler spring back when let go, but clay keeps its new shape.',
  ),
  explain: [
    q(b('রাবার ব্যান্ড ছেড়ে দিলে কী হয়?', 'What happens when you let go of the rubber band?'), [
      b('আগের আকারে ফিরে যায়', 'It goes back to its shape'),
      b('লম্বাই থাকে', 'It stays stretched'),
      b('ভেঙে যায়', 'It breaks'),
    ]),
    q(b('আকার বদলাতে আমরা কী প্রয়োগ করি?', 'What do we use to change a shape?'), [b('বল', 'A force'), b('আলো', 'Light'), b('শব্দ', 'Sound')]),
    q(b('চাপ দেওয়ার পর কোনটি নতুন আকারেই থাকে?', 'Which keeps its new shape after pressing?'), [b('কাদামাটি', 'The clay'), b('রাবার ব্যান্ড', 'The rubber band'), b('স্কেল', 'The ruler')]),
  ],
  home: {
    grownUp: false,
    need: [b('আটা মাখা বা কাদামাটি, একটি রাবার ব্যান্ড, একটি কাগজ', 'Dough or clay, a rubber band, a sheet of paper')],
    steps: [
      b('আটা মাখা দিয়ে একটি বল বানাও, তারপর চাপ দিয়ে চ্যাপ্টা করো।', 'Roll the dough into a ball, then press it flat.'),
      b('রাবার ব্যান্ড টেনে ছেড়ে দাও।', 'Stretch the rubber band and let it go.'),
      b('কাগজ দিয়ে একটি নৌকা বা পাখা ভাঁজ করো।', 'Fold the paper into a boat or a fan.'),
    ],
    ask: b('ছেড়ে দেওয়ার পর কোনটি আগের আকারে ফিরল?', 'Which one went back to its old shape when let go?'),
    choices: [b('রাবার ব্যান্ড', 'The rubber band'), b('আটা মাখা', 'The dough'), b('ভাঁজ করা কাগজ', 'The folded paper')],
  },
}

export const forces: Experiment = {
  id: 'c3-sci-forces',
  classNo: 3,
  source: { bookId: 'c3-science', page: 74 },
  title: b('ছবিতে বলের নাম বলি', 'Name the force in each picture'),
  question: b('ধাক্কা, টান, মোচড় আর চাপ: কোন কাজে কোন বল?', 'Push, pull, twist or squeeze: which force is in each job?'),
  materials: [b('বইয়ের ছবিগুলো', 'The pictures in the book')],
  safety: { grownUp: false, notes: [b('ভারী জিনিস একা ঠেলবে না।', 'Do not push heavy things alone.')] },
  scene: 'forces',
  steps: [
    { say: b('চারটি ছবি দেখি। প্রতিটিতে কেউ বল প্রয়োগ করছে।', 'Look at four pictures. In each, someone uses a force.'), scene: { item: 0 } },
    { say: b('ঠেলাগাড়ি সামনে ঠেলছে: এটি ধাক্কা।', 'Pushing a cart forward: this is a push.'), scene: { item: 1 } },
    { say: b('দড়ি দিয়ে বাক্স নিজের দিকে টানছে: এটি টান।', 'Pulling a box with a rope: this is a pull.'), scene: { item: 2 } },
    { say: b('বোতলের ছিপি ঘুরিয়ে খুলছে: এটি মোচড়।', 'Turning a bottle cap to open it: this is a twist.'), scene: { item: 3 } },
    { say: b('স্পঞ্জ চিপে পানি বের করছে: এটি চাপ।', 'Squeezing water out of a sponge: this is a squeeze.'), scene: { item: 5 } },
  ],
  predict: q(b('দরজা খুলতে হাতল ঘোরানো কোন বল?', 'Turning a door handle is which force?'), [b('মোচড়', 'A twist'), b('চাপ', 'A squeeze'), b('কোনো বল নয়', 'Not a force')]),
  result: b(
    'বল হলো ধাক্কা বা টান। মোচড় আর চাপও বলের রূপ। প্রতিদিনের প্রায় সব কাজে আমরা বল প্রয়োগ করি: দরজা খুলতে, ব্যাগ তুলতে, টুথপেস্ট বের করতে।',
    'A force is a push or a pull; a twist and a squeeze are forces too. We use forces in nearly everything we do: opening doors, lifting bags, squeezing toothpaste.',
  ),
  explain: [
    q(b('টিউব থেকে টুথপেস্ট বের করা কোন বল?', 'Getting toothpaste out of a tube is which force?'), [b('চাপ', 'A squeeze'), b('টান', 'A pull'), b('মোচড়', 'A twist')]),
    q(b('ড্রয়ার খুলতে কোন বল লাগে?', 'Which force opens a drawer?'), [b('টান', 'A pull'), b('ধাক্কা', 'A push'), b('চাপ', 'A squeeze')]),
    q(b('বল কোনটি?', 'What is a force?'), [b('ধাক্কা বা টান', 'A push or a pull'), b('একটি রং', 'A colour'), b('একটি শব্দ', 'A sound')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('ঘরে ঘুরে পাঁচটি কাজ খুঁজে বের করো যেখানে বল লাগে।', 'Walk around the house and find five jobs that need a force.'),
      b('প্রতিটির পাশে লেখো: ধাক্কা, টান, মোচড় না চাপ।', 'Next to each, write: push, pull, twist or squeeze.'),
      b('কোন ধরনের বল সবচেয়ে বেশি পেলে গুনে দেখো।', 'Count which kind of force you found most.'),
    ],
    ask: b('পানির কল খোলা কোন বল?', 'Turning on a water tap is which force?'),
    choices: [b('মোচড়', 'A twist'), b('চাপ', 'A squeeze'), b('ধাক্কা', 'A push')],
  },
}

export const soilLayers: Experiment = {
  id: 'c3-sci-soil-layers',
  classNo: 3,
  source: { bookId: 'c3-science', page: 95 },
  title: b('মাটিতে কী কী আছে?', 'What is in soil?'),
  question: b('পানিতে ঝাঁকালে মাটির উপাদানগুলো কীভাবে আলাদা হয়?', 'How do the parts of soil separate when shaken in water?'),
  materials: [b('ঢাকনাওয়ালা একটি স্বচ্ছ প্লাস্টিকের বোতল', 'A clear plastic bottle with a lid'), b('কয়েক মুঠো মাটি', 'A few handfuls of soil'), b('পানি', 'Water')],
  safety: { grownUp: false, notes: [b('মাটি মুখে দেবে না। কাজ শেষে হাত ধোও।', 'Keep soil out of your mouth. Wash hands afterwards.')] },
  scene: 'soilLayers',
  steps: [
    { say: b('বোতলের তিন ভাগের এক ভাগ মাটি দিয়ে ভরি।', 'Fill a third of the bottle with soil.'), scene: {} },
    { say: b('বাকিটা পানি দিয়ে ভরে ঢাকনা শক্ত করে লাগাই।', 'Fill the rest with water and close the lid tight.'), scene: { water: true } },
    { say: b('জোরে ঝাঁকাই। পানি ঘোলা হয়ে যায়।', 'Shake hard. The water goes muddy.'), scene: { water: true, shake: true } },
    { say: b('বোতলটি এক ঘণ্টা স্থির রেখে দিই।', 'Leave the bottle still for an hour.'), scene: { water: true, settle: 1 } },
    {
      say: b('নিচে নুড়ি, তার ওপর বালু, তারপর কাদা; ওপরে গাছের টুকরো ভাসে।', 'Stones settle at the bottom, then sand, then clay; bits of plants float on top.'),
      scene: { water: true, settle: 1, labels: true },
    },
  ],
  predict: q(b('বোতলের একদম নিচে কী জমবে?', 'What will settle at the very bottom?'), [
    b('নুড়ি ও ভারী দানা', 'Small stones and heavy grains'),
    b('গাছের টুকরো', 'Bits of plants'),
    b('কিছুই না', 'Nothing'),
  ]),
  result: b(
    'মাটি অনেক জিনিসের মিশ্রণ: নুড়ি, বালু, কাদা, পচা গাছপালা আর পানি ও বাতাস। ভারী দানা আগে নিচে বসে, হালকা কাদা পরে বসে, আর গাছের টুকরো পানির ওপর ভাসে।',
    'Soil is a mixture of many things: small stones, sand, clay, rotted plants, water and air. Heavy grains settle first, light clay settles later, and bits of plants float on top.',
  ),
  explain: [
    q(b('বালু কাদার আগে নিচে বসল কেন?', 'Why did the sand settle before the clay?'), [
      b('বালুর দানা বড় ও ভারী', 'Sand grains are bigger and heavier'),
      b('বালু পানিতে গলে যায়', 'Sand dissolves in water'),
      b('কাদা ভারী', 'Clay is heavier'),
    ]),
    q(b('পানির ওপর কী ভাসল?', 'What floated on the water?'), [b('গাছের টুকরো', 'Bits of plants'), b('নুড়ি', 'Small stones'), b('বালু', 'Sand')]),
    q(b('মাটি কেমন জিনিস?', 'What is soil?'), [b('অনেক উপাদানের মিশ্রণ', 'A mixture of many parts'), b('শুধু একটি জিনিস', 'Just one thing'), b('এক ধরনের তরল', 'A kind of liquid')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি স্বচ্ছ বোতলে তিন ভাগের এক ভাগ মাটি দাও, বাকিটা পানি।', 'Fill a third of a clear bottle with soil and the rest with water.'),
      b('ঢাকনা শক্ত করে লাগিয়ে জোরে ঝাঁকাও।', 'Close the lid tight and shake hard.'),
      b('এক ঘণ্টা রেখে দাও, তারপর পাশ থেকে স্তরগুলো দেখো। পরে হাত ধোও।', 'Leave it for an hour, then look at the layers from the side. Wash your hands afterwards.'),
    ],
    ask: b('বোতলে কী দেখলে?', 'What did you see in the bottle?'),
    choices: [
      b('নিচে ভারী দানা, ওপরে হালকা স্তর', 'Heavy grains at the bottom, lighter layers above'),
      b('সব মিশে ঘোলা রয়ে গেল', 'It all stayed muddy and mixed'),
      b('মাটি পুরো গলে গেল', 'The soil dissolved completely'),
    ],
  },
}

export const soilKinds: Experiment = {
  id: 'c3-sci-soil-kinds',
  classNo: 3,
  source: { bookId: 'c3-science', page: 97 },
  title: b('তিন ধরনের মাটি', 'Three kinds of soil'),
  question: b('বালু, দোআঁশ আর এঁটেল মাটি দেখতে আর ছুঁতে কেমন?', 'How do sandy soil, loam and clay look and feel?'),
  materials: [b('তিন জায়গার তিন রকম মাটি', 'Three soils from three places'), b('সাদা কাগজ', 'White paper'), b('একটি আতশ কাচ (থাকলে)', 'A magnifying glass, if you have one')],
  safety: { grownUp: false, notes: [b('মাটি মুখে বা চোখে দেবে না। কাজ শেষে হাত ধোও।', 'Keep soil away from your mouth and eyes. Wash hands afterwards.')] },
  scene: 'soilKinds',
  steps: [
    { say: b('তিন রকম মাটি তিনটি সাদা কাগজে আলাদা করে রাখি।', 'Put the three soils on three sheets of white paper.'), scene: { item: 0 } },
    { say: b('বালু মাটি হালকা রঙের, দানা বড়, আঙুলে খসখসে লাগে।', 'Sandy soil is pale, with big grains that feel gritty.'), scene: { item: 1 } },
    { say: b('দোআঁশ মাটি গাঢ় রঙের, নরম; দানা মাঝারি।', 'Loam is dark and soft, with middle-sized grains.'), scene: { item: 2 } },
    { say: b('এঁটেল মাটির দানা খুব ছোটো; ভেজালে আঠালো হয়।', 'Clay has tiny grains and goes sticky when wet.'), scene: { item: 3 } },
    { say: b('রং, স্পর্শ আর দানার আকারে তিনটি মাটি আলাদা।', 'The three soils differ in colour, feel and grain size.'), scene: { item: 4 } },
  ],
  predict: q(b('কোন মাটির দানা সবচেয়ে বড়?', 'Which soil has the biggest grains?'), [b('বালু মাটি', 'Sandy soil'), b('এঁটেল মাটি', 'Clay soil'), b('সবগুলোর সমান', 'All the same')]),
  result: b(
    'মাটির ধরন দানার আকারের ওপর নির্ভর করে। বালু মাটির দানা বড়, এঁটেল মাটির দানা খুব ছোটো, আর দোআঁশ মাটিতে বালু, কাদা ও পচা গাছপালা মিশে থাকে। তাই দোআঁশ মাটি চাষের জন্য সবচেয়ে ভালো।',
    'The kind of soil depends on its grains. Sandy soil has big grains, clay has tiny grains, and loam is a mix of sand, clay and rotted plants, which makes it best for growing crops.',
  ),
  explain: [
    q(b('ভেজালে কোন মাটি আঠালো হয়?', 'Which soil goes sticky when wet?'), [b('এঁটেল মাটি', 'Clay soil'), b('বালু মাটি', 'Sandy soil'), b('কোনোটিই না', 'None of them')]),
    q(b('চাষের জন্য কোন মাটি সবচেয়ে ভালো?', 'Which soil is best for growing crops?'), [b('দোআঁশ মাটি', 'Loam'), b('বালু মাটি', 'Sandy soil'), b('পাথুরে মাটি', 'Stony soil')]),
    q(b('মাটিগুলো কোন দিক থেকে আলাদা?', 'How do the soils differ?'), [
      b('রং, স্পর্শ ও দানার আকারে', 'In colour, feel and grain size'),
      b('শুধু নামে', 'Only in name'),
      b('কোনো পার্থক্য নেই', 'They do not differ'),
    ]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('উঠান, ফুলের টব আর রাস্তার ধার থেকে এক চামচ করে মাটি নাও।', 'Take a spoon of soil from the yard, a flower pot and the roadside.'),
      b('তিনটি সাদা কাগজে রেখে রং আর দানা দেখো।', 'Put each on white paper and look at the colour and grains.'),
      b('আঙুলে একটু পানি দিয়ে ঘষে দেখো কোনটি আঠালো। পরে হাত ধোও।', 'Rub each with a drop of water to see which is sticky. Wash your hands afterwards.'),
    ],
    ask: b('তোমার তিনটি মাটি কি একই রকম ছিল?', 'Were your three soils the same?'),
    choices: [b('না, রং আর দানা আলাদা', 'No, the colour and grains differed'), b('হ্যাঁ, একদম একই', 'Yes, exactly the same'), b('সবগুলোই তরল ছিল', 'They were all liquid')],
  },
}
