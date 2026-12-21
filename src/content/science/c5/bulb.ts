import { b, q } from '../make'
import type { Experiment } from '../types'

export const bulb: Experiment = {
  id: 'c5-sci-bulb',
  classNo: 5,
  source: { bookId: 'c5-science', page: 51 },
  sim: 'circuit',
  title: b('শক্তির রূপান্তরের পরীক্ষা', 'Battery, wire and bulb'),
  question: b('টর্চের ব্যাটারির শক্তি কীভাবে আলো হয়ে যায়?', 'How does the energy in a torch cell become light?'),
  materials: [b('একটি টর্চলাইটের ব্যাটারি', 'A torch cell'), b('দুটি বৈদ্যুতিক তার', 'Two electric wires'), b('একটি ছোটো টর্চের বাল্ব', 'A small torch bulb')],
  safety: {
    grownUp: true,
    notes: [
      b('শুধু টর্চের ব্যাটারি ব্যবহার করি; কখনো দেয়ালের সকেটে তার লাগাই না।', 'Use torch cells only; never put wires into a wall socket.'),
      b('জ্বলন্ত বাল্ব গরম হয়, সাবধানে ছুঁই।', 'A glowing bulb gets warm; touch it carefully.'),
    ],
  },
  scene: 'bulb',
  steps: [
    { say: b('একটি টর্চের ব্যাটারি, দুটি তার আর একটি ছোটো বাল্ব নিই।', 'Take a torch cell, two wires and a small bulb.'), scene: {} },
    { say: b('ব্যাটারির দুই প্রান্তে একটি করে তার যুক্ত করি।', 'Join a wire to each end of the cell.'), scene: { w1: true, w2: true } },
    { say: b('শুধু একটি তার বাল্বে লাগাই। বাল্ব জ্বলে না: পথ সম্পূর্ণ হয়নি।', 'Touch only one wire to the bulb. It does not light: the path is not complete.'), scene: { w1: true, w2: true, b1: true } },
    { say: b('দ্বিতীয় তারটিও বাল্বে লাগাই। বাল্ব জ্বলে উঠল!', 'Touch the second wire to the bulb too. The bulb lights up!'), scene: { w1: true, w2: true, b1: true, b2: true, lit: true } },
    { say: b('কিছুক্ষণ পর সংযোগ খুলে বাল্বে আলতো করে হাত দিই: বাল্বটি গরম।', 'After a while, take a wire off and gently touch the bulb: it is warm.'), scene: { w1: true, w2: true, b1: true, warm: true } },
    {
      say: b('শক্তির পথ: ব্যাটারির রাসায়নিক শক্তি থেকে বিদ্যুৎ শক্তি, তারপর আলো ও তাপ শক্তি।', 'The energy path: chemical energy in the cell becomes electrical energy, then light and heat.'),
      scene: { w1: true, w2: true, b1: true, b2: true, lit: true, chain: true },
    },
  ],
  home: {
    grownUp: true,
    steps: [
      b('শুধু টর্চের ব্যাটারি ব্যবহার করো, দেয়ালের সকেট কখনো নয়।', 'Use only a torch cell, never a wall socket.'),
      b('একটি তারের এক মাথা ব্যাটারির এক প্রান্তে, অন্য মাথা বাল্বের প্যাঁচে ধরো।', 'Hold one wire from one end of the cell to the side of the bulb.'),
      b(
        'দ্বিতীয় তার ব্যাটারির অন্য প্রান্ত থেকে বাল্বের তলায় ধরো। কিছুক্ষণ পর আলতো করে বাল্ব ছুঁয়ে দেখো।',
        'Hold the second wire from the other end of the cell to the bottom of the bulb. After a while, gently touch the bulb.',
      ),
    ],
    ask: b('বাল্ব জ্বলার পর ছুঁয়ে কেমন লাগল?', 'How did the glowing bulb feel?'),
    choices: [b('একটু গরম', 'A little warm'), b('বরফের মতো ঠান্ডা', 'Ice cold'), b('ভেজা', 'Wet')],
  },
  predict: q(b('দুটি তারই বাল্বে লাগালে কী হবে?', 'What will happen when both wires touch the bulb?'), [
    b('বাল্ব জ্বলবে এবং গরম হবে', 'The bulb will glow and get warm'),
    b('কিছুই হবে না', 'Nothing will happen'),
    b('ব্যাটারি বরফের মতো ঠান্ডা হবে', 'The cell will turn ice cold'),
  ]),
  result: b(
    'ব্যাটারিতে রাসায়নিক শক্তি জমা থাকে। দুই তার দিয়ে পথ সম্পূর্ণ হলে তা বিদ্যুৎ শক্তি হয়ে বাল্বে যায়, আর বাল্বে তা আলো ও তাপ শক্তিতে রূপান্তরিত হয়। শক্তি নষ্ট হয় না, শুধু এক রূপ থেকে অন্য রূপে বদলায়।',
    'A cell stores chemical energy. When two wires complete the path, it flows as electrical energy to the bulb, where it changes into light and heat. Energy is not lost; it only changes from one form to another.',
  ),
  explain: [
    q(b('ব্যাটারিতে কোন শক্তি জমা থাকে?', 'What energy is stored in a cell?'), [b('রাসায়নিক শক্তি', 'Chemical energy'), b('শব্দ শক্তি', 'Sound energy'), b('আলো শক্তি', 'Light energy')]),
    q(b('এই পরীক্ষায় শক্তির রূপান্তরের সঠিক ক্রম কোনটি?', 'Which is the right order of energy changes here?'), [
      b('রাসায়নিক → বিদ্যুৎ → আলো ও তাপ', 'Chemical → electrical → light and heat'),
      b('আলো → রাসায়নিক → বিদ্যুৎ', 'Light → chemical → electrical'),
      b('তাপ → শব্দ → আলো', 'Heat → sound → light'),
    ]),
    q(b('বাল্ব জ্বলতে দুটি তার লাগল কেন?', 'Why did the bulb need two wires?'), [
      b('বিদ্যুৎ চলতে সম্পূর্ণ পথ লাগে', 'Electricity needs a complete path'),
      b('একটি তার রং দেওয়ার জন্য', 'One wire is for colour'),
      b('বাল্বকে ভারী করতে', 'To make the bulb heavy'),
    ]),
  ],
}
