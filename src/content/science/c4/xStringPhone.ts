import { b, q } from '../make'
import type { Experiment } from '../types'

export const xStringPhone: Experiment = {
  id: 'c4-sci-x-string-phone',
  classNo: 4,
  source: null,
  near: { bookId: 'c4-science', page: 53 },
  title: b('সুতার টেলিফোন', 'String telephone'),
  question: b('একটি সুতা দিয়ে কি কথা অন্য ঘরে পাঠানো যায়?', 'Can a piece of string carry your voice to a friend?'),
  materials: [b('দুটি কাগজের কাপ', 'Two paper cups'), b('লম্বা একটি সুতা', 'A long piece of thread'), b('দুটি দিয়াশলাইয়ের কাঠি (পোড়া নয়)', 'Two matchsticks (unburnt)')],
  safety: {
    grownUp: true,
    notes: [b('কাপে ছিদ্র বড়রা করে দেবেন।', 'A grown-up makes the holes in the cups.'), b('কাপে মুখ লাগিয়ে চিৎকার করি না, আস্তে কথা বলি।', 'Speak softly into the cup; never shout.')],
  },
  scene: 'stringPhone',
  steps: [
    { say: b('বড়রা দুটি কাপের তলায় ছোটো ছিদ্র করে দেন।', 'A grown-up makes a small hole in the bottom of each cup.'), scene: {} },
    { say: b('সুতার দুই মাথা দুই কাপে ঢুকিয়ে ভেতরে কাঠিতে গিঁট দিই।', 'Push each end of the thread through a cup and tie it to a matchstick inside.'), scene: { thread: true } },
    { say: b('দুজন দূরে দাঁড়াই, কিন্তু সুতা ঢিলা। কথা বললে প্রায় শোনা যায় না।', 'Stand apart but leave the string slack. When you talk, your friend hardly hears.'), scene: { thread: true, talk: true } },
    { say: b('এবার সুতা টানটান করি। বন্ধু পরিষ্কার শুনতে পায়!', 'Now pull the string tight. Your friend hears you clearly!'), scene: { thread: true, talk: true, tight: true } },
    { say: b('কেউ আঙুল দিয়ে সুতা চেপে ধরলে শব্দ থেমে যায়।', 'If someone pinches the string, the sound stops.'), scene: { thread: true, talk: true, tight: true, pinch: true } },
  ],
  home: {
    grownUp: true,
    steps: [
      b('বড়দের দিয়ে দুটি কাগজের কাপের তলায় পেনসিল দিয়ে ছোটো ছিদ্র করাও।', 'Ask a grown-up to poke a small hole in the bottom of two paper cups with a pencil.'),
      b('সুতার দুই মাথা দুই কাপে ঢুকিয়ে ভেতরে দিয়াশলাইয়ের কাঠি বেঁধে আটকে দাও।', 'Thread each end through a cup and tie it to a matchstick inside.'),
      b('বন্ধুর সাথে দূরে সরে সুতা টানটান করো, একজন কাপে ফিসফিস করে কথা বলো, অন্যজন কানে কাপ ধরো।', 'Move apart with a friend until the string is tight. One whispers into a cup; the other listens.'),
    ],
    ask: b('সুতা টানটান থাকলে কথা কেমন শোনা গেল?', 'How did the whisper sound with the string tight?'),
    choices: [b('পরিষ্কার শোনা গেল', 'Clear'), b('একদম শোনা গেল না', 'Not at all'), b('সুতা ঢিলা থাকলেই ভালো শোনা গেল', 'Better with the string loose')],
  },
  predict: q(b('সুতা টানটান থাকলে বন্ধু কেমন শুনবে?', 'How well will your friend hear when the string is tight?'), [
    b('পরিষ্কার শুনবে', 'Clearly'),
    b('একেবারেই শুনবে না', 'Not at all'),
    b('ঢিলা সুতার মতোই', 'The same as with a slack string'),
  ]),
  result: b(
    'কথা বললে কাপের তলা কাঁপে। এই কম্পন টানটান সুতা বেয়ে অন্য কাপে যায়, আর সেই কাপ কেঁপে বন্ধুর কানে শব্দ পৌঁছায়। শব্দ কম্পনের মাধ্যমে চলে। সুতা ঢিলা হলে বা চেপে ধরলে কম্পন থেমে যায়, তাই শব্দও থামে।',
    'When you talk, the bottom of the cup vibrates. The vibration travels along the tight string to the other cup, which vibrates and sends the sound to your friend’s ear. Sound travels as vibrations. A slack or pinched string stops the vibration, so the sound stops too.',
  ),
  explain: [
    q(b('সুতার টেলিফোনে শব্দ কী হয়ে সুতা বেয়ে চলে?', 'In a string telephone, what travels along the string?'), [b('কম্পন', 'Vibrations'), b('বাতাস', 'Air'), b('পানি', 'Water')]),
    q(b('সুতা চেপে ধরলে শব্দ থামে কেন?', 'Why does pinching the string stop the sound?'), [
      b('কম্পন থেমে যায়', 'The vibrations stop'),
      b('সুতা ছিঁড়ে যায়', 'The string breaks'),
      b('কাপ ভরে যায়', 'The cup fills up'),
    ]),
    q(b('কোন অবস্থায় শব্দ সবচেয়ে ভালো যায়?', 'When does the sound travel best?'), [
      b('সুতা টানটান থাকলে', 'When the string is tight'),
      b('সুতা ঢিলা থাকলে', 'When the string is slack'),
      b('সুতা ভেজা থাকলে', 'When the string is wet'),
    ]),
  ],
}
