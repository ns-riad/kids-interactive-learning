import { b, q } from '../make'
import type { Experiment } from '../types'

export const magnetSeparate: Experiment = {
  id: 'c5-sci-magnet-separate',
  classNo: 5,
  source: { bookId: 'c5-science', page: 44 },
  sim: 'magnets',
  title: b('মিশ্রণের উপাদান পৃথক করা', 'Separate sand and iron filings'),
  question: b('বালু আর লোহার গুঁড়া মিশে গেলে কীভাবে আলাদা করব?', 'If sand and iron filings get mixed, how can we separate them?'),
  materials: [b('বালু ও লোহার গুঁড়ার মিশ্রণ', 'A mixture of sand and iron filings'), b('একটি চুম্বক ও একটি পলিথিনের ব্যাগ', 'A magnet and a polythene bag'), b('দুটি সাদা কাগজ', 'Two sheets of white paper')],
  safety: {
    grownUp: true,
    notes: [
      b('চুম্বকটি ব্যাগে মুড়ে নিই, তাহলে গুঁড়া সহজে ছাড়ানো যায়।', 'Wrap the magnet in a bag so the filings come off easily.'),
      b('লোহার গুঁড়া চোখ ও মুখ থেকে দূরে রাখি; শেষে হাত ধুই।', 'Keep iron filings away from eyes and mouth; wash hands afterwards.'),
    ],
  },
  scene: 'magnetSeparate',
  steps: [
    { say: b('বালু ও লোহার গুঁড়ার মিশ্রণ সাদা কাগজের উপর নিই।', 'Put the mixture of sand and iron filings on a white paper.'), scene: { magnet: 0, pulled: 0 } },
    { say: b('পলিথিনে মোড়া চুম্বকটি মিশ্রণের ভেতর দিয়ে নাড়াচাড়া করি।', 'Move the bag-wrapped magnet through the mixture.'), scene: { magnet: 1, pulled: 0 } },
    { say: b('চুম্বকের গায়ে কালো গুঁড়া লেগে গেছে: এগুলোই লোহার গুঁড়া।', 'Black powder sticks to the magnet: these are the iron filings.'), scene: { magnet: 2, pulled: 0.5 } },
    {
      say: b('চুম্বকটি অন্য কাগজের উপর এনে ব্যাগ থেকে বের করি। লোহার গুঁড়া ঝরে পড়ে।', 'Hold the magnet over the other paper and slide it out of the bag. The filings drop off.'),
      scene: { magnet: 3, pulled: 0.5, dropped: 0.5 },
    },
    { say: b('কয়েকবার করলে সব লোহার গুঁড়া আলাদা হয়, বালু পরিষ্কার পড়ে থাকে।', 'After a few rounds all the iron is separated and clean sand is left.'), scene: { magnet: 3, pulled: 1, dropped: 1 } },
  ],
  predict: q(b('চুম্বকের গায়ে কোনটি লেগে যাবে?', 'What will stick to the magnet?'), [b('শুধু লোহার গুঁড়া', 'Only the iron filings'), b('বালু ও লোহা দুটোই', 'Both sand and iron'), b('শুধু বালু', 'Only sand')]),
  result: b(
    'মিশ্রণে প্রতিটি উপাদান নিজের বৈশিষ্ট্য ধরে রাখে। লোহা চৌম্বক পদার্থ, বালু নয়। তাই চুম্বক দিয়ে লোহার গুঁড়া টেনে আলাদা করা যায়। ভিন্ন মিশ্রণ আলাদা করতে ভিন্ন পদ্ধতি লাগে।',
    'In a mixture each part keeps its own properties. Iron is magnetic and sand is not, so a magnet can pull the iron out. Different mixtures need different ways to separate them.',
  ),
  explain: [
    q(b('বালু ও লোহার গুঁড়ার মিশ্রণ কোন ধরনের?', 'What kind of mixture is sand with iron filings?'), [
      b('অসমসত্ব মিশ্রণ', 'An uneven (heterogeneous) mixture'),
      b('একটিমাত্র বিশুদ্ধ পদার্থ', 'A single pure substance'),
      b('তরল পদার্থ', 'A liquid'),
    ]),
    q(b('এই পদ্ধতি কাজ করে কেন?', 'Why does this method work?'), [
      b('লোহা চুম্বকে আকৃষ্ট হয়, বালু হয় না', 'Iron is pulled by a magnet and sand is not'),
      b('বালু লোহার চেয়ে ভারী', 'Sand is heavier than iron'),
      b('চুম্বক গরম থাকে', 'The magnet is hot'),
    ]),
    q(b('চিনির শরবত থেকে চিনি কি চুম্বক দিয়ে আলাদা করা যায়?', 'Can sugar be taken out of sugar water with a magnet?'), [
      b('না, চিনি চুম্বকে আকৃষ্ট হয় না', 'No, sugar is not pulled by a magnet'),
      b('হ্যাঁ, সহজেই', 'Yes, easily'),
      b('শুধু ঠান্ডা পানিতে', 'Only in cold water'),
    ]),
  ],
}
