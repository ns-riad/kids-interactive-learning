import { b, q } from '../make'
import type { Experiment } from '../types'

export const xShadowPuppets: Experiment = {
  id: 'c3-sci-x-shadow-puppets',
  classNo: 3,
  source: null,
  extraOf: 'c3-sci-shadow',
  near: { bookId: 'c3-science', page: 116 },
  sim: 'shadows',
  title: b('হাতের ছায়ার খেলা', 'Shadow puppets'),
  question: b('হাত টর্চের কাছে আনলে ছায়া বড় হয় না ছোটো হয়?', 'Does a shadow get bigger or smaller when your hand moves closer to the torch?'),
  materials: [b('একটি টর্চ', 'A torch'), b('একটি সাদা দেয়াল', 'A white wall'), b('তোমার হাত', 'Your hands')],
  safety: { grownUp: false, notes: [b('মোমবাতি নয়, টর্চ ব্যবহার করি।', 'Use a torch, not a candle.'), b('টর্চের আলো কারও চোখে ফেলি না।', 'Never shine the torch into anyone’s eyes.')] },
  scene: 'puppets',
  steps: [
    { say: b('ঘর অন্ধকার করি। টর্চ রাখি, সামনে সাদা দেয়াল।', 'Make the room dark. Put the torch down facing a white wall.'), scene: { hand: 0.5 } },
    {
      say: b('টর্চ জ্বালিয়ে হাতটি মাঝখানে ধরি। দেয়ালে হাতের ছায়া পড়ে।', 'Switch on the torch and hold your hand in the middle. A shadow of the hand falls on the wall.'),
      scene: { torch: true, hand: 0.5 },
    },
    { say: b('হাতটি টর্চের কাছে আনি। ছায়া অনেক বড় হয়ে যায়।', 'Move your hand close to the torch. The shadow grows much bigger.'), scene: { torch: true, hand: 0.15 } },
    { say: b('এবার হাতটি দেয়ালের কাছে নিই। ছায়া ছোটো আর স্পষ্ট হয়।', 'Now move your hand near the wall. The shadow is small and sharp.'), scene: { torch: true, hand: 0.85 } },
    { say: b('দুই হাত জুড়ে পাখি বানাই। দেয়ালে পাখি উড়ছে!', 'Join both hands to make a bird. A bird flies on the wall!'), scene: { torch: true, hand: 0.45, bird: true } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('সন্ধ্যায় একটি সাদা দেয়ালের সামনে টর্চ রাখো।', 'In the evening, put a torch in front of a white wall.'),
      b('টর্চ আর দেয়ালের মাঝে হাত দিয়ে পাখি বা কুকুর বানাও।', 'Make a bird or a dog with your hands between the torch and the wall.'),
      b('হাত টর্চের কাছে আনো, তারপর দেয়ালের কাছে নাও।', 'Move your hands near the torch, then near the wall.'),
    ],
    ask: b('হাত টর্চের কাছে আনলে ছায়ার কী হলো?', 'What happened to the shadow when your hands came near the torch?'),
    choices: [b('ছায়া বড় হলো', 'It got bigger'), b('ছায়া ছোটো হলো', 'It got smaller'), b('ছায়া একই রইল', 'It stayed the same')],
  },
  predict: q(b('হাত টর্চের কাছে আনলে ছায়ার কী হবে?', 'What will happen to the shadow when your hand moves closer to the torch?'), [
    b('ছায়া বড় হবে', 'It will get bigger'),
    b('ছায়া ছোটো হবে', 'It will get smaller'),
    b('ছায়া মিলিয়ে যাবে', 'It will disappear'),
  ]),
  result: b(
    'আলো সোজা পথে চলে। হাত আলোর পথ আটকালে দেয়ালে ছায়া পড়ে। হাত টর্চের কাছে থাকলে আলোর বড় একটি অংশ আটকায়, তাই ছায়া বড় হয়। দেয়ালের কাছে থাকলে ছায়া প্রায় হাতের সমান হয়।',
    'Light travels in straight lines. When your hand blocks the light, a shadow falls on the wall. Near the torch the hand blocks a wide part of the light, so the shadow is big. Near the wall the shadow is about the size of the hand.',
  ),
  explain: [
    q(b('ছায়া সবচেয়ে বড় হয় কখন?', 'When is the shadow biggest?'), [
      b('হাত টর্চের কাছে থাকলে', 'When the hand is near the torch'),
      b('হাত দেয়ালের কাছে থাকলে', 'When the hand is near the wall'),
      b('টর্চ বন্ধ থাকলে', 'When the torch is off'),
    ]),
    q(b('ছায়া পড়ে কেন?', 'Why is there a shadow?'), [b('হাত আলোর পথ আটকায়', 'The hand blocks the light'), b('দেয়াল অন্ধকার', 'The wall is dark'), b('হাত আলো তৈরি করে', 'The hand makes light')]),
    q(b('দুপুরের সূর্য আর সকালের সূর্যের মতো, এখানে টর্চটি কিসের কাজ করছে?', 'Like the Sun in the sky, what job does the torch do here?'), [
      b('আলোর উৎস', 'It is the light source'),
      b('ছায়া', 'It is the shadow'),
      b('পর্দা', 'It is the screen'),
    ]),
  ],
}
