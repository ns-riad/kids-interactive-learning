import { b, q } from '../make'
import type { Experiment } from '../types'

export const xConductors: Experiment = {
  id: 'c5-sci-x-conductors',
  classNo: 5,
  source: null,
  extraOf: 'c5-sci-bulb',
  near: { bookId: 'c5-science', page: 51 },
  sim: 'circuit',
  title: b('কোন জিনিস বিদ্যুৎ চলতে দেয়?', 'Which things let electricity through?'),
  question: b('বর্তনীর ফাঁকে নানা জিনিস রাখলে কোনগুলোতে বাল্ব জ্বলবে?', 'If we put different things in a gap in the circuit, which ones will light the bulb?'),
  materials: [
    b('ব্যাটারি, তার আর বাল্বের বর্তনী, মাঝে একটি ফাঁক', 'The battery, wire and bulb circuit with a gap in it'),
    b('স্টিলের চামচ, পয়সা, পেনসিলের সিস', 'A steel spoon, a coin, a pencil lead'),
    b('রাবার আর প্লাস্টিকের স্কেল', 'An eraser and a plastic ruler'),
  ],
  safety: {
    grownUp: true,
    notes: [
      b('শুধু টর্চের ব্যাটারি ব্যবহার করি। দেয়ালের সকেট কখনো নয়, তাতে মারাত্মক শক লাগে।', 'Use torch cells only. Never the wall socket: it can give a deadly shock.'),
      b('বড়দের সাথে করি।', 'Do it with a grown-up.'),
    ],
  },
  scene: 'conductors',
  steps: [
    { say: b('বর্তনীর মাঝে একটি ফাঁক রাখি। ফাঁক থাকলে বাল্ব জ্বলে না।', 'Leave a gap in the circuit. With a gap, the bulb stays off.'), scene: { item: 0 } },
    { say: b('ফাঁকে স্টিলের চামচ রাখি। বাল্ব জ্বলে ওঠে!', 'Put a steel spoon across the gap. The bulb lights up!'), scene: { item: 1 } },
    { say: b('পয়সা রাখি। বাল্ব জ্বলে।', 'Try a coin. The bulb lights.'), scene: { item: 2 } },
    { say: b('পেনসিলের সিস রাখি। বাল্ব জ্বলে, তবে একটু কম উজ্জ্বল।', 'Try a pencil lead. The bulb lights, but more dimly.'), scene: { item: 3 } },
    { say: b('রাবার রাখি। বাল্ব জ্বলে না।', 'Try an eraser. The bulb stays off.'), scene: { item: 4 } },
    { say: b('প্লাস্টিকের স্কেল রাখি। বাল্ব জ্বলে না।', 'Try a plastic ruler. The bulb stays off.'), scene: { item: 5 } },
  ],
  home: {
    grownUp: true,
    steps: [
      b('বাল্বের বর্তনী বানাও, কিন্তু একটি তারের মাঝে ফাঁক রাখো।', 'Set up the bulb circuit, but leave a gap in one wire.'),
      b('ফাঁকের দুই মাথা একটি একটি করে চামচ, পয়সা, পেনসিলের সিস, রাবার আর স্কেলে ছোঁয়াও।', 'Touch the two ends of the gap to a spoon, a coin, pencil lead, an eraser and a ruler, one at a time.'),
      b('প্রতিবার বাল্ব জ্বলে কিনা দেখো। শুধু টর্চের ব্যাটারি।', 'Each time, see if the bulb lights. Torch cells only.'),
    ],
    ask: b('রাবার আর প্লাস্টিকের স্কেল দিলে বাল্বের কী হলো?', 'What did the bulb do with the eraser and the plastic ruler?'),
    choices: [b('জ্বলল না', 'It did not light'), b('খুব উজ্জ্বল জ্বলল', 'It lit very brightly'), b('একটু জ্বলল', 'It lit a little')],
  },
  predict: q(b('কোনটি ফাঁকে রাখলে বাল্ব জ্বলবে?', 'Which one will light the bulb when put in the gap?'), [
    b('স্টিলের চামচ', 'The steel spoon'),
    b('রাবার', 'The eraser'),
    b('প্লাস্টিকের স্কেল', 'The plastic ruler'),
  ]),
  result: b(
    'যেসব জিনিসের মধ্য দিয়ে বিদ্যুৎ চলতে পারে তাদের পরিবাহী বলে: ধাতু (স্টিল, পয়সা) আর পেনসিলের সিস (গ্রাফাইট)। যেগুলোর মধ্য দিয়ে বিদ্যুৎ চলে না তাদের অপরিবাহী বলে: রাবার, প্লাস্টিক, কাঠ। তাই বৈদ্যুতিক তারের ওপর প্লাস্টিকের আবরণ থাকে।',
    'Things that let electricity flow are called conductors: metals (steel, a coin) and pencil lead (graphite). Things that do not are called insulators: rubber, plastic, wood. That is why electric wires are covered in plastic.',
  ),
  explain: [
    q(b('কোনটি অপরিবাহী?', 'Which one is an insulator?'), [b('প্লাস্টিকের স্কেল', 'The plastic ruler'), b('পয়সা', 'The coin'), b('স্টিলের চামচ', 'The steel spoon')]),
    q(b('বৈদ্যুতিক তারের ওপর প্লাস্টিকের আবরণ থাকে কেন?', 'Why are electric wires covered in plastic?'), [
      b('প্লাস্টিক বিদ্যুৎ চলতে দেয় না, তাই নিরাপদ', 'Plastic does not let electricity through, so it is safe'),
      b('তারকে সুন্দর দেখাতে', 'To make the wire look nice'),
      b('তারকে গরম রাখতে', 'To keep the wire warm'),
    ]),
    q(b('পেনসিলের সিসে বাল্ব কম উজ্জ্বল কেন?', 'Why is the bulb dimmer with the pencil lead?'), [
      b('সিস বিদ্যুৎ চলতে দেয়, তবে ধাতুর চেয়ে কম', 'The lead lets electricity through, but less than metal'),
      b('সিস বিদ্যুৎ তৈরি করে', 'The lead makes electricity'),
      b('ব্যাটারি ফুরিয়ে গেছে', 'The battery ran out'),
    ]),
  ],
}
