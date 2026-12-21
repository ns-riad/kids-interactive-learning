import { b, q } from '../make'
import type { Experiment } from '../types'

/** Class 4 experiments and observations added in phase 6 (science-inventory.md), in book order. */

export const plantNeeds: Experiment = {
  id: 'c4-sci-plant-needs',
  classNo: 4,
  source: { bookId: 'c4-science', page: 2 },
  sim: 'germination',
  title: b('গাছের বৃদ্ধিতে কী লাগে?', 'What a plant needs to grow'),
  question: b('পানি বা আলো না পেলে চারা গাছের কী হয়?', 'What happens to a seedling without water or light?'),
  materials: [b('একই রকম তিনটি টবের চারা গাছ', 'Three potted seedlings of the same kind'), b('একটি বাক্স (একটি চারা ঢাকতে)', 'A box to cover one seedling'), b('পানি', 'Water')],
  safety: { grownUp: false, notes: [b('টব সাবধানে সরাও, যেন না পড়ে।', 'Move the pots carefully so they do not fall.'), b('মাটি ধরার পর হাত ধোও।', 'Wash hands after touching soil.')] },
  scene: 'plantNeeds',
  steps: [
    { say: b('একই রকম তিনটি চারা গাছ রোদে রাখি।', 'Put three seedlings of the same kind in the sun.'), scene: { day: 0 } },
    { say: b('প্রথমটিতে রোজ পানি দিই। দ্বিতীয়টিতে কোনো পানি দিই না।', 'Water the first every day. Give the second no water at all.'), scene: { day: 0 } },
    { say: b('তৃতীয়টিতে পানি দিই, কিন্তু বাক্স দিয়ে ঢেকে অন্ধকারে রাখি।', 'Water the third, but cover it with a box so it stays dark.'), scene: { day: 0, box: true } },
    { say: b('এক সপ্তাহ অপেক্ষা করি।', 'Wait for a week.'), scene: { day: 4, box: true } },
    {
      say: b(
        'বাক্স সরিয়ে তুলনা করি: পানি না পাওয়া গাছ নেতিয়ে পড়েছে, অন্ধকারের গাছ ফ্যাকাশে আর দুর্বল।',
        'Lift the box and compare: the plant with no water has wilted, the one in the dark is pale and weak.',
      ),
      scene: { day: 7, labels: true },
    },
  ],
  predict: q(b('কোন চারা সবচেয়ে সতেজ থাকবে?', 'Which seedling will stay healthiest?'), [
    b('যে পানি আর আলো দুটোই পেয়েছে', 'The one with water and light'),
    b('যে পানি পায়নি', 'The one with no water'),
    b('যে অন্ধকারে ছিল', 'The one kept in the dark'),
  ]),
  result: b(
    'গাছের বৃদ্ধির জন্য পানি আর সূর্যের আলো দুটোই লাগে। পানি না পেলে গাছ নেতিয়ে শুকিয়ে যায়। আলো না পেলে গাছ খাবার তৈরি করতে পারে না, তাই ফ্যাকাশে আর দুর্বল হয়।',
    'A plant needs both water and sunlight to grow. Without water it wilts and dries up. Without light it cannot make its food, so it grows pale and weak.',
  ),
  explain: [
    q(b('অন্ধকারের গাছ ফ্যাকাশে হলো কেন?', 'Why did the plant in the dark go pale?'), [
      b('আলো ছাড়া খাবার তৈরি করতে পারেনি', 'Without light it could not make food'),
      b('বেশি পানি পেয়েছে', 'It got too much water'),
      b('বাক্সটি ভারী ছিল', 'The box was heavy'),
    ]),
    q(b('পানি না পেলে গাছের কী হয়?', 'What happens to a plant without water?'), [b('নেতিয়ে পড়ে', 'It wilts'), b('দ্রুত বড় হয়', 'It grows fast'), b('ফুলে ভরে যায়', 'It fills with flowers')]),
    q(b('তিনটি গাছে কোনটি একই রাখা দরকার ছিল?', 'What had to stay the same for all three?'), [
      b('গাছের ধরন আর টবের মাটি', 'The kind of plant and the soil'),
      b('পানি আর আলো দুটোই', 'Both water and light'),
      b('কিছুই না', 'Nothing'),
    ]),
  ],
  home: {
    grownUp: false,
    need: [b('একই রকম তিনটি ছোটো চারা বা গমের/ধানের চারা', 'Three small seedlings of the same kind (wheat or rice seedlings work)'), b('একটি বাক্স বা উল্টানো বালতি', 'A box or an upside-down bucket')],
    steps: [
      b('তিনটি চারা জানালার কাছে রাখো।', 'Put three seedlings near a window.'),
      b('একটিতে রোজ পানি দাও। একটিতে পানি দিও না। শেষটিতে পানি দাও কিন্তু বাক্সে ঢেকে রাখো।', 'Water one every day. Do not water one. Water the last but keep it under a box.'),
      b('পাঁচ দিন পর তিনটি তুলনা করো।', 'After five days, compare all three.'),
    ],
    ask: b('কোন চারা সবচেয়ে সতেজ ছিল?', 'Which seedling looked healthiest?'),
    choices: [b('পানি আর আলো পাওয়া চারা', 'The one with water and light'), b('বাক্সের নিচের চারা', 'The one under the box'), b('পানি না পাওয়া চারা', 'The one with no water')],
    days: 5,
  },
}

export const flower: Experiment = {
  id: 'c4-sci-flower',
  classNo: 4,
  source: { bookId: 'c4-science', page: 4 },
  title: b('ফুলের বিভিন্ন অংশ', 'Parts of a flower'),
  question: b('একটি ফুলের কী কী অংশ থাকে?', 'What are the parts of a flower?'),
  materials: [b('একটি ফুল (যেমন জবা বা ধুতুরা)', 'One flower (such as a hibiscus)'), b('একটি সাদা কাগজ', 'A sheet of white paper')],
  safety: { grownUp: false, notes: [b('অচেনা ফুল মুখে দেবে না।', 'Never put an unknown flower in your mouth.'), b('কাজ শেষে হাত ধোও।', 'Wash hands afterwards.')] },
  scene: 'flower',
  steps: [
    { say: b('একটি জবা ফুল কাগজের ওপর রাখি।', 'Lay a hibiscus flower on paper.'), scene: { part: 0 } },
    { say: b('রঙিন বড় অংশগুলো পাপড়ি। এরা পোকামাকড়কে আকর্ষণ করে।', 'The big coloured parts are petals. They attract insects.'), scene: { part: 1 } },
    { say: b('নিচের সবুজ অংশ বৃত্তি। কুঁড়ি অবস্থায় ফুলকে রক্ষা করে।', 'The green parts below are sepals. They protect the bud.'), scene: { part: 2 } },
    { say: b('পাপড়ি সরালে মাথায় হলুদ গুঁড়োওয়ালা সুতার মতো অংশ: পুংকেশর।', 'Move the petals: the threads with yellow powder are stamens.'), scene: { part: 3, cut: true } },
    { say: b('মাঝখানের অংশটি গর্ভকেশর। এখান থেকেই পরে ফল আর বীজ হয়।', 'The part in the middle is the pistil. The fruit and seeds grow from it.'), scene: { part: 4, cut: true } },
    { say: b('সবগুলো অংশ একসাথে দেখি।', 'See all the parts together.'), scene: { part: 5 } },
  ],
  predict: q(b('ফুলের কোন অংশ থেকে ফল হয়?', 'Which part of a flower becomes the fruit?'), [b('গর্ভকেশর', 'The pistil'), b('পাপড়ি', 'The petals'), b('বৃত্তি', 'The sepals')]),
  result: b(
    'একটি সম্পূর্ণ ফুলের চারটি অংশ: বৃত্তি, পাপড়ি, পুংকেশর আর গর্ভকেশর। পুংকেশরের পরাগরেণু গর্ভকেশরে পৌঁছালে (পরাগায়ন) গর্ভকেশর থেকে ফল আর বীজ তৈরি হয়।',
    'A complete flower has four parts: sepals, petals, stamens and the pistil. When pollen from the stamens reaches the pistil (pollination), the pistil grows into a fruit with seeds.',
  ),
  explain: [
    q(b('রঙিন পাপড়ির কাজ কী?', 'What do the coloured petals do?'), [b('পোকামাকড়কে আকর্ষণ করে', 'Attract insects'), b('মাটি থেকে পানি নেয়', 'Take water from the soil'), b('বীজ ছড়ায়', 'Spread seeds')]),
    q(b('হলুদ পরাগরেণু থাকে কোথায়?', 'Where is the yellow pollen?'), [b('পুংকেশরে', 'On the stamens'), b('বৃত্তিতে', 'On the sepals'), b('কাণ্ডে', 'On the stem')]),
    q(b('কুঁড়িকে রক্ষা করে কোন অংশ?', 'Which part protects the bud?'), [b('বৃত্তি', 'The sepals'), b('পুংকেশর', 'The stamens'), b('গর্ভকেশর', 'The pistil')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('বাগান থেকে একটি ঝরে পড়া বা পুরোনো ফুল নাও।', 'Take a fallen or old flower from the garden.'),
      b('সাবধানে পাপড়িগুলো একটি একটি করে খুলে কাগজে রাখো।', 'Gently take off the petals one by one and lay them on paper.'),
      b('বৃত্তি, পুংকেশর আর গর্ভকেশর খুঁজে বের করো। পরে হাত ধোও।', 'Find the sepals, stamens and pistil. Wash your hands afterwards.'),
    ],
    ask: b('আঙুলে হলুদ গুঁড়ো কোথা থেকে লাগল?', 'Where did the yellow powder on your fingers come from?'),
    choices: [b('পুংকেশর থেকে', 'The stamens'), b('পাপড়ি থেকে', 'The petals'), b('কাণ্ড থেকে', 'The stem')],
  },
}

export const fruitSeeds: Experiment = {
  id: 'c4-sci-fruit-seeds',
  classNo: 4,
  source: { bookId: 'c4-science', page: 6 },
  title: b('ফলের ভেতরে বীজ', 'Seeds inside fruits'),
  question: b('সব ফলের ভেতরে কি বীজ থাকে? সংখ্যা কি একই?', 'Do all fruits have seeds inside? Is the number the same?'),
  materials: [b('একটি টমেটো, একটি পেঁপে, একটি পেয়ারা', 'A tomato, a papaya and a guava'), b('একটি ছুরি (শুধু বড়রা কাটবেন)', 'A knife (only a grown-up cuts)'), b('একটি প্লেট', 'A plate')],
  safety: { grownUp: true, notes: [b('ছুরি দিয়ে শুধু বড়রা কাটবেন।', 'Only a grown-up uses the knife.'), b('কাটা ফল খাওয়ার আগে ধুয়ে নাও।', 'Wash fruit before eating it.')] },
  scene: 'fruitSeeds',
  steps: [
    { say: b('টমেটো, পেঁপে আর পেয়ারা প্লেটে রাখি।', 'Put a tomato, a papaya and a guava on a plate.'), scene: { fruit: 0, cut: 0 } },
    { say: b('বড়রা টমেটো মাঝখান থেকে কাটেন: ভেতরে অনেক ছোটো বীজ।', 'A grown-up cuts the tomato in half: many small seeds inside.'), scene: { fruit: 1, cut: 1 } },
    { say: b('পেঁপের ভেতরে মাঝখানে অনেক কালো গোল বীজ।', 'The papaya has lots of round black seeds in the middle.'), scene: { fruit: 2, cut: 2 } },
    { say: b('পেয়ারার ভেতরে শক্ত ছোটো ছোটো বীজ ছড়ানো।', 'The guava has small hard seeds all through it.'), scene: { fruit: 3, cut: 3 } },
    { say: b('সব ফলেই বীজ আছে, কিন্তু সংখ্যা আর আকার আলাদা।', 'Every fruit has seeds, but their number and size differ.'), scene: { fruit: 4, cut: 3 } },
  ],
  predict: q(b('কোন ফলে বীজ থাকবে?', 'Which fruits will have seeds?'), [b('তিনটিতেই', 'All three'), b('শুধু পেঁপেতে', 'Only the papaya'), b('কোনোটিতেই না', 'None of them')]),
  result: b(
    'ফুলের গর্ভকেশর থেকে ফল হয়, আর ফল বীজকে রক্ষা করে। বীজ থেকে নতুন গাছ জন্মায়। কোনো ফলে একটি বীজ (আম), কোনো ফলে অনেক বীজ (পেঁপে)।',
    'Fruits grow from the pistil of a flower, and they protect the seeds. New plants grow from the seeds. Some fruits have one seed (mango), some have many (papaya).',
  ),
  explain: [
    q(b('ফলের একটি কাজ কী?', 'What is one job of a fruit?'), [b('বীজকে রক্ষা করা', 'Protecting the seeds'), b('পানি শোষণ করা', 'Soaking up water'), b('আলো তৈরি করা', 'Making light')]),
    q(b('একটি মাত্র বড় বীজ থাকে কোন ফলে?', 'Which fruit has just one big seed?'), [b('আম', 'Mango'), b('পেঁপে', 'Papaya'), b('টমেটো', 'Tomato')]),
    q(b('বীজ থেকে কী হয়?', 'What grows from a seed?'), [b('নতুন গাছ', 'A new plant'), b('পাথর', 'A stone'), b('পানি', 'Water')]),
  ],
  home: {
    grownUp: true,
    steps: [
      b('বাড়িতে যে ফল আছে তার তিনটি বেছে নাও।', 'Choose three fruits you have at home.'),
      b('বড়দের দিয়ে প্রতিটি মাঝখান থেকে কাটাও।', 'Ask a grown-up to cut each one in half.'),
      b('প্রতিটিতে কয়টি বীজ গুনে দেখো, আর আকার তুলনা করো।', 'Count the seeds in each and compare their sizes.'),
    ],
    ask: b('তোমার ফলগুলোর বীজের সংখ্যা কেমন ছিল?', 'How did the number of seeds compare?'),
    choices: [b('ফল অনুযায়ী আলাদা', 'Different in each fruit'), b('সবগুলোতে ঠিক একই', 'Exactly the same in all'), b('কোনো ফলেই বীজ ছিল না', 'No fruit had seeds')],
  },
}

export const pushBack: Experiment = {
  id: 'c4-sci-push-back',
  classNo: 4,
  source: { bookId: 'c4-science', page: 39 },
  title: b('পদার্থ বাধা দেয়', 'Matter pushes back'),
  question: b('দেয়াল ঠেললে বা পানিভরা সিরিঞ্জ চাপলে কী টের পাই?', 'What do we feel when we push a wall or a syringe full of water?'),
  materials: [b('একটি দেয়াল', 'A wall'), b('সুঁই ছাড়া একটি সিরিঞ্জ', 'A syringe without a needle'), b('পানি', 'Water')],
  safety: { grownUp: true, notes: [b('সিরিঞ্জে কখনো সুঁই থাকবে না।', 'Never use a syringe with a needle.'), b('পানি কারও মুখে ছিটাবে না।', 'Do not squirt water at anyone’s face.')] },
  scene: 'pushBack',
  steps: [
    { say: b('দুই হাতে দেয়ালে জোরে ঠেলা দিই।', 'Push hard on a wall with both hands.'), scene: { step: 0 } },
    { say: b('দেয়াল সরে না, বরং হাতে উল্টো চাপ লাগে: দেয়াল বাধা দেয়।', 'The wall does not move; our hands feel it push back.'), scene: { step: 1 } },
    { say: b('সুঁই ছাড়া সিরিঞ্জ পানি দিয়ে পুরো ভরি আর আঙুল দিয়ে মুখ বন্ধ রাখি।', 'Fill a syringe with no needle full of water and close the tip with a finger.'), scene: { step: 2 } },
    { say: b('পিস্টনে চাপ দিই: প্রায় একটুও নড়ে না। পানিও বাধা দেয়।', 'Push the plunger: it hardly moves. The water pushes back too.'), scene: { step: 2, press: true } },
    { say: b('কঠিন ও তরল পদার্থ জায়গা দখল করে আর চাপ দিলে বাধা দেয়।', 'Solids and liquids take up space and resist being pressed.'), scene: { step: 3, press: true } },
  ],
  predict: q(b('পানিভরা বন্ধ সিরিঞ্জের পিস্টন চাপলে কী হবে?', 'What happens when you push the plunger of a closed syringe full of water?'), [
    b('প্রায় নড়বে না', 'It will hardly move'),
    b('সহজে ভেতরে ঢুকে যাবে', 'It will slide in easily'),
    b('পানি উধাও হবে', 'The water will vanish'),
  ]),
  result: b(
    'পদার্থ জায়গা দখল করে, তাই চাপ দিলে বাধা দেয়। কঠিন আর তরল পদার্থকে চেপে ছোটো করা প্রায় যায় না। বাতাস (বায়বীয় পদার্থ) কিন্তু চেপে কিছুটা ছোটো করা যায়।',
    'Matter takes up space, so it resists being pressed. Solids and liquids can hardly be squeezed smaller. Air, a gas, can be squeezed into less space.',
  ),
  explain: [
    q(b('কোনটিকে চেপে সবচেয়ে সহজে ছোটো করা যায়?', 'Which is easiest to squeeze into less space?'), [b('বাতাস', 'Air'), b('পানি', 'Water'), b('ইট', 'A brick')]),
    q(b('দেয়াল ঠেললে হাতে উল্টো চাপ লাগে কেন?', 'Why do our hands feel a push back from the wall?'), [
      b('দেয়াল জায়গা দখল করে বাধা দেয়', 'The wall takes up space and resists'),
      b('দেয়াল জীবন্ত', 'The wall is alive'),
      b('দেয়াল গরম', 'The wall is hot'),
    ]),
    q(b('পানি কোন ধরনের পদার্থ?', 'What kind of matter is water?'), [b('তরল', 'A liquid'), b('কঠিন', 'A solid'), b('বায়বীয়', 'A gas')]),
  ],
  home: {
    grownUp: true,
    steps: [
      b('সুঁই ছাড়া সিরিঞ্জে বাতাস ভরে মুখ বন্ধ করে চাপো।', 'Fill a syringe with no needle with air, close the tip and push.'),
      b('এবার পানি ভরে আবার মুখ বন্ধ করে চাপো।', 'Now fill it with water, close the tip and push again.'),
      b('দুবারের পার্থক্য খেয়াল করো। শেষে সিঙ্কে পানি ফেলে দাও।', 'Notice the difference. Empty the water into a sink afterwards.'),
    ],
    ask: b('কোনটি বেশি ভেতরে চাপা গেল?', 'Which could you push in further?'),
    choices: [b('বাতাস', 'The air'), b('পানি', 'The water'), b('দুটো সমান', 'Both the same')],
  },
}

export const heatIce: Experiment = {
  id: 'c4-sci-heat-ice',
  classNo: 4,
  source: { bookId: 'c4-science', page: 41 },
  sim: 'heat-water',
  title: b('বরফে তাপ দিই', 'Heat ice'),
  question: b('বরফে তাপ দিতে থাকলে কী কী পরিবর্তন হয়?', 'What changes happen as ice keeps being heated?'),
  materials: [b('বরফ', 'Ice'), b('একটি পাত্র', 'A pot'), b('তাপের উৎস (শুধু বড়রা ব্যবহার করবেন)', 'A heat source (only grown-ups use it)')],
  safety: { grownUp: true, notes: [b('এটি শুধু দেখার পরীক্ষা: আগুন আর ফুটন্ত পানি বড়দের কাজ।', 'This one is for watching: fire and boiling water are for grown-ups only.')] },
  scene: 'waterStates',
  steps: [
    { say: b('পাত্রে বরফ নিই। বরফ কঠিন অবস্থা।', 'Put ice in a pot. Ice is the solid state.'), scene: { stage: 0 } },
    { say: b('তাপ দিলে বরফ গলে পানি হয়: কঠিন থেকে তরল।', 'Heat melts the ice into water: solid to liquid.'), scene: { stage: 1 } },
    { say: b('আরও তাপে পানি ফুটে জলীয় বাষ্প হয়: তরল থেকে বায়বীয়।', 'More heat boils the water into vapour: liquid to gas.'), scene: { stage: 2 } },
    { say: b('ঠান্ডা ঢাকনায় বাষ্প আবার পানি হয়। এ পরিবর্তনগুলো ভৌত পরিবর্তন।', 'On a cool lid the vapour turns back into water. These are physical changes.'), scene: { stage: 3, lid: true } },
  ],
  predict: q(b('পানি ফুটতে থাকলে পানির পরিমাণের কী হবে?', 'What happens to the amount of water as it boils?'), [
    b('কমতে থাকবে', 'It goes down'),
    b('বাড়তে থাকবে', 'It goes up'),
    b('একই থাকবে', 'It stays the same'),
  ]),
  result: b(
    'তাপ দিলে পানি এক অবস্থা থেকে আরেক অবস্থায় যায়: বরফ থেকে পানি, পানি থেকে বাষ্প। ঠান্ডা করলে উল্টোটা হয়। এতে নতুন পদার্থ তৈরি হয় না, তাই এটি ভৌত পরিবর্তন।',
    'Heat changes water from one state to another: ice to water, water to vapour. Cooling changes it back. No new substance forms, so this is a physical change.',
  ),
  explain: [
    q(b('বরফ গলে পানি হওয়া কোন পরিবর্তন?', 'Ice melting into water is which kind of change?'), [
      b('ভৌত পরিবর্তন', 'A physical change'),
      b('রাসায়নিক পরিবর্তন', 'A chemical change'),
      b('কোনো পরিবর্তন নয়', 'No change'),
    ]),
    q(b('ফুটন্ত পানি থেকে পানি কোথায় যায়?', 'Where does the water go when it boils?'), [
      b('বাষ্প হয়ে বাতাসে মেশে', 'Into the air as vapour'),
      b('পাত্রের ভেতরে ঢুকে যায়', 'Into the pot'),
      b('আগুনে পুড়ে যায়', 'It burns in the fire'),
    ]),
    q(b('বাষ্পকে আবার পানি করতে কী করতে হয়?', 'How do we turn vapour back into water?'), [b('ঠান্ডা করতে হয়', 'Cool it'), b('আরও গরম করতে হয়', 'Heat it more'), b('লবণ মেশাতে হয়', 'Add salt')]),
  ],
}

export const rustHunt: Experiment = {
  id: 'c4-sci-rust-hunt',
  classNo: 4,
  source: { bookId: 'c4-science', page: 46 },
  title: b('মরিচা খুঁজি', 'Look for rust'),
  question: b('বাড়ি বা স্কুলে কোথায় কোথায় মরিচা ধরেছে?', 'Where can we find rust at home or at school?'),
  materials: [b('বাড়ি বা স্কুলের পুরোনো লোহার জিনিস', 'Old iron things at home or school'), b('খাতা আর পেনসিল', 'A notebook and pencil')],
  safety: { grownUp: false, notes: [b('মরিচা ধরা ধারালো কিনারা ছোঁবে না।', 'Do not touch sharp rusty edges.'), b('মরিচা ছোঁয়ার পর হাত ধোও।', 'Wash hands after touching rust.')] },
  scene: 'rustHunt',
  steps: [
    { say: b('খাতা নিয়ে লোহার জিনিস খুঁজতে বের হই।', 'Take a notebook and look for iron things.'), scene: { found: 0 } },
    { say: b('বাইরের লোহার গেটে লালচে-খয়েরি দাগ।', 'The iron gate outside has red-brown patches.'), scene: { found: 1 } },
    { say: b('বৃষ্টিতে ভেজা সাইকেলের চেইনেও মরিচা।', 'The chain of a bicycle left in the rain is rusty too.'), scene: { found: 2 } },
    { say: b('পুরোনো পেরেক আর রান্নাঘরের লোহার কড়াইয়েও দাগ পাই।', 'An old nail and an iron pan in the kitchen have patches as well.'), scene: { found: 4 } },
    { say: b('যেসব জিনিস পানি আর বাতাসে বেশি থাকে, সেগুলোতে বেশি মরিচা।', 'Things that stay in water and air the most have the most rust.'), scene: { found: 4 } },
  ],
  predict: q(b('কোন জিনিসে মরিচা পড়ার সম্ভাবনা বেশি?', 'Which is most likely to be rusty?'), [
    b('বাইরে রাখা লোহার গেট', 'An iron gate outdoors'),
    b('প্লাস্টিকের চেয়ার', 'A plastic chair'),
    b('কাঠের টেবিল', 'A wooden table'),
  ]),
  result: b(
    'শুধু লোহা আর লোহা দিয়ে তৈরি জিনিসে মরিচা পড়ে, যখন সেগুলো পানি আর বাতাসের সংস্পর্শে আসে। মরিচা একটি নতুন পদার্থ, তাই এটি রাসায়নিক পরিবর্তন। রং বা তেল দিলে মরিচা কম পড়ে।',
    'Only iron and things made of iron rust, when they meet water and air. Rust is a new substance, so rusting is a chemical change. Paint or oil keeps rust away.',
  ),
  explain: [
    q(b('মরিচা পড়ে কোন জিনিসে?', 'What kind of thing rusts?'), [b('লোহার জিনিসে', 'Things made of iron'), b('প্লাস্টিকের জিনিসে', 'Things made of plastic'), b('কাচের জিনিসে', 'Things made of glass')]),
    q(b('লোহার গেটে রং করা হয় কেন?', 'Why do people paint iron gates?'), [b('মরিচা ঠেকাতে', 'To keep rust away'), b('ভারী করতে', 'To make them heavier'), b('গরম রাখতে', 'To keep them warm')]),
    q(b('মরিচা ধরা কোন পরিবর্তন?', 'Rusting is which kind of change?'), [b('রাসায়নিক পরিবর্তন', 'A chemical change'), b('ভৌত পরিবর্তন', 'A physical change'), b('অবস্থার পরিবর্তন', 'A change of state')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('বাড়ির চারপাশে ১০ মিনিট লোহার জিনিস খোঁজো।', 'Spend 10 minutes looking for iron things around your home.'),
      b('কোনগুলোতে মরিচা আছে আর কোনগুলোতে নেই, লিখে রাখো।', 'Write down which ones have rust and which do not.'),
      b('মরিচা ধরা জিনিসগুলো কোথায় রাখা ছিল খেয়াল করো। পরে হাত ধোও।', 'Notice where the rusty things were kept. Wash your hands afterwards.'),
    ],
    ask: b('মরিচা ধরা জিনিসগুলো বেশিরভাগ কোথায় ছিল?', 'Where were most of the rusty things?'),
    choices: [b('বাইরে বা ভেজা জায়গায়', 'Outdoors or in damp places'), b('শুকনো আলমারির ভেতরে', 'Inside a dry cupboard'), b('কোথাও মরিচা পাইনি', 'I found no rust')],
  },
}

export const motion: Experiment = {
  id: 'c4-sci-motion',
  classNo: 4,
  source: { bookId: 'c4-science', page: 68 },
  title: b('বল প্রয়োগে গতির পরিবর্তন', 'Force changes motion'),
  question: b('বল প্রয়োগ করে কী কী উপায়ে চলাচল বদলানো যায়?', 'In what ways can a force change how something moves?'),
  materials: [b('একটি ফুটবল', 'A football'), b('খোলা মাঠ', 'An open field')],
  safety: { grownUp: false, notes: [b('রাস্তা থেকে দূরে খেলো।', 'Play away from roads.')] },
  scene: 'motion',
  steps: [
    { say: b('মাঠে একটি বল স্থির পড়ে আছে।', 'A ball lies still on the field.'), scene: { step: 0 } },
    { say: b('লাথি দিলে বল চলতে শুরু করে: বল প্রয়োগে স্থির জিনিস চলে।', 'A kick starts it moving: a force makes a still thing move.'), scene: { step: 1 } },
    { say: b('গোলকিপার ধরে ফেললে বল থেমে যায়: বল প্রয়োগে চলন্ত জিনিস থামে।', 'The keeper catches it and it stops: a force stops a moving thing.'), scene: { step: 2 } },
    { say: b('কেউ হেড দিলে বলের দিক বদলায়: বল প্রয়োগে দিক বদলায়।', 'A header sends it another way: a force changes direction.'), scene: { step: 3 } },
  ],
  predict: q(b('চলন্ত বল থামাতে কী লাগে?', 'What does it take to stop a moving ball?'), [
    b('বল প্রয়োগ', 'A force'),
    b('শুধু তাকিয়ে থাকা', 'Just looking at it'),
    b('কিছুই না, নিজে থেকেই সঙ্গে সঙ্গে থামে', 'Nothing, it stops at once by itself'),
  ]),
  result: b(
    'বল প্রয়োগ করে স্থির জিনিসকে চলতে শুরু করানো যায়, চলন্ত জিনিসকে থামানো যায়, তার গতি বাড়ানো-কমানো যায় আর দিক বদলানো যায়।',
    'A force can start a still thing moving, stop a moving thing, make it faster or slower, and change its direction.',
  ),
  explain: [
    q(b('সাইকেলে ব্রেক চাপলে কী হয়?', 'What happens when you press a bicycle’s brakes?'), [
      b('বল প্রয়োগে সাইকেল থামে', 'A force slows and stops it'),
      b('সাইকেল দ্রুত চলে', 'It goes faster'),
      b('কিছুই হয় না', 'Nothing'),
    ]),
    q(b('ক্রিকেট বলে ব্যাট মারলে বলের কী বদলায়?', 'What changes when a bat hits a cricket ball?'), [b('দিক আর গতি', 'Its direction and speed'), b('রং', 'Its colour'), b('ওজন', 'Its weight')]),
    q(b('স্থির বল নিজে থেকে চলতে শুরু করে কি?', 'Does a still ball start moving on its own?'), [
      b('না, বল প্রয়োগ লাগে', 'No, it needs a force'),
      b('হ্যাঁ, সবসময়', 'Yes, always'),
      b('শুধু রাতে', 'Only at night'),
    ]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি বল মেঝেতে আস্তে গড়িয়ে দাও।', 'Roll a ball gently across the floor.'),
      b('হাত দিয়ে থামাও, তারপর হাত দিয়ে টোকা দিয়ে দিক বদলাও।', 'Stop it with your hand, then tap it to change its direction.'),
      b('আলতো আর জোরে ঠেলে দেখো কোনটিতে বেশি দূর যায়।', 'Push it gently, then harder, and see which goes further.'),
    ],
    ask: b('জোরে ঠেললে বল কেমন চলল?', 'How did the ball move with a harder push?'),
    choices: [b('দ্রুত আর বেশি দূর', 'Faster and further'), b('ধীরে আর কম দূর', 'Slower and less far'), b('একদম নড়ল না', 'It did not move')],
  },
}

export const moonWatch: Experiment = {
  id: 'c4-sci-moon-watch',
  classNo: 4,
  source: { bookId: 'c4-science', page: 94 },
  title: b('চাঁদ পর্যবেক্ষণ', 'Watch the Moon'),
  question: b('প্রতি রাতে চাঁদের আকার কি একই থাকে?', 'Does the Moon look the same every night?'),
  materials: [b('রাতের আকাশ', 'The night sky'), b('খাতা আর পেনসিল', 'A notebook and pencil')],
  safety: { grownUp: true, notes: [b('রাতে বাইরে বড়দের সাথে যাও।', 'Go outside at night with a grown-up.')] },
  scene: 'moonWatch',
  steps: [
    { say: b('অমাবস্যার রাতে আকাশে চাঁদ দেখা যায় না।', 'On a new moon night, the Moon cannot be seen.'), scene: { nights: 0 } },
    { say: b('কয়েক রাত পর পশ্চিম আকাশে সরু বাঁকা চাঁদ।', 'A few nights later, a thin crescent appears in the western sky.'), scene: { nights: 1 } },
    { say: b('প্রায় এক সপ্তাহ পর অর্ধেক চাঁদ।', 'About a week later, a half moon.'), scene: { nights: 2 } },
    { say: b('দুই সপ্তাহ পর পুরো গোল চাঁদ: পূর্ণিমা।', 'After two weeks, a whole round moon: the full moon.'), scene: { nights: 4 } },
    { say: b('তারপর চাঁদ আবার ছোটো হতে থাকে। প্রায় এক মাসে পুরো চক্র শেষ হয়।', 'Then it shrinks again. The whole cycle takes about a month.'), scene: { nights: 7 } },
  ],
  predict: q(b('পূর্ণিমার পরের রাতগুলোতে চাঁদের কী হবে?', 'What happens to the Moon on the nights after a full moon?'), [
    b('ধীরে ধীরে ছোটো হবে', 'It slowly gets smaller'),
    b('আরও বড় হবে', 'It gets even bigger'),
    b('একই থাকবে', 'It stays the same'),
  ]),
  result: b(
    'চাঁদের নিজের আলো নেই, সূর্যের আলো প্রতিফলিত করে। চাঁদ পৃথিবীর চারদিকে ঘোরে, তাই প্রতি রাতে তার আলোকিত অংশের যতটুকু আমরা দেখি তা বদলায়। প্রায় সাড়ে ২৯ দিনে অমাবস্যা থেকে পূর্ণিমা হয়ে আবার অমাবস্যা আসে।',
    'The Moon has no light of its own; it reflects sunlight. It travels around the Earth, so each night we see a different amount of its lit side. New moon to full moon and back takes about 29 and a half days.',
  ),
  explain: [
    q(b('চাঁদ আলো পায় কোথা থেকে?', 'Where does the Moon’s light come from?'), [b('সূর্য থেকে', 'The Sun'), b('নিজে তৈরি করে', 'It makes its own'), b('পৃথিবীর বাল্ব থেকে', 'Light bulbs on Earth')]),
    q(b('চাঁদের পুরো চক্র কত দিনের?', 'How long is the Moon’s whole cycle?'), [b('প্রায় এক মাস', 'About a month'), b('এক দিন', 'One day'), b('এক বছর', 'One year')]),
    q(b('যে রাতে চাঁদ দেখা যায় না তাকে কী বলে?', 'What is the night with no Moon called?'), [b('অমাবস্যা', 'New moon'), b('পূর্ণিমা', 'Full moon'), b('সূর্যগ্রহণ', 'Solar eclipse')]),
  ],
  home: {
    grownUp: true,
    steps: [
      b('আজ রাতে বড়দের সাথে বাইরে বা জানালা দিয়ে চাঁদ দেখো আর খাতায় আঁকো।', 'Tonight, look at the Moon with a grown-up, outside or from a window, and draw it.'),
      b('এক সপ্তাহ ধরে প্রতি দুই-তিন রাতে আবার আঁকো।', 'Draw it again every two or three nights for a week.'),
      b('ছবিগুলো পাশাপাশি রেখে তুলনা করো।', 'Put the drawings side by side and compare.'),
    ],
    ask: b('এক সপ্তাহে চাঁদের আকার কেমন বদলাল?', 'How did the Moon’s shape change over the week?'),
    choices: [b('বদলেছে: বেড়েছে বা কমেছে', 'It changed: it grew or shrank'), b('একদম একই ছিল', 'It stayed exactly the same'), b('চাঁদ চারকোনা হয়ে গেছে', 'It turned square')],
    days: 7,
  },
}

export const lightSources: Experiment = {
  id: 'c4-sci-light-sources',
  classNo: 4,
  source: { bookId: 'c4-science', page: 98 },
  title: b('কোনগুলো আলো তৈরি করে?', 'Which things make light?'),
  question: b('সূর্য, বাল্ব, চাঁদ আর আয়না: কার নিজের আলো আছে?', 'The Sun, a bulb, the Moon and a mirror: which make their own light?'),
  materials: [b('বইয়ের ছবি: সূর্য, বাল্ব, আয়না, চাঁদ', 'Pictures in the book: the Sun, a bulb, a mirror, the Moon')],
  safety: {
    grownUp: false,
    notes: [b('কখনো সরাসরি সূর্যের দিকে তাকাবে না।', 'Never look straight at the Sun.'), b('আয়না দিয়ে কারও চোখে আলো ফেলবে না।', 'Never shine a mirror’s light into anyone’s eyes.')],
  },
  scene: 'lightSources',
  steps: [
    { say: b('চারটি জিনিস দেখি: সূর্য, বাল্ব, চাঁদ আর আয়না।', 'Look at four things: the Sun, a bulb, the Moon and a mirror.'), scene: { item: 0 } },
    { say: b('সূর্য নিজেই আলো দেয়।', 'The Sun gives out its own light.'), scene: { item: 1 } },
    { say: b('বিদ্যুৎ পেলে বাল্ব নিজে আলো দেয়।', 'A bulb gives out its own light when electricity flows.'), scene: { item: 2 } },
    { say: b('চাঁদ সূর্যের আলো ফিরিয়ে দেয়, তাই উজ্জ্বল দেখায়।', 'The Moon sends back sunlight, so it looks bright.'), scene: { item: 3 } },
    { say: b('আয়নাও শুধু আলো ফিরিয়ে দেয়।', 'A mirror also only sends light back.'), scene: { item: 4 } },
    { say: b('সূর্য আর বাল্ব আলোর উৎস; চাঁদ আর আয়না আলো প্রতিফলিত করে।', 'The Sun and the bulb are light sources; the Moon and the mirror reflect light.'), scene: { item: 5 } },
  ],
  predict: q(b('চাঁদের কি নিজের আলো আছে?', 'Does the Moon make its own light?'), [
    b('না, সূর্যের আলো ফেরায়', 'No, it reflects sunlight'),
    b('হ্যাঁ, সূর্যের মতো', 'Yes, like the Sun'),
    b('শুধু পূর্ণিমায়', 'Only at full moon'),
  ]),
  result: b(
    'যে জিনিস নিজে আলো তৈরি করে তাকে আলোর উৎস বলে, যেমন সূর্য, জ্বলন্ত বাল্ব, মোমবাতি। চাঁদ আর আয়নার নিজের আলো নেই; এরা অন্য উৎসের আলো প্রতিফলিত করে।',
    'Things that make their own light are light sources, such as the Sun, a glowing bulb or a candle. The Moon and a mirror have no light of their own; they reflect light from a source.',
  ),
  explain: [
    q(b('কোনটি আলোর উৎস?', 'Which is a light source?'), [b('জ্বলন্ত মোমবাতি', 'A burning candle'), b('আয়না', 'A mirror'), b('চাঁদ', 'The Moon')]),
    q(b('আয়নায় আলো পড়লে কী হয়?', 'What happens when light hits a mirror?'), [
      b('ফিরে আসে', 'It bounces back'),
      b('আয়না আলো তৈরি করে', 'The mirror makes light'),
      b('আলো হারিয়ে যায়', 'The light disappears'),
    ]),
    q(b('সূর্য না থাকলে চাঁদ কেমন দেখাত?', 'How would the Moon look without the Sun?'), [b('অন্ধকার', 'Dark'), b('আরও উজ্জ্বল', 'Brighter'), b('একই রকম', 'The same')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('ঘর থেকে পাঁচটি জিনিস বেছে নাও যেগুলো উজ্জ্বল দেখায়।', 'Pick five things at home that look bright.'),
      b('প্রতিটি নিয়ে ভাবো: অন্ধকার ঘরে এটি কি নিজে আলো দেবে?', 'For each, think: would it give light in a dark room?'),
      b('দুটি দলে ভাগ করো: আলো তৈরি করে, আর শুধু আলো ফেরায়।', 'Sort them into two groups: makes light, and only reflects light.'),
    ],
    ask: b('স্টিলের চামচ কোন দলে গেল?', 'Which group did a steel spoon go in?'),
    choices: [b('শুধু আলো ফেরায়', 'Only reflects light'), b('নিজে আলো তৈরি করে', 'Makes its own light'), b('কোনো দলেই না', 'Neither group')],
  },
}

export const tempGraph: Experiment = {
  id: 'c4-sci-temp-graph',
  classNo: 4,
  source: { bookId: 'c4-science', page: 117 },
  title: b('সময় ও তাপমাত্রার লেখচিত্র', 'Time and temperature graph'),
  question: b('দিনের কোন সময়ে তাপমাত্রা সবচেয়ে বেশি থাকে?', 'At what time of day is it hottest?'),
  materials: [b('প্রতি দুই ঘণ্টার তাপমাত্রার একটি তালিকা', 'A table of temperatures every two hours'), b('ছক কাগজ আর পেনসিল', 'Graph paper and a pencil')],
  safety: { grownUp: false, notes: [b('দুপুরের কড়া রোদে বেশিক্ষণ থাকবে না।', 'Do not stay long in strong midday sun.')] },
  scene: 'tempGraph',
  steps: [
    { say: b('সকাল ৬টার তাপমাত্রা ছকে একটি বিন্দু দিয়ে বসাই।', 'Plot the temperature at 6 in the morning as a dot.'), scene: { upto: 0 } },
    { say: b('সকাল ৮টা, ১০টা আর দুপুর ১২টার বিন্দু বসাই। তাপমাত্রা বাড়ছে।', 'Add 8 am, 10 am and noon. The temperature is rising.'), scene: { upto: 3 } },
    { say: b('বিকেল ২টায় সবচেয়ে বেশি।', 'It is highest at 2 in the afternoon.'), scene: { upto: 4 } },
    { say: b('সন্ধ্যা আর রাতে তাপমাত্রা কমতে থাকে। বিন্দুগুলো রেখা দিয়ে জুড়ি।', 'In the evening and night it falls. Join the dots with a line.'), scene: { upto: 8 } },
    { say: b('লেখচিত্রের চূড়া দুপুরের একটু পরে।', 'The peak of the graph is a little after midday.'), scene: { upto: 8, peak: true } },
  ],
  predict: q(b('দিনের কোন সময় সবচেয়ে গরম?', 'When in the day is it hottest?'), [b('দুপুরের একটু পরে', 'A little after midday'), b('ভোরবেলা', 'At dawn'), b('মাঝরাতে', 'At midnight')]),
  result: b(
    'সূর্য দিনভর মাটি আর বাতাসকে গরম করে। দুপুরে সূর্য সবচেয়ে ওপরে থাকে, আর মাটি তাপ জমিয়ে রাখে বলে দুপুরের একটু পরে তাপমাত্রা সবচেয়ে বেশি হয়। রাতে সূর্য না থাকায় তাপমাত্রা কমে।',
    'The Sun warms the ground and air all day. It is highest at midday, and the ground keeps storing heat, so the temperature peaks a little after midday. At night, with no Sun, it falls.',
  ),
  explain: [
    q(b('রাতে তাপমাত্রা কমে কেন?', 'Why does the temperature fall at night?'), [
      b('সূর্যের তাপ পাওয়া যায় না', 'There is no heat from the Sun'),
      b('চাঁদ ঠান্ডা বাতাস দেয়', 'The Moon blows cold air'),
      b('ঘড়ি বন্ধ থাকে', 'Clocks stop'),
    ]),
    q(b('লেখচিত্রে সবচেয়ে উঁচু বিন্দু কী বোঝায়?', 'What does the highest point of the graph show?'), [
      b('সবচেয়ে গরম সময়', 'The hottest time'),
      b('সবচেয়ে ঠান্ডা সময়', 'The coldest time'),
      b('বৃষ্টির সময়', 'When it rained'),
    ]),
    q(b('তাপমাত্রা মাপতে কী লাগে?', 'What do we measure temperature with?'), [b('থার্মোমিটার', 'A thermometer'), b('স্কেল', 'A ruler'), b('ঘড়ি', 'A clock')]),
  ],
  home: {
    grownUp: false,
    steps: [
      b('রোদ পড়ে এমন একটি দেয়াল বা মেঝে বেছে নাও।', 'Choose a wall or floor that gets sun.'),
      b('সকালে, দুপুরে আর সন্ধ্যায় হাত রেখে দেখো কতটা গরম। খুব গরম হলে হাত সরাও।', 'Touch it in the morning, at midday and in the evening. Pull your hand away if it is very hot.'),
      b('প্রতিবার লেখো: ঠান্ডা, উষ্ণ না গরম।', 'Each time, write: cool, warm or hot.'),
    ],
    ask: b('কখন সবচেয়ে গরম লাগল?', 'When did it feel hottest?'),
    choices: [b('দুপুরে বা দুপুরের পরে', 'At or after midday'), b('সকালে', 'In the morning'), b('সন্ধ্যায়', 'In the evening')],
  },
}
