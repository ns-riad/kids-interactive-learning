import { b, q } from '../make'
import type { Experiment } from '../types'

export const xDissolve: Experiment = {
  id: 'c3-sci-x-dissolve',
  classNo: 3,
  source: null,
  extraOf: 'c3-sci-shapes',
  near: { bookId: 'c3-science', page: 44 },
  title: b('চিনি কোথায় গেল?', 'Where did the sugar go?'),
  question: b('চিনি, লবণ আর বালু পানিতে মেশালে কোনটি হারিয়ে যায়, কোনটি থেকে যায়?', 'If we stir sugar, salt and sand into water, which ones disappear and which one stays?'),
  materials: [b('পানিভর্তি তিনটি গ্লাস', 'Three glasses of water'), b('এক চামচ চিনি, লবণ আর বালু', 'A spoon each of sugar, salt and sand'), b('একটি চামচ', 'A spoon to stir')],
  safety: { grownUp: false, notes: [b('পরীক্ষার পানি কখনো খাই না।', 'Never drink the water from an experiment.')] },
  scene: 'dissolve',
  steps: [
    { say: b('তিনটি গ্লাসে পরিষ্কার পানি নিই।', 'Take three glasses of clear water.'), scene: { mode: 0, t: 0 } },
    { say: b('প্রথমটিতে চিনি, দ্বিতীয়টিতে লবণ, তৃতীয়টিতে বালু দিই।', 'Put sugar in the first, salt in the second and sand in the third.'), scene: { mode: 0, added: true, t: 0 } },
    { say: b('প্রতিটি গ্লাস একইভাবে নেড়ে দিই।', 'Stir each glass the same way.'), scene: { mode: 0, added: true, stir: true, t: 0.5 } },
    { say: b('এক মিনিট পর: চিনি আর লবণ দেখা যায় না। বালু তলায় জমে আছে।', 'A minute later: the sugar and salt cannot be seen. The sand lies at the bottom.'), scene: { mode: 0, added: true, t: 1 } },
    { say: b('চিনি আর লবণ পানিতে দ্রবীভূত হয়েছে। বালু দ্রবীভূত হয় না।', 'The sugar and salt have dissolved in the water. Sand does not dissolve.'), scene: { mode: 0, added: true, t: 1, labels: true } },
  ],
  home: {
    grownUp: false,
    steps: [
      b('তিনটি গ্লাসে সমান পানি নাও।', 'Put the same amount of water in three glasses.'),
      b('একটিতে এক চামচ চিনি, একটিতে লবণ, একটিতে বালু দাও।', 'Add a spoon of sugar to one, salt to another and sand to the third.'),
      b('প্রতিটি গ্লাস এক মিনিট নাড়ো, তারপর দেখো। এই পানি খাবে না।', 'Stir each for a minute, then look. Do not drink it.'),
    ],
    ask: b('কোনটি পানিতে মিশে গেল না?', 'Which one did not dissolve?'),
    choices: [b('বালু', 'The sand'), b('চিনি', 'The sugar'), b('লবণ', 'The salt')],
  },
  predict: q(b('নেড়ে দেওয়ার পর চিনির কী হবে?', 'What will happen to the sugar after stirring?'), [
    b('পানিতে মিশে যাবে, আর দেখা যাবে না', 'It will mix into the water and not be seen'),
    b('পানির উপর ভাসবে', 'It will float on top'),
    b('দানা হয়ে তলায় পড়ে থাকবে', 'It will stay as grains at the bottom'),
  ]),
  result: b(
    'চিনি আর লবণ খুব ছোটো ছোটো কণায় ভেঙে পানির সঙ্গে মিশে যায়, তাই দেখা যায় না। একে দ্রবীভূত হওয়া বলে। চিনি হারিয়ে যায়নি: পানিটা এখন মিষ্টি। বালু পানিতে দ্রবীভূত হয় না, তাই তলায় জমে থাকে।',
    'Sugar and salt break into tiny bits that mix with the water, so we cannot see them. This is called dissolving. The sugar is not gone: the water is now sweet. Sand does not dissolve in water, so it settles at the bottom.',
  ),
  explain: [
    q(b('কোনটি পানিতে দ্রবীভূত হয় না?', 'Which one does not dissolve in water?'), [b('বালু', 'Sand'), b('চিনি', 'Sugar'), b('লবণ', 'Salt')]),
    q(b('চিনি দেখা না গেলেও যে পানিতে আছে, তা বোঝা যায় কীভাবে?', 'How can we tell the sugar is still in the water though we cannot see it?'), [
      b('পানিটা মিষ্টি হয়ে যায়', 'The water becomes sweet'),
      b('পানি লাল হয়ে যায়', 'The water turns red'),
      b('গ্লাস ভারী হয় না', 'The glass gets no heavier'),
    ]),
    q(b('তিনটি গ্লাস একইভাবে নাড়লাম কেন?', 'Why did we stir all three glasses the same way?'), [
      b('যেন শুধু জিনিসটিই আলাদা থাকে', 'So that only the thing we added is different'),
      b('যেন পানি গরম হয়', 'To warm the water'),
      b('যেন গ্লাস পরিষ্কার হয়', 'To clean the glasses'),
    ]),
  ],
}
