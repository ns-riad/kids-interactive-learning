import { b, q } from '../make'
import type { Experiment } from '../types'

/** Class 5 experiments and observations added in phase 6 (science-inventory.md), in book order. */

export const chalk: Experiment = {
  id: 'c5-sci-chalk',
  classNo: 5,
  source: { bookId: 'c5-science', page: 40 },
  title: b('চক ভেঙে ছোটো করা', 'Breaking chalk smaller and smaller'),
  question: b('একটি চককে কত ছোটো করে ভাঙা যায়?', 'How small can a piece of chalk be broken?'),
  materials: [b('একটি চক', 'A stick of chalk'), b('একটি পুরোনো চামচ', 'An old spoon'), b('একটি কাগজ বা প্লেট', 'A sheet of paper or a plate')],
  safety: { grownUp: false, notes: [b('চকের গুঁড়ো শ্বাসে নিও না, মুখ দূরে রাখো।', 'Do not breathe in the chalk dust; keep your face away.'), b('কাজ শেষে হাত ধোও।', 'Wash hands afterwards.')] },
  scene: 'chalk',
  steps: [
    { say: b('একটি আস্ত চক প্লেটে রাখি।', 'Put a whole stick of chalk on a plate.'), scene: { level: 0 } },
    { say: b('চকটি দুই টুকরা করি। প্রতিটি টুকরাও চক।', 'Break it in two. Each piece is still chalk.'), scene: { level: 1 } },
    { say: b('টুকরাগুলো আরও ছোটো করি।', 'Break the pieces smaller.'), scene: { level: 2 } },
    { say: b('চামচ দিয়ে চেপে গুঁড়ো করি।', 'Press them with a spoon into crumbs.'), scene: { level: 3 } },
    {
      say: b('শেষে ধুলোর মতো গুঁড়ো হয়। প্রতিটি কণাও চক, আরও ছোটো কণা চোখে দেখা যায় না।', 'At last it is dust. Each grain is still chalk, and even smaller particles are too small to see.'),
      scene: { level: 4 },
    },
  ],
  predict: q(b('চক গুঁড়ো করলে গুঁড়োগুলো কী হবে?', 'When chalk is crushed, what are the crumbs?'), [b('তখনও চক', 'Still chalk'), b('বালু', 'Sand'), b('পানি', 'Water')]),
  result: b(
    'সব পদার্থ খুব ছোটো ছোটো কণা দিয়ে তৈরি। চক ভাঙতে ভাঙতে ধুলো হয়, তবু প্রতিটি কণা চকই থাকে। এর চেয়েও ছোটো কণা আছে, যা চোখে দেখা যায় না।',
    'All matter is made of very tiny particles. Chalk broken again and again turns to dust, but every grain is still chalk. There are particles even smaller, too small to see.',
  ),
  explain: [
    q(b('চকের গুঁড়ো কী দিয়ে তৈরি?', 'What is chalk dust made of?'), [b('চকের ছোটো কণা', 'Tiny particles of chalk'), b('বাতাস', 'Air'), b('কাগজ', 'Paper')]),
    q(b('পদার্থের সবচেয়ে ছোটো কণা কি চোখে দেখা যায়?', 'Can we see the smallest particles of matter?'), [
      b('না, এগুলো খুব ছোটো', 'No, they are far too small'),
      b('হ্যাঁ, সহজেই', 'Yes, easily'),
      b('শুধু রাতে', 'Only at night'),
    ]),
    q(b('ভাঙার পর চকের রং কেমন থাকে?', 'What colour is the chalk after breaking?'), [b('একই রং', 'The same colour'), b('কালো হয়ে যায়', 'It turns black'), b('রং হারায়', 'It loses its colour')]),
  ],
  home: {
    grownUp: true,
    need: [b('একটি পুরোনো চক বা এক টুকরা মাটির ঢেলা', 'An old piece of chalk or a lump of dry clay'), b('একটি পুরোনো চামচ', 'An old spoon'), b('একটি প্লেট', 'A plate')],
    steps: [
      b('বড়দের সাথে চকটি প্লেটে রাখো।', 'With a grown-up, put the chalk on a plate.'),
      b('আঙুল দিয়ে ভেঙে ছোটো টুকরা করো।', 'Break it into small pieces with your fingers.'),
      b('চামচের পিঠ দিয়ে চেপে গুঁড়ো করো। মুখ দূরে রাখো।', 'Press the pieces into powder with the back of the spoon. Keep your face away.'),
      b('গুঁড়োটি আঙুলে ঘষে দেখো।', 'Rub a little powder between your fingers.'),
    ],
    ask: b('গুঁড়োটি কেমন ছিল?', 'What was the powder like?'),
    choices: [b('একই রঙের খুব ছোটো কণা', 'Very small grains of the same colour'), b('নতুন রঙের জিনিস', 'Something of a new colour'), b('তরল হয়ে গেছে', 'It turned into a liquid')],
  },
}

export const mixture: Experiment = {
  id: 'c5-sci-mixture',
  classNo: 5,
  source: { bookId: 'c5-science', page: 43 },
  title: b('মিশ্রণ ও তার উপাদান', 'A mixture and its parts'),
  question: b('মিশ্রণে মেশানো জিনিসগুলো কি নিজের গুণ হারায়?', 'Do things in a mixture lose their own properties?'),
  materials: [b('কিছু চাল', 'Some rice'), b('কিছু মসুর ডাল', 'Some red lentils'), b('কয়েকটি ছোটো কাঁকর', 'A few small pebbles'), b('একটি প্লেট', 'A plate')],
  safety: { grownUp: false, notes: [b('কাঁকর মুখে দেবে না।', 'Never put the pebbles in your mouth.'), b('কাজ শেষে চাল-ডাল আলাদা করে রেখে দাও।', 'Sort the rice and lentils back when you finish.')] },
  scene: 'mixture',
  steps: [
    { say: b('চাল, ডাল আর কাঁকর একটি প্লেটে মেশাই। এটি একটি মিশ্রণ।', 'Mix rice, lentils and pebbles on a plate. This is a mixture.'), scene: { sep: false } },
    { say: b('ভালো করে দেখি: চাল এখনও সাদা আর লম্বা, ডাল এখনও কমলা আর গোল।', 'Look closely: the rice is still white and long, the lentils still orange and round.'), scene: { sep: false } },
    { say: b('আঙুল দিয়ে একটি একটি করে আলাদা করি।', 'Pick them apart one by one with your fingers.'), scene: { sep: true } },
    { say: b('তিনটি স্তূপ হলো। প্রতিটি উপাদান নিজের রং, আকার আর গুণ রেখেছে।', 'Now there are three piles. Each part kept its own colour, shape and properties.'), scene: { sep: true } },
  ],
  predict: q(b('মেশানোর পর চাল আর ডাল কি আলাদা করা যাবে?', 'After mixing, can the rice and lentils be separated?'), [
    b('হ্যাঁ, কারণ দুটোই আগের মতো আছে', 'Yes, because both are just as before'),
    b('না, এরা নতুন জিনিস হয়ে গেছে', 'No, they became something new'),
    b('শুধু রান্না করলে', 'Only by cooking them'),
  ]),
  result: b(
    'দুই বা তার বেশি জিনিস একসাথে মেশালে মিশ্রণ হয়। মিশ্রণে প্রতিটি উপাদান নিজের গুণ রাখে, তাই রং, আকার বা আকারের পার্থক্য দেখে আবার আলাদা করা যায়।',
    'Two or more things mixed together make a mixture. In a mixture each part keeps its own properties, so it can be separated again by its colour, shape or size.',
  ),
  explain: [
    q(b('মিশ্রণ কাকে বলে?', 'What is a mixture?'), [
      b('কয়েকটি জিনিস একসাথে, প্রতিটি নিজের গুণ রেখে', 'Several things together, each keeping its properties'),
      b('একটি মাত্র জিনিস', 'Just one thing'),
      b('একটি নতুন জিনিস', 'A brand new substance'),
    ]),
    q(b('চাল আর ডাল কীভাবে আলাদা করলাম?', 'How did we separate the rice and lentils?'), [
      b('রং আর আকার দেখে বেছে', 'By picking them out by colour and shape'),
      b('গলিয়ে', 'By melting them'),
      b('চুম্বক দিয়ে', 'With a magnet'),
    ]),
    q(b('নিচের কোনটি মিশ্রণ?', 'Which of these is a mixture?'), [b('সালাদ', 'A salad'), b('এক টুকরা লোহা', 'A piece of iron'), b('খাঁটি পানি', 'Pure water')]),
  ],
  home: {
    grownUp: false,
    need: [b('এক মুঠো চাল আর এক মুঠো ডাল', 'A handful of rice and a handful of lentils'), b('দুটি বাটি', 'Two bowls')],
    steps: [
      b('চাল আর ডাল একটি প্লেটে মেশাও।', 'Mix the rice and lentils on a plate.'),
      b('এক মিনিট তাকিয়ে দেখো, চাল আর ডাল কি বদলেছে?', 'Look for a minute: have the rice or lentils changed?'),
      b('দুটি বাটিতে আলাদা করে তুলে রাখো।', 'Sort them back into the two bowls.'),
    ],
    ask: b('আলাদা করার পর চাল আর ডাল কেমন ছিল?', 'After sorting, what were the rice and lentils like?'),
    choices: [b('ঠিক আগের মতো', 'Exactly as before'), b('রং বদলে গেছে', 'Their colour had changed'), b('একসাথে লেগে গেছে', 'They had stuck together')],
  },
}

export const convection: Experiment = {
  id: 'c5-sci-convection',
  classNo: 5,
  source: { bookId: 'c5-science', page: 53 },
  title: b('পরিচলন: গরম পানির স্রোত', 'Convection: currents in warm water'),
  question: b('নিচ থেকে গরম করলে পানির ভেতরে তাপ কীভাবে ছড়ায়?', 'When water is heated from below, how does the heat spread through it?'),
  materials: [b('একটি কাচের বিকার ও পানি', 'A glass beaker of water'), b('কয়েকটি রঙিন দানা (যেমন পটাশ)', 'A few coloured crystals'), b('স্পিরিট ল্যাম্প ও স্ট্যান্ড', 'A spirit lamp and stand')],
  safety: {
    grownUp: true,
    notes: [
      b('আগুন শুধু শিক্ষক বা বড়রা জ্বালাবেন। এটি বাড়িতে করবে না।', 'Only a teacher or grown-up lights the flame. Do not do this one at home.'),
      b('গরম পানি ও বিকার ছোঁবে না।', 'Do not touch the hot water or beaker.'),
    ],
  },
  scene: 'convection',
  steps: [
    { say: b('বিকারে পানি নিই, এক কোনায় একটি রঙিন দানা ফেলি।', 'Fill the beaker and drop a coloured crystal near one edge.'), scene: { t: 0 } },
    { say: b('শিক্ষক দানার ঠিক নিচে আগুন জ্বালান।', 'The teacher lights the flame just below the crystal.'), scene: { t: 0, heat: true } },
    { say: b('রং ওপরের দিকে উঠছে: গরম পানি হালকা হয়ে ওপরে ওঠে।', 'The colour rises: warm water becomes lighter and goes up.'), scene: { t: 0.4, heat: true } },
    { say: b('ওপরে গিয়ে পাশে সরে, ঠান্ডা হয়ে আবার নিচে নামে।', 'At the top it moves sideways, cools and sinks again.'), scene: { t: 0.8, heat: true } },
    { say: b('এভাবে পানি ঘুরে ঘুরে পুরোটা গরম হয়। একে পরিচলন বলে।', 'The water keeps circling until all of it is warm. This is convection.'), scene: { t: 1.2, heat: true, arrows: true } },
  ],
  predict: q(b('গরম হওয়া রঙিন পানি কোন দিকে যাবে?', 'Which way will the warmed coloured water go?'), [
    b('ওপরের দিকে', 'Upwards'),
    b('নিচেই থেকে যাবে', 'It will stay at the bottom'),
    b('বিকারের বাইরে', 'Out of the beaker'),
  ]),
  result: b(
    'পানি বা বাতাস গরম হলে হালকা হয়ে ওপরে ওঠে, আর ওপরের ঠান্ডা অংশ নিচে নামে। এই ঘূর্ণনের মাধ্যমে তাপ ছড়ায়। তরল আর গ্যাসে এভাবে তাপ সঞ্চালনকে পরিচলন বলে।',
    'When water or air is warmed it becomes lighter and rises, and the cooler part above sinks. Heat spreads through this circling. Moving heat this way in liquids and gases is called convection.',
  ),
  explain: [
    q(b('গরম পানি ওপরে ওঠে কেন?', 'Why does warm water rise?'), [
      b('গরম পানি হালকা', 'Warm water is lighter'),
      b('গরম পানি ভারী', 'Warm water is heavier'),
      b('রং ওপরে টানে', 'The colour pulls it up'),
    ]),
    q(b('পরিচলন কোথায় ঘটে?', 'Where does convection happen?'), [b('তরল আর গ্যাসে', 'In liquids and gases'), b('শুধু লোহায়', 'Only in iron'), b('শুধু কাঠে', 'Only in wood')]),
    q(b('ঘরের হিটার নিচে রাখা হয় কেন?', 'Why is a room heater placed low down?'), [
      b('গরম বাতাস ওপরে উঠে পুরো ঘর গরম করে', 'Warm air rises and warms the whole room'),
      b('যেন কেউ না দেখে', 'So nobody sees it'),
      b('ঠান্ডা বাতাস ওপরে ওঠে বলে', 'Because cold air rises'),
    ]),
  ],
}

export const radiation: Experiment = {
  id: 'c5-sci-radiation',
  classNo: 5,
  source: { bookId: 'c5-science', page: 54 },
  title: b('বিকিরণ: মাঝে কিছু ছাড়াই তাপ', 'Radiation: heat with nothing in between'),
  question: b('সূর্যের তাপ এত দূর থেকে আমাদের কাছে কীভাবে আসে?', 'How does the Sun’s heat reach us from so far away?'),
  materials: [b('একটি বাটিতে পানি', 'A bowl of water'), b('একটি থার্মোমিটার', 'A thermometer'), b('একটি বাতি বা রোদ', 'A lamp or sunshine')],
  safety: { grownUp: false, notes: [b('জ্বলন্ত বাতির কাচ ছোঁবে না।', 'Do not touch the glass of a lit lamp.'), b('সূর্যের দিকে সরাসরি তাকাবে না।', 'Never look straight at the Sun.')] },
  scene: 'radiation',
  steps: [
    { say: b('বাটির পানির তাপমাত্রা মাপি।', 'Measure the temperature of the water in the bowl.'), scene: { t: 0 } },
    { say: b('ওপরে একটি বাতি জ্বালাই। বাতি আর পানির মাঝে শুধু ফাঁকা জায়গা।', 'Switch on a lamp above it. Between the lamp and the water there is only empty space.'), scene: { t: 0, lit: true } },
    { say: b('কিছুক্ষণ পর থার্মোমিটার আবার দেখি।', 'After a while, look at the thermometer again.'), scene: { t: 0.5, lit: true } },
    { say: b('পানি গরম হয়েছে। মাঝে কিছু না ছুঁয়েই তাপ এসেছে: এটি বিকিরণ।', 'The water is warmer. The heat arrived without touching anything in between: this is radiation.'), scene: { t: 1, lit: true } },
  ],
  predict: q(b('বাতির নিচে পানির তাপমাত্রার কী হবে?', 'What will happen to the water under the lamp?'), [
    b('বাড়বে', 'It will rise'),
    b('কমবে', 'It will fall'),
    b('একই থাকবে', 'It will stay the same'),
  ]),
  result: b(
    'তাপ কোনো মাধ্যম ছাড়াও এক জায়গা থেকে আরেক জায়গায় যেতে পারে। একে বিকিরণ বলে। সূর্য আর পৃথিবীর মাঝে বাতাস নেই, তবু সূর্যের তাপ বিকিরণের মাধ্যমে আমাদের কাছে পৌঁছায়।',
    'Heat can travel from one place to another without anything carrying it. This is radiation. There is no air between the Sun and the Earth, yet the Sun’s heat reaches us by radiation.',
  ),
  explain: [
    q(b('সূর্যের তাপ পৃথিবীতে আসে কীভাবে?', 'How does the Sun’s heat reach the Earth?'), [b('বিকিরণে', 'By radiation'), b('পরিচলনে', 'By convection'), b('পানির মাধ্যমে', 'Through water')]),
    q(b('বিকিরণে তাপ যেতে কি বাতাস বা পানি লাগে?', 'Does radiation need air or water to carry the heat?'), [
      b('না, কিছুই লাগে না', 'No, nothing is needed'),
      b('হ্যাঁ, পানি লাগে', 'Yes, it needs water'),
      b('হ্যাঁ, লোহা লাগে', 'Yes, it needs iron'),
    ]),
    q(b('আগুনের পাশে দাঁড়ালে মুখ গরম লাগে কেন?', 'Why does your face feel warm beside a fire?'), [
      b('বিকিরণে তাপ আসে', 'Heat reaches it by radiation'),
      b('মুখ আগুন ছুঁয়েছে', 'Your face touched the fire'),
      b('বাতাস ঠান্ডা', 'The air is cold'),
    ]),
  ],
  home: {
    grownUp: false,
    need: [b('একই রকম দুটি বাটি', 'Two bowls of the same kind'), b('কলের পানি', 'Tap water')],
    steps: [
      b('দুটি বাটিতে একই পরিমাণ কলের পানি নাও।', 'Put the same amount of tap water in two bowls.'),
      b('একটি রোদে আর একটি ছায়ায় রাখো।', 'Put one in the sun and one in the shade.'),
      b('এক ঘণ্টা পর দুটির পানিতে আঙুল ডুবিয়ে দেখো।', 'After an hour, dip a finger in each.'),
    ],
    ask: b('কোন বাটির পানি বেশি গরম ছিল?', 'Which bowl’s water was warmer?'),
    choices: [b('রোদের বাটি', 'The bowl in the sun'), b('ছায়ার বাটি', 'The bowl in the shade'), b('দুটি একই', 'Both the same')],
  },
}

export const pushVan: Experiment = {
  id: 'c5-sci-push-van',
  classNo: 5,
  source: { bookId: 'c5-science', page: 61 },
  title: b('বল প্রয়োগে চলা', 'A push that makes things move'),
  question: b('একজন যে ভ্যান নড়াতে পারে না, তিনজন কি পারে?', 'Can three people move a van that one person cannot?'),
  materials: [b('একটি ভারী বাক্স বা টেবিল', 'A heavy box or table'), b('দুই-তিনজন বন্ধু', 'Two or three friends')],
  safety: { grownUp: false, notes: [b('পায়ের ওপর ভারী জিনিস যেন না পড়ে।', 'Keep heavy things away from your feet.'), b('ধীরে ঠেলো, দৌড়াবে না।', 'Push slowly; do not run.')] },
  scene: 'pushVan',
  steps: [
    { say: b('একজন একটি ভারী ভ্যান ঠেলছে।', 'One person pushes a heavy van.'), scene: { people: 1 } },
    { say: b('ভ্যান নড়ে না: একজনের বল যথেষ্ট নয়।', 'It does not move: one person’s force is not enough.'), scene: { people: 1 } },
    { say: b('আরও দুজন এসে একসাথে ঠেলে।', 'Two more come and push together.'), scene: { people: 3 } },
    { say: b('তিনজনের বল যোগ হয়ে বড় বল হয়, ভ্যান চলতে শুরু করে।', 'Their forces add up to a bigger force and the van starts to move.'), scene: { people: 3, moved: true } },
  ],
  predict: q(b('তিনজন একসাথে ঠেললে কী হবে?', 'What will happen when three people push together?'), [
    b('ভ্যান চলবে', 'The van will move'),
    b('কিছুই না', 'Nothing'),
    b('ভ্যান পিছনে যাবে', 'The van will go backwards'),
  ]),
  result: b(
    'বল হলো ঠেলা বা টান। কোনো স্থির বস্তুকে চলাতে যথেষ্ট বল লাগে। কয়েকজন একই দিকে ঠেললে তাদের বল যোগ হয়ে বড় বল হয়, তাই ভারী জিনিসও নড়ে।',
    'A force is a push or a pull. Moving something that is still needs a big enough force. When several people push the same way their forces add up, so even a heavy thing moves.',
  ),
  explain: [
    q(b('একজন ভ্যান নড়াতে পারেনি কেন?', 'Why could one person not move the van?'), [
      b('তার বল যথেষ্ট ছিল না', 'Their force was not big enough'),
      b('ভ্যান খালি ছিল', 'The van was empty'),
      b('সে টেনেছে', 'They pulled instead'),
    ]),
    q(b('বল কী?', 'What is a force?'), [b('ঠেলা বা টান', 'A push or a pull'), b('এক ধরনের আলো', 'A kind of light'), b('এক ধরনের শব্দ', 'A kind of sound')]),
    q(b('একই দিকে কয়েকটি বল দিলে কী হয়?', 'What happens when several forces push the same way?'), [
      b('যোগ হয়ে বড় বল হয়', 'They add up to a bigger force'),
      b('একে অপরকে কাটে', 'They cancel each other'),
      b('কিছুই হয় না', 'Nothing happens'),
    ]),
  ],
  home: {
    grownUp: false,
    need: [b('বইয়ে ভরা একটি বাক্স বা ব্যাগ', 'A box or bag full of books'), b('পরিবারের একজন', 'Someone in your family')],
    steps: [
      b('মেঝেতে বইয়ের বাক্সটি এক আঙুলে ঠেলো।', 'Push the box of books along the floor with one finger.'),
      b('এবার পুরো হাতে ঠেলো।', 'Now push with your whole hand.'),
      b('শেষে আরেকজনের সাথে একসাথে ঠেলো।', 'Last, push it together with someone else.'),
    ],
    ask: b('কখন বাক্সটি সবচেয়ে সহজে চলেছে?', 'When did the box move most easily?'),
    choices: [b('দুজন একসাথে ঠেলায়', 'When two of us pushed together'), b('এক আঙুলে ঠেলায়', 'With one finger'), b('সব সময় একই রকম', 'It was the same every time')],
  },
}

export const friction: Experiment = {
  id: 'c5-sci-friction',
  classNo: 5,
  source: { bookId: 'c5-science', page: 63 },
  sim: 'rolling',
  title: b('ঘর্ষণ: মসৃণ মেঝে আর ঘাস', 'Friction: a smooth floor and grass'),
  question: b('একই ধাক্কায় বল কোথায় বেশি দূর গড়াবে?', 'With the same push, where will a ball roll further?'),
  materials: [b('একটি বল', 'A ball'), b('একটি মসৃণ মেঝে', 'A smooth floor'), b('একটি ঘাসের মাঠ', 'A patch of grass')],
  safety: { grownUp: false, notes: [b('রাস্তার দিকে বল গড়াবে না।', 'Never roll the ball towards a road.'), b('বলের পেছনে দৌড়ানোর সময় চারপাশ দেখো।', 'Look around before running after the ball.')] },
  scene: 'rollBall',
  steps: [
    { say: b('একটি বল মসৃণ মেঝেতে, আরেকটি ঘাসে রাখি।', 'Put one ball on a smooth floor and one on grass.'), scene: { rolled: false } },
    { say: b('দুটিকে একই জোরে ধাক্কা দিই।', 'Give both the same push.'), scene: { rolled: true } },
    { say: b('মেঝের বল অনেক দূর যায়, ঘাসের বল তাড়াতাড়ি থামে।', 'The ball on the floor goes far; the one on grass soon stops.'), scene: { rolled: true, labels: true } },
    { say: b('ঘাস বলের গতিকে বেশি বাধা দেয়। এই বাধাই ঘর্ষণ।', 'The grass holds the ball back more. That holding back is friction.'), scene: { rolled: true, labels: true } },
  ],
  predict: q(b('একই ধাক্কায় কোন বল বেশি দূর যাবে?', 'With the same push, which ball will go further?'), [
    b('মসৃণ মেঝের বল', 'The ball on the smooth floor'),
    b('ঘাসের বল', 'The ball on the grass'),
    b('দুটি সমান দূর', 'Both the same distance'),
  ]),
  result: b(
    'দুটি তলের মধ্যে ঘষা লাগলে যে বাধা তৈরি হয় তাকে ঘর্ষণ বলে। খসখসে তলে ঘর্ষণ বেশি, তাই বল তাড়াতাড়ি থামে। মসৃণ তলে ঘর্ষণ কম, তাই বল অনেক দূর যায়।',
    'The holding back when two surfaces rub is called friction. A rough surface has more friction, so the ball stops sooner. A smooth surface has less, so the ball goes a long way.',
  ),
  explain: [
    q(b('ঘাসে বল তাড়াতাড়ি থামে কেন?', 'Why does the ball stop sooner on grass?'), [
      b('ঘাসে ঘর্ষণ বেশি', 'Grass has more friction'),
      b('ঘাসে ঘর্ষণ কম', 'Grass has less friction'),
      b('বলটি ভারী হয়ে যায়', 'The ball becomes heavier'),
    ]),
    q(b('ঘর্ষণ না থাকলে আমরা হাঁটতে পারতাম কি?', 'Could we walk if there were no friction?'), [
      b('না, পিছলে পড়তাম', 'No, we would slip'),
      b('হ্যাঁ, আরও সহজে', 'Yes, more easily'),
      b('শুধু রাতে', 'Only at night'),
    ]),
    q(b('কোন তলে ঘর্ষণ সবচেয়ে কম?', 'Which surface has the least friction?'), [b('বরফ', 'Ice'), b('বালু', 'Sand'), b('কার্পেট', 'Carpet')]),
  ],
  home: {
    grownUp: false,
    need: [b('একটি ছোটো বল বা মার্বেল', 'A small ball or marble'), b('একটি মসৃণ মেঝে আর একটি কার্পেট বা মাদুর', 'A smooth floor and a rug or mat')],
    steps: [
      b('মেঝেতে বলটিকে আলতো ধাক্কা দাও, কোথায় থামে দেখো।', 'Give the ball a gentle push on the floor and see where it stops.'),
      b('একই জোরে কার্পেট বা মাদুরে ধাক্কা দাও।', 'Give it the same push on the rug or mat.'),
      b('দুইবারের দূরত্ব পা মেপে তুলনা করো।', 'Compare the two distances in footsteps.'),
    ],
    ask: b('বলটি কোথায় বেশি দূর গেছে?', 'Where did the ball go further?'),
    choices: [b('মসৃণ মেঝেতে', 'On the smooth floor'), b('কার্পেট বা মাদুরে', 'On the rug or mat'), b('দুই জায়গায় সমান', 'The same on both')],
  },
}

export const falling: Experiment = {
  id: 'c5-sci-falling',
  classNo: 5,
  source: { bookId: 'c5-science', page: 65 },
  title: b('সব কিছু নিচে পড়ে কেন?', 'Why do things fall down?'),
  question: b('হাত থেকে ছেড়ে দিলে জিনিস কোন দিকে যায়?', 'When we let go of things, which way do they go?'),
  materials: [b('একটি বল, একটি পেনসিল', 'A ball and a pencil'), b('দুটি একই রকম কাগজ', 'Two identical sheets of paper'), b('একটি পালক (থাকলে)', 'A feather, if you have one')],
  safety: { grownUp: false, notes: [b('ভাঙা যায় এমন জিনিস ফেলবে না।', 'Do not drop anything that can break.'), b('উঁচু জায়গায় দাঁড়াবে না।', 'Do not stand on anything high.')] },
  scene: 'falling',
  steps: [
    { say: b('বল, পেনসিল, একটি খোলা কাগজ আর পালক একই উচ্চতায় ধরি।', 'Hold a ball, a pencil, a flat sheet of paper and a feather at the same height.'), scene: { t: 0 } },
    { say: b('একসাথে ছেড়ে দিই। সবই নিচে পড়ে, কিন্তু কাগজ আর পালক ধীরে।', 'Let go together. Everything falls down, but the paper and feather float down slowly.'), scene: { t: 1 } },
    { say: b('এবার একটি কাগজ দলা পাকিয়ে আবার ফেলি।', 'Now crumple a sheet of paper and drop again.'), scene: { t: 0, crumple: true } },
    { say: b('দলা কাগজ বলের মতো দ্রুত পড়ে। খোলা কাগজকে বাতাস বেশি বাধা দেয়।', 'The crumpled paper falls as fast as the ball. Air holds back a flat sheet much more.'), scene: { t: 1, crumple: true } },
  ],
  predict: q(b('দলা পাকানো কাগজ কি খোলা কাগজের চেয়ে দ্রুত পড়বে?', 'Will crumpled paper fall faster than a flat sheet?'), [
    b('হ্যাঁ, দ্রুত পড়বে', 'Yes, faster'),
    b('না, ধীরে পড়বে', 'No, slower'),
    b('দলা কাগজ ভেসে থাকবে', 'The crumpled paper will float'),
  ]),
  result: b(
    'পৃথিবী সব কিছুকে নিজের দিকে টানে। এই টানকে মাধ্যাকর্ষণ বলে, তাই সব কিছু নিচে পড়ে। হালকা ও চওড়া জিনিসকে বাতাস বাধা দেয়, তাই এরা ধীরে পড়ে।',
    'The Earth pulls everything towards itself. This pull is called gravity, which is why things fall down. Air holds back light, wide things, so they fall slowly.',
  ),
  explain: [
    q(b('জিনিস নিচে পড়ে কেন?', 'Why do things fall down?'), [
      b('পৃথিবী টানে (মাধ্যাকর্ষণ)', 'The Earth pulls them (gravity)'),
      b('বাতাস ঠেলে', 'The air pushes them'),
      b('তারা ক্লান্ত হয়', 'They get tired'),
    ]),
    q(b('খোলা কাগজ ধীরে পড়ে কেন?', 'Why does a flat sheet fall slowly?'), [
      b('বাতাস বেশি বাধা দেয়', 'The air holds it back more'),
      b('পৃথিবী একে টানে না', 'The Earth does not pull it'),
      b('এটি খুব ভারী', 'It is very heavy'),
    ]),
    q(b('মাধ্যাকর্ষণ কোন দিকে টানে?', 'Which way does gravity pull?'), [b('পৃথিবীর কেন্দ্রের দিকে, নিচে', 'Down, towards the Earth'), b('ওপরের দিকে', 'Upwards'), b('পাশের দিকে', 'Sideways')]),
  ],
  home: {
    grownUp: false,
    need: [b('দুটি একই রকম কাগজ', 'Two identical sheets of paper')],
    steps: [
      b('একটি কাগজ খোলা রাখো, অন্যটি শক্ত করে দলা পাকাও।', 'Keep one sheet flat and crumple the other into a tight ball.'),
      b('দুটিকে একই উচ্চতা থেকে একসাথে ছেড়ে দাও।', 'Drop both together from the same height.'),
      b('তিনবার করে দেখো কোনটি আগে মেঝেতে পড়ে।', 'Try three times and see which lands first.'),
    ],
    ask: b('কোনটি আগে মেঝেতে পড়েছে?', 'Which landed first?'),
    choices: [b('দলা পাকানো কাগজ', 'The crumpled paper'), b('খোলা কাগজ', 'The flat sheet'), b('দুটি একসাথে', 'Both together')],
  },
}

export const landChange: Experiment = {
  id: 'c5-sci-land-change',
  classNo: 5,
  source: { bookId: 'c5-science', page: 80 },
  title: b('পানি আর বাতাসে ভূমির পরিবর্তন', 'How water and wind change the land'),
  question: b('নদীর পাড় আর বালুর ঢিবি কীভাবে বদলায়?', 'How do river banks and sand dunes change?'),
  materials: [b('একটি ট্রেতে বালু বা মাটি', 'A tray of sand or soil'), b('একটি পানির মগ', 'A mug of water'), b('একটি কাগজের পাখা', 'A paper fan')],
  safety: { grownUp: false, notes: [b('বালু চোখে যেন না যায়; পাখা আস্তে নাড়ো।', 'Keep sand away from eyes; fan gently.'), b('কাজটি বাইরে বা ট্রের ওপর করো।', 'Do it outside or over a tray.')] },
  scene: 'landChange',
  steps: [
    { say: b('একটি নদী, তার পাড় আর পাশে বালুর মাঠ দেখি।', 'Look at a river, its bank and a sandy field beside it.'), scene: { step: 0 } },
    { say: b('স্রোত পাড়ে ধাক্কা দিয়ে মাটি ক্ষয় করে ভাসিয়ে নেয়।', 'The current beats on the bank, wears the soil away and carries it off.'), scene: { step: 1, worn: true } },
    { say: b('শুকনো জায়গায় বাতাস বালু উড়িয়ে নেয়।', 'On dry land the wind blows the sand along.'), scene: { step: 2, worn: true } },
    { say: b('উড়ে যাওয়া বালু অন্য জায়গায় জমে নতুন ঢিবি হয়।', 'The blown sand piles up somewhere else into new dunes.'), scene: { step: 3, worn: true } },
  ],
  predict: q(b('বছরের পর বছর স্রোত লাগলে নদীর পাড়ের কী হবে?', 'What happens to a river bank after years of current?'), [
    b('ক্ষয় হয়ে সরে যাবে', 'It wears away and moves back'),
    b('একই থাকবে', 'It stays the same'),
    b('আরও উঁচু হবে', 'It grows taller'),
  ]),
  result: b(
    'প্রবহমান পানি আর বাতাস মাটি ও বালু ক্ষয় করে এক জায়গা থেকে অন্য জায়গায় নিয়ে যায়। একে ক্ষয় বলে। যেখানে এগুলো জমে, সেখানে নতুন চর বা ঢিবি তৈরি হয়। এভাবে ভূমির আকার ধীরে ধীরে বদলায়।',
    'Moving water and wind wear soil and sand away and carry them elsewhere. This is erosion. Where they settle, new sandbanks or dunes form. In this way the shape of the land slowly changes.',
  ),
  explain: [
    q(b('নদীর পাড় ক্ষয় করে কোনটি?', 'What wears a river bank away?'), [b('প্রবহমান পানি', 'Moving water'), b('চাঁদের আলো', 'Moonlight'), b('গাছের ছায়া', 'Tree shade')]),
    q(b('বাতাসে উড়ে যাওয়া বালু কোথায় যায়?', 'Where does wind-blown sand go?'), [
      b('অন্য জায়গায় জমে ঢিবি হয়', 'It piles up elsewhere into dunes'),
      b('হারিয়ে যায়', 'It disappears'),
      b('পানি হয়ে যায়', 'It turns into water'),
    ]),
    q(b('পাড়ে গাছ লাগালে ক্ষয় কমে কেন?', 'Why does planting trees on a bank reduce erosion?'), [
      b('শিকড় মাটি ধরে রাখে', 'Roots hold the soil in place'),
      b('গাছ পানি তাড়ায়', 'Trees chase the water away'),
      b('পাতা বালু খায়', 'Leaves eat the sand'),
    ]),
  ],
  home: {
    grownUp: false,
    need: [b('একটি ট্রে বা পুরোনো ঢাকনায় শুকনো বালু বা মাটি', 'Dry sand or soil on a tray or old lid'), b('একটি কাগজের পাখা', 'A paper fan')],
    steps: [
      b('ট্রেতে বালুর একটি ছোটো স্তূপ বানাও।', 'Make a small heap of sand on the tray.'),
      b('বাইরে গিয়ে পাশ থেকে পাখা দিয়ে আস্তে বাতাস দাও। মুখ দূরে রাখো।', 'Outside, fan it gently from one side. Keep your face away.'),
      b('এক মিনিট পর স্তূপটি দেখো।', 'Look at the heap after a minute.'),
    ],
    ask: b('বালুর স্তূপের কী হলো?', 'What happened to the heap?'),
    choices: [b('বালু সরে অন্য পাশে জমেছে', 'Sand moved and piled up on the other side'), b('কিছুই বদলায়নি', 'Nothing changed'), b('স্তূপ আরও উঁচু হয়েছে একই জায়গায়', 'It grew taller in the same place')],
  },
}

export const seasons: Experiment = {
  id: 'c5-sci-seasons',
  classNo: 5,
  source: { bookId: 'c5-science', page: 94 },
  title: b('ঋতু পরিবর্তন কেন হয়?', 'Why do the seasons change?'),
  question: b('বছরের একসময় গরম আর আরেক সময় শীত পড়ে কেন?', 'Why is it hot at one time of year and cold at another?'),
  materials: [b('একটি টর্চ বা বাতি (সূর্য)', 'A torch or lamp (the Sun)'), b('একটি বল বা কমলা, মাঝে একটি কাঠি ঢোকানো (পৃথিবী)', 'A ball or orange with a stick through it (the Earth)')],
  safety: { grownUp: true, notes: [b('বাতি গরম হতে পারে, ছোঁবে না।', 'The lamp may get hot; do not touch it.'), b('অন্ধকার ঘরে সাবধানে হাঁটো।', 'Walk carefully in a dark room.')] },
  scene: 'seasons',
  steps: [
    { say: b('মাঝে একটি বাতি সূর্য। কাঠি ঢোকানো বলটি পৃথিবী, কাঠিটি একটু হেলানো।', 'A lamp in the middle is the Sun. The ball with a stick is the Earth, its stick a little tilted.'), scene: { pos: 0 } },
    { say: b('এখানে পৃথিবীর উত্তর অংশ সূর্য থেকে দূরে হেলে আছে: সেখানে শীত।', 'Here the northern half leans away from the Sun: it is winter there.'), scene: { pos: 0, labels: true } },
    { say: b('কাঠির হেলান না বদলে বলটি বাতির অন্য পাশে নিয়ে যাই।', 'Carry the ball to the other side of the lamp without changing the tilt.'), scene: { pos: 1 } },
    {
      say: b('এখন উত্তর অংশ সূর্যের দিকে হেলে আছে, সোজা আলো পায়: সেখানে গ্রীষ্ম।', 'Now the northern half leans towards the Sun and gets more direct light: it is summer there.'),
      scene: { pos: 1, labels: true },
    },
  ],
  predict: q(b('পৃথিবী সূর্যের অন্য পাশে গেলে উত্তর অংশের কী হবে?', 'When the Earth reaches the far side, what happens in the north?'), [
    b('শীতের বদলে গ্রীষ্ম আসবে', 'Summer comes instead of winter'),
    b('কিছুই বদলাবে না', 'Nothing changes'),
    b('সারাক্ষণ রাত থাকবে', 'It stays night all the time'),
  ]),
  result: b(
    'পৃথিবী হেলানো অক্ষে সূর্যের চারদিকে ঘোরে, আর এই হেলানো দিক সব সময় একই থাকে। বছরের যে সময় কোনো অংশ সূর্যের দিকে হেলে থাকে, সেখানে আলো সোজা পড়ে আর দিন বড় হয়, তাই গ্রীষ্ম। উল্টো সময়ে শীত।',
    'The Earth goes round the Sun on a tilted axis, and the tilt always points the same way. When one half leans towards the Sun its light falls more directly and days are longer, so it is summer. Half a year later it is winter.',
  ),
  explain: [
    q(b('ঋতু পরিবর্তনের কারণ কী?', 'What causes the seasons?'), [
      b('পৃথিবীর হেলানো অক্ষ আর সূর্যের চারদিকে ঘোরা', 'The Earth’s tilted axis as it goes round the Sun'),
      b('মেঘ', 'Clouds'),
      b('চাঁদের আকার', 'The shape of the Moon'),
    ]),
    q(b('সূর্যের দিকে হেলে থাকা অংশে কোন ঋতু?', 'Which season is it in the half leaning towards the Sun?'), [b('গ্রীষ্ম', 'Summer'), b('শীত', 'Winter'), b('কোনোটাই না', 'Neither')]),
    q(b('পৃথিবী সূর্যকে একবার ঘুরে আসতে কত সময় লাগে?', 'How long does the Earth take to go once round the Sun?'), [b('এক বছর', 'One year'), b('এক দিন', 'One day'), b('এক মাস', 'One month')]),
  ],
  home: {
    grownUp: true,
    need: [b('একটি টর্চ', 'A torch'), b('একটি কমলা বা বল, মাঝে একটি পেনসিল', 'An orange or ball with a pencil through it')],
    steps: [
      b('বড়দের সাহায্যে অন্ধকার ঘরে টেবিলে টর্চটি জ্বালিয়ে রাখো।', 'With a grown-up, put a lit torch on a table in a dark room.'),
      b('পেনসিলটি একটু হেলিয়ে কমলাটি টর্চের এক পাশে ধরো।', 'Hold the orange on one side of the torch with the pencil a little tilted.'),
      b('হেলান না বদলে কমলাটি টর্চের অন্য পাশে নিয়ে যাও। ওপরের অংশে আলো কেমন পড়ে দেখো।', 'Without changing the tilt, carry it to the other side. Watch how the light falls on the top half.'),
    ],
    ask: b('ওপরের অংশে আলো কি দুই পাশে একই রকম পড়েছে?', 'Did the light fall the same way on the top half on both sides?'),
    choices: [b('না, এক পাশে বেশি সোজা আলো পড়েছে', 'No, it got more direct light on one side'), b('হ্যাঁ, একদম একই', 'Yes, exactly the same'), b('কোনো পাশেই আলো পড়েনি', 'No light fell on it at all')],
  },
}
