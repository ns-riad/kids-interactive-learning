import { b, q } from '../make'
import type { Experiment } from '../types'

export const rust: Experiment = {
  id: 'c4-sci-rust',
  classNo: 4,
  source: { bookId: 'c4-science', page: 47 },
  title: b('মরিচা ধরার কারণ অনুসন্ধান', 'Why iron rusts'),
  question: b('লোহার জিনিসে মরিচা ধরে কেন, আর কীভাবে তা ঠেকানো যায়?', 'Why does iron rust, and how can we stop it?'),
  materials: [b('দুটি নতুন লোহার পেরেক', 'Two new iron nails'), b('ভেজা টিস্যু বা কাপড়', 'Wet tissue or cloth'), b('তেল, মবিল বা পেট্রোলিয়াম জেলি', 'Oil, grease or petroleum jelly')],
  safety: { grownUp: false, notes: [b('পেরেকের সূচালো মাথা সাবধানে ধরি।', 'Hold the sharp end of the nails carefully.'), b('কাজ শেষে সাবান দিয়ে হাত ধুই।', 'Wash hands with soap afterwards.')] },
  scene: 'rust',
  steps: [
    { say: b('দুটি নতুন, চকচকে লোহার পেরেক নিই।', 'Take two new, shiny iron nails.'), scene: { day: 0 } },
    { say: b('একটি পেরেক ভেজা টিস্যুতে মুড়িয়ে রাখি এবং প্রতিদিন টিস্যু ভিজিয়ে রাখি।', 'Wrap one nail in wet tissue and keep the tissue wet every day.'), scene: { day: 0, wrap: true } },
    { say: b('অন্য পেরেকে ভালো করে তেল বা পেট্রোলিয়াম জেলির প্রলেপ দিই।', 'Coat the other nail well with oil or petroleum jelly.'), scene: { day: 0, wrap: true, oil: true } },
    { say: b('দুটিকে একটি নিরাপদ জায়গায় কয়েক দিন রেখে দিই।', 'Leave both in a safe place for a few days.'), scene: { day: 2, wrap: true, oil: true, rust: 0.3 } },
    {
      say: b('৪ দিন পর টিস্যু খুলি: ভেজা পেরেকে লালচে-খয়েরি মরিচা পড়েছে। তেল মাখানো পেরেক এখনো চকচকে।', 'After 4 days, unwrap: the wet nail has red-brown rust. The oiled nail is still shiny.'),
      scene: { day: 4, oil: true, rust: 1 },
    },
  ],
  home: {
    grownUp: false,
    steps: [
      b('একটি পেরেক ভেজা টিস্যুতে মুড়িয়ে একটি বাটিতে রাখো।', 'Wrap one nail in wet tissue and put it in a bowl.'),
      b('অন্য পেরেকে তেল মাখিয়ে আরেকটি বাটিতে রাখো।', 'Rub oil on the other nail and put it in another bowl.'),
      b('প্রতিদিন টিস্যু ভিজিয়ে রাখো। তিন দিন পর দুটি পেরেক দেখো। পরে হাত ধোও।', 'Keep the tissue wet every day. After three days, look at both nails. Wash your hands afterwards.'),
    ],
    ask: b('কোন পেরেকে মরিচা পড়ল?', 'Which nail rusted?'),
    choices: [b('ভেজা টিস্যুর পেরেকে', 'The nail in wet tissue'), b('তেল মাখানো পেরেকে', 'The oiled nail'), b('কোনোটিতেই নয়', 'Neither')],
    days: 3,
  },
  predict: q(b('কোন পেরেকে মরিচা ধরবে?', 'Which nail will rust?'), [
    b('ভেজা টিস্যুতে মোড়ানো পেরেক', 'The nail in wet tissue'),
    b('তেল মাখানো পেরেক', 'The oiled nail'),
    b('দুটোতে একই রকম', 'Both the same'),
  ]),
  result: b(
    'লোহা পানি (জলীয় বাষ্প) আর বাতাসের অক্সিজেনের সংস্পর্শে এলে মরিচা তৈরি হয়। এটি একটি রাসায়নিক পরিবর্তন, কারণ নতুন একটি পদার্থ তৈরি হয়। তেলের প্রলেপ পানি ও বাতাসকে লোহা থেকে দূরে রাখে, তাই মরিচা ধরে না।',
    'Iron rusts when it meets water (or water vapour) and the oxygen in air. This is a chemical change, because a new substance forms. A coat of oil keeps water and air away from the iron, so it does not rust.',
  ),
  explain: [
    q(b('মরিচা ধরতে কোনগুলো দরকার?', 'What does rusting need?'), [b('পানি ও বাতাস', 'Water and air'), b('শুধু সূর্যের আলো', 'Only sunlight'), b('শুধু তেল', 'Only oil')]),
    q(b('তেল মাখানো পেরেকে মরিচা ধরল না কেন?', 'Why did the oiled nail not rust?'), [
      b('তেল পানি ও বাতাসকে দূরে রেখেছে', 'The oil kept water and air away'),
      b('তেল নিজেই লোহা', 'Oil is a kind of iron'),
      b('তেল পেরেককে ঠান্ডা করেছে', 'The oil made the nail cold'),
    ]),
    q(b('মরিচা ধরা কোন ধরনের পরিবর্তন?', 'What kind of change is rusting?'), [
      b('রাসায়নিক পরিবর্তন', 'A chemical change'),
      b('অবস্থার পরিবর্তন', 'A change of state'),
      b('কোনো পরিবর্তনই নয়', 'No change at all'),
    ]),
  ],
}
