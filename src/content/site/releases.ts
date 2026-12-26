import type { Bi } from '../../lib/types'

export const developer = {
  name: { en: 'Md Nazmus Shakib Riad', bn: 'মোঃ নাজমুস সাকিব রিয়াদ' } as Bi,
  website: 'https://ns-riad.github.io/',
  email: 'mdnazmus.shakib.cse@gmail.com',
}
export type ReleaseNote = { date: string; title: Bi; body: Bi; to: string }
export type Release = { version: string; date: string; title: Bi; summary: Bi; notes: ReleaseNote[] }

const v2Notes: ReleaseNote[] = [
  {
    date: '2026-12-25',
    title: { en: 'Pre-School games now end', bn: 'প্রাক্‌-প্রাথমিকের খেলা এখন শেষ হয়' },
    body: {
      en: 'Each Pre-School game is now a short set of different questions, never the same one twice, with Previous, Skip and Exit buttons and a result at the end, like the class quizzes. The first set of each game every day gives stars and points; playing it again the same day is practice.',
      bn: 'প্রাক্‌-প্রাথমিকের প্রতিটি খেলা এখন আলাদা আলাদা প্রশ্নের একটি ছোট সেট, একই প্রশ্ন দুবার আসে না। শ্রেণির কুইজের মতো আছে আগের প্রশ্ন, এড়িয়ে যাই আর বের হই বোতাম, শেষে ফলাফল। প্রতিদিন প্রতিটি খেলার প্রথম সেটে তারা আর পয়েন্ট মেলে; একই দিনে আবার খেললে সেটি অনুশীলন।',
    },
    to: '/preschool/math',
  },
  {
    date: '2026-12-25',
    title: { en: 'A tidier home on the phone', bn: 'ফোনে আরও গোছানো হোম পেজ' },
    body: {
      en: 'On a phone the home page is shorter: your streak, points and stars sit in one small pill beside your name, the books stand three in a row, the Creative zone and Science Lab come right after them, the week’s goal waits at the bottom, and the footer is two short lines. Each book now shows its whole cover with a coloured spine for the subject and your progress, and Parental Control is now called Settings.',
      bn: 'ফোনে হোম পেজ এখন ছোট: দিনের ধারা, পয়েন্ট আর তারা তোমার নামের পাশে একটি ছোট ঘরে, বইগুলো এক সারিতে তিনটি করে, তার পরেই সৃজনশীল জগৎ আর বিজ্ঞান ল্যাব, সপ্তাহের লক্ষ্য নিচে, আর পাতার শেষের লেখা মাত্র দুই লাইনে। প্রতিটি বইয়ের পুরো মলাট দেখা যায়, পাশের রঙিন ফিতায় বিষয় আর তোমার অগ্রগতি, আর অভিভাবকের নিয়ন্ত্রণের নাম এখন সেটিংস।',
    },
    to: '/',
  },
  {
    date: '2026-12-22',
    title: { en: 'Story books are open: turn the pages and make notes', bn: 'গল্পসল্প খুলে গেল: পাতা ওল্টাও, দাগ দাও' },
    body: {
      en: 'The first real books are on the Story books shelf: rhymes, folk tales, fables, adventures and classic stories, chosen for each class. Books still under copyright open on their own website. Pages turn like a real book, with a real paper sound, one or two at a time. Highlight words, write and draw, add shapes, text boxes, comments and stickers, and find them all again in My reading. Notes are kept with your account, like drawings.',
      bn: 'গল্পসল্পের তাকে এল প্রথম আসল বইগুলো: ছড়া, রূপকথা, উপকথা, অভিযান আর চিরায়ত গল্প, প্রতিটি শ্রেণির জন্য বেছে নেওয়া। যে বইয়ের কপিরাইট এখনো আছে, সেগুলো খোলে নিজের ওয়েবসাইটে। আসল বইয়ের মতো পাতা ওল্টায়, সঙ্গে কাগজের আসল শব্দ, একটি বা দুটি পাতা একসঙ্গে। শব্দ রাঙাও, লেখো ও আঁকো, আকার, লেখার বাক্স, মন্তব্য আর স্টিকার বসাও, তারপর সব খুঁজে পাও আমার পড়া-তে। তোমার দাগগুলো আঁকার মতোই অ্যাকাউন্টে থেকে যায়।',
    },
    to: '/stories',
  },
  {
    date: '2026-12-22',
    title: { en: 'Choose your text size', bn: 'লেখার মাপ বেছে নাও' },
    body: {
      en: "A new Aa button at the top of every page makes the whole site's writing smaller or larger: Small, Normal, Large or Extra large. On a phone it is in the Theme sheet. The Story books shelf looks more like a real one too, with books leaning on each other and bigger titles on their spines.",
      bn: 'প্রতিটি পাতার উপরে নতুন Aa বোতাম দিয়ে পুরো সাইটের লেখা ছোট বা বড় করা যায়: ছোট, সাধারণ, বড় বা আরও বড়। ফোনে এটি থিমের ঘরে আছে। গল্পসল্পের তাকও এখন আসল তাকের মতো: বইগুলো একটির গায়ে আরেকটি হেলান দিয়ে আছে, পিঠে বইয়ের নাম আরও বড়।',
    },
    to: '/',
  },
  {
    date: '2026-12-22',
    title: { en: 'Story books are coming, and a new home layout', bn: 'গল্পসল্প আসছে, আর হোম পেজের নতুন সাজ' },
    body: {
      en: 'Story books is the next corner of Khelaghor: a shelf for every class, from Aesop’s fables and folk tales for the youngest to adventure, mystery and Bangla novels for Class 5. Have a look at the first covers now; reading opens soon. On the home page the Creative zone and the Science Lab are now two wide tiles, one above the other.',
      bn: 'খেলাঘরের পরের অংশ গল্পসল্প: প্রতিটি শ্রেণির জন্য আলাদা তাক, ছোটদের জন্য ঈশপের গল্প আর লোককাহিনি থেকে পঞ্চম শ্রেণির অভিযান, রহস্য আর বাংলা উপন্যাস পর্যন্ত। প্রথম বইগুলোর মলাট এখনই দেখে নাও, পড়া শুরু হবে শীঘ্রই। হোম পেজে সৃজনশীল জগৎ আর বিজ্ঞান ল্যাব এখন দুটি চওড়া টাইল, একটির নিচে আরেকটি।',
    },
    to: '/stories',
  },
  {
    date: '2026-12-22',
    title: { en: 'Trace numbers, and numbers now in Pre-School Math', bn: 'সংখ্যা লিখি, আর সংখ্যা এখন প্রাক্‌-প্রাথমিকের গণিতে' },
    body: {
      en: 'Pre-School has a new Trace numbers game: pick a number and draw over it with your finger, Bangla ০ to ৯ and English 0 to 9, and hear it said. Bangla numbers and the Numbers quiz have moved from Bangla to Math, with all your stars kept. PhET simulations in the Science Lab now open full screen on iPhone too.',
      bn: 'প্রাক্‌-প্রাথমিকে নতুন খেলা সংখ্যা লিখি: একটি সংখ্যা বেছে আঙুল দিয়ে তার উপর আঁকো, বাংলা ০ থেকে ৯ আর ইংরেজি 0 থেকে 9, আর শুনে নাও সংখ্যাটি। বাংলা সংখ্যা আর সংখ্যার কুইজ বাংলা থেকে গণিতে এসেছে, তোমার সব তারা ঠিক আছে। বিজ্ঞান ল্যাবের PhET সিমুলেশন এখন আইফোনেও পুরো পর্দায় খোলে।',
    },
    to: '/preschool/math',
  },
  {
    date: '2026-12-21',
    title: { en: 'New, natural voices that read everything aloud', bn: 'নতুন স্বাভাবিক কণ্ঠ, সব কিছু পড়ে শোনায়' },
    body: {
      en: 'Every Bangla sentence on the site now has a new, natural voice, from Pre-School letters and rhymes to the Science Lab. English is read by an American woman’s voice, a little slower so it is easy to follow. Every spoken sentence now has its own recording: quiz questions, listening parts, maths rounds, science steps and Creative zone hints. In every class, quiz questions and listening parts now read aloud on their own. From Class 2 up, grown-ups can switch each of these off in Parental Control.',
      bn: 'সাইটের প্রতিটি বাংলা বাক্য এখন নতুন, স্বাভাবিক কণ্ঠে, প্রাক্‌-প্রাথমিকের বর্ণ আর ছড়া থেকে বিজ্ঞান ল্যাব পর্যন্ত। ইংরেজি পড়ে একজন আমেরিকান নারীর কণ্ঠ, একটু ধীরে, যাতে সহজে বোঝা যায়। বলা প্রতিটি বাক্যের এখন নিজস্ব রেকর্ডিং আছে: কুইজের প্রশ্ন, শোনার অংশ, গণিতের ধাপ, বিজ্ঞানের ধাপ আর সৃজনশীল জগতের ইঙ্গিত। সব শ্রেণিতে কুইজের প্রশ্ন আর শোনার অংশ এখন নিজে থেকেই পড়ে শোনায়। দ্বিতীয় শ্রেণি থেকে উপরে বড়রা অভিভাবকের নিয়ন্ত্রণ পাতায় এগুলোর প্রতিটি আলাদা করে বন্ধ করতে পারেন।',
    },
    to: '/parents',
  },
  {
    date: '2026-12-21',
    title: { en: 'Science Lab counts in the rating for Classes 3 to 5', bn: 'তৃতীয় থেকে পঞ্চম শ্রেণির রেটিংয়ে বিজ্ঞান ল্যাব' },
    body: {
      en: 'For Classes 3, 4 and 5 the rating is now textbook 50%, Creative zone 35% and Science Lab 15%: watching and explaining experiments, trying them at home and building the bench all count. The total is still out of the same 100%, so every class stays fair on the board. The leaderboard also shows every name in full.',
      bn: 'তৃতীয়, চতুর্থ ও পঞ্চম শ্রেণিতে রেটিং এখন পাঠ্যবই ৫০%, সৃজনশীল জগৎ ৩৫% আর বিজ্ঞান ল্যাব ১৫%: পরীক্ষা দেখা ও ব্যাখ্যা করা, বাড়িতে করে দেখা আর টেবিল সাজানো, সবই গোনা হয়। মোট হিসাব আগের মতোই ১০০%-এর মধ্যে, তাই বোর্ডে সব শ্রেণি সমান সুযোগ পায়। লিডারবোর্ডে এখন প্রতিটি নাম পুরোটা দেখা যায়।',
    },
    to: '/leaderboards/how',
  },
  {
    date: '2026-12-20',
    title: { en: 'Science Lab: every book experiment, try it at home, build it yourself', bn: 'বিজ্ঞান ল্যাব: বইয়ের সব পরীক্ষা, বাড়িতে করি, নিজে সাজাও' },
    body: {
      en: 'Every experiment in the Class 3, 4 and 5 Science books is now in the lab, grouped by chapter. Most have a Try at home version with safe household things: do it for real, then choose what happened, and it goes into your lab notebook. Before running one of our simulators you can build the bench yourself by dragging the right things into place. Three new simulators: which soil holds water, roll the ball, and lift the stone with a lever. Your answers now count in your rating, there are three science medals, and the gradebook shows your best scores.',
      bn: 'তৃতীয়, চতুর্থ ও পঞ্চম শ্রেণির বিজ্ঞান বইয়ের সব পরীক্ষা এখন ল্যাবে, অধ্যায় অনুযায়ী সাজানো। বেশির ভাগেরই বাড়িতে করার সহজ নিরাপদ উপায় আছে: সত্যি করে দেখো, তারপর কী ঘটল বেছে নাও, তা তোমার ল্যাব খাতায় জমা থাকবে। আমাদের সিমুলেটর চালানোর আগে নিজে টেবিল সাজাতে পারো, ঠিক জিনিস টেনে ঠিক জায়গায় রেখে। নতুন তিনটি সিমুলেটর: কোন মাটি পানি ধরে, বল গড়াও আর লিভার দিয়ে পাথর তোলো। তোমার উত্তর এখন রেটিংয়ে গোনা হয়, আছে বিজ্ঞানের তিনটি পদক, আর গ্রেডবুকে দেখা যায় তোমার সেরা ফল।',
    },
    to: '/science',
  },
  {
    date: '2026-12-19',
    title: { en: 'A tidier home page', bn: 'আরও গোছানো হোম পেজ' },
    body: {
      en: 'Your streak, points and stars, this week’s goal, Continue and Today’s review now sit in two small rows, so your books come first. Below them, every corner of Khelaghor is a tile, with the Creative zone as the big picture square. On a computer the whole home fits on one screen.',
      bn: 'দিনের ধারা, পয়েন্ট ও তারা, এই সপ্তাহের লক্ষ্য, চালিয়ে যাই আর আজকের অনুশীলন এখন ছোট দুই সারিতে, তাই তোমার বই সবার আগে। তার নিচে খেলাঘরের প্রতিটি অংশ একটি করে টাইল, ছবিসহ বড় চৌকো টাইলটি সৃজনশীল জগৎ। কম্পিউটারে পুরো হোম পেজ এক পর্দায় দেখা যায়।',
    },
    to: '/',
  },
  {
    date: '2026-12-19',
    title: { en: 'Science Lab: book experiments, step by step', bn: 'বিজ্ঞান ল্যাব: বইয়ের পরীক্ষা, ধাপে ধাপে' },
    body: {
      en: 'Eighteen experiments from the Class 3, 4 and 5 Science books, six per class. First guess what will happen, then watch the experiment one step at a time (press Listen to hear a step), read why it happened, and answer a few questions. Each shows what you need and the book’s safety notes. Nine extra fun experiments, three per class, grow from the book ones. There are simulations too, where you change things yourself: six of our own (float or sink, a circuit, shadows, magnets, heating water and seeds sprouting) and PhET simulations from the University of Colorado Boulder. It opens soon: look for the Science Lab tile on the home page.',
      bn: 'তৃতীয়, চতুর্থ ও পঞ্চম শ্রেণির বিজ্ঞান বইয়ের ১৮টি পরীক্ষা, প্রতি শ্রেণিতে ৬টি। আগে অনুমান করো কী ঘটবে, তারপর এক ধাপ করে পরীক্ষাটি দেখো (শুনতে চাইলে শুনি বোতাম চাপো), কেন এমন হলো পড়ো, আর কয়েকটি প্রশ্নের উত্তর দাও। প্রতিটিতে কী লাগবে আর বইয়ের নিরাপত্তার কথা দেখানো আছে। বইয়ের পরীক্ষা থেকে এসেছে আরও ৯টি মজার পরীক্ষা, প্রতি শ্রেণিতে ৩টি। আছে সিমুলেশনও, যেখানে নিজে জিনিস বদলে দেখা যায়: আমাদের নিজের ৬টি (ভাসে না ডোবে, বর্তনী, ছায়া, চুম্বক, পানি গরম আর বীজের অঙ্কুর) আর ইউনিভার্সিটি অফ কলোরাডো বোল্ডারের PhET সিমুলেশন। শীঘ্রই খুলবে: হোম পেজে বিজ্ঞান ল্যাব টাইলটি দেখো।',
    },
    to: '/science',
  },
  {
    date: '2026-12-19',
    title: { en: 'See your rating move, and a weekly rating challenge', bn: 'রেটিং বাড়তে দেখো, আর সাপ্তাহিক রেটিং চ্যালেঞ্জ' },
    body: {
      en: 'After every quiz and Creative zone level the result shows how much your rating moved, and when you reach a new league. A message pops up when you move up the leaderboard. Every Sunday night the 10 learners in each class whose rating grew most that week win a medal. The rating is checked every night against what was really played, to keep the board fair.',
      bn: 'প্রতিটি কুইজ আর সৃজনশীল জগতের ধাপ শেষে দেখা যায় রেটিং কতটা বদলেছে, আর নতুন লিগে উঠলে তা-ও। লিডারবোর্ডে উপরে উঠলে একটি বার্তা আসে। প্রতি রবিবার রাতে নিজের শ্রেণিতে যাদের রেটিং সপ্তাহে সবচেয়ে বেশি বেড়েছে, সেই ১০ জন পদক পায়। বোর্ড ন্যায্য রাখতে প্রতি রাতে রেটিং আসলে খেলার সাথে মিলিয়ে দেখা হয়।',
    },
    to: '/achievements?tab=medals',
  },
  {
    date: '2026-12-19',
    title: { en: 'Always the newest version', bn: 'সবসময় নতুন সংস্করণ' },
    body: {
      en: 'A tab left open now finds out when Khelaghor is updated and shows a notice with an Update button, so no one keeps using an old copy. It never interrupts a quiz: going back home updates it too.',
      bn: 'খোলা রাখা ট্যাব এখন খেলাঘর হালনাগাদ হলে জানতে পারে, আর হালনাগাদ বোতামসহ একটি বার্তা দেখায়, তাই কেউ পুরনো সংস্করণে আটকে থাকে না। কুইজের মাঝে কখনো থামায় না: হোমে ফিরলেও হালনাগাদ হয়ে যায়।',
    },
    to: '/whats-new',
  },
  {
    date: '2026-12-19',
    title: { en: 'Tangram accepts every right answer, with Undo', bn: 'ট্যানগ্রামে যেকোনো সঠিক সমাধান, সাথে ফেরাও' },
    body: {
      en: 'Many shadows can be filled in more than one way, and now every way that fills the shadow counts. Turn and flip each piece the right way yourself, then tap where it goes and it snaps into place. Tap a placed piece or press Undo to take it back. Small, medium and large triangles now show at their true size in the tray.',
      bn: 'অনেক ছায়া একাধিকভাবে পূরণ করা যায়, এখন ছায়া পূরণ হলে যেকোনো সাজানোই সঠিক। প্রতিটি টুকরো নিজে ঘুরিয়ে বা উল্টে ঠিক দিকে আনো, তারপর যেখানে বসবে সেখানে চাপো, সেটি ঠিক জায়গায় বসে যাবে। বসানো টুকরোয় চাপো বা ফেরাও চাপো, টুকরো ফিরে আসবে। ছোট, মাঝারি ও বড় ত্রিভুজ এখন আসল মাপে দেখা যায়।',
    },
    to: '/explore/tangram',
  },
  {
    date: '2026-12-19',
    title: { en: 'Live leaderboard with the Khelaghor Learning Rating', bn: 'খেলাঘর লার্নিং রেটিংসহ লাইভ লিডারবোর্ড' },
    body: {
      en: 'The leaderboard now changes the moment anyone plays. One rating combines textbook learning and the Creative zone, weighted by class, and goes up or down with every answer. Skill is measured with the Glicko-2 rating system and progress with the OECD composite indicator method. Filter by class or place, and sort by rating, stars, XP, streak, medals or quizzes.',
      bn: 'কেউ খেললেই এখন সাথে সাথে লিডারবোর্ড বদলায়। একটি রেটিংয়ে পাঠ্যবই আর সৃজনশীল জগৎ দুটোই আছে, শ্রেণি অনুযায়ী ওজন দিয়ে, আর প্রতিটি উত্তরে রেটিং বাড়ে বা কমে। দক্ষতা মাপা হয় Glicko-2 রেটিং পদ্ধতিতে, অগ্রগতি OECD-এর যৌগিক সূচক পদ্ধতিতে। শ্রেণি বা জায়গা বেছে দেখো, আর রেটিং, তারা, পয়েন্ট, টানা দিন, পদক বা কুইজ দিয়ে সাজাও।',
    },
    to: '/leaderboards',
  },
  {
    date: '2026-12-19',
    title: { en: 'Version 2.0: the full plan is complete', bn: 'সংস্করণ ২.০: পুরো পরিকল্পনা সম্পূর্ণ' },
    body: {
      en: 'All 24 textbooks for Pre-School to Class 5 with a quiz in every lesson, the Creative zone, drawing and achievements, accounts for families and teachers, and the live quiz are finished. From here on, updates improve what is there and add more content.',
      bn: 'প্রাক্‌-প্রাথমিক থেকে পঞ্চম শ্রেণির ২৪টি বই, প্রতিটি পাঠে কুইজ, সৃজনশীল জগৎ, আঁকা ও অর্জন, পরিবার ও শিক্ষকের অ্যাকাউন্ট এবং লাইভ কুইজ সম্পূর্ণ হয়েছে। এখন থেকে হালনাগাদে যা আছে তা আরও ভালো হবে, আর নতুন বিষয়বস্তু যোগ হবে।',
    },
    to: '/',
  },
  {
    date: '2026-12-19',
    title: { en: 'Live quiz: insights, a shared library and easier to use for everyone', bn: 'লাইভ কুইজ: অগ্রগতির বিশ্লেষণ, সবার জন্য লাইব্রেরি ও সহজ ব্যবহার' },
    body: {
      en: 'Teachers see how a class does across games and who needs help, and can share quizzes in a reviewed public library. Clearer colours, screen reader announcements and phone layouts make games easier for every player, and a game stays quick with a few hundred players.',
      bn: 'শিক্ষক কয়েকটি খেলা মিলিয়ে ক্লাসের অগ্রগতি আর কার সাহায্য দরকার দেখতে পান, এবং যাচাই করা সবার লাইব্রেরিতে কুইজ ভাগ করতে পারেন। স্পষ্ট রং, স্ক্রিন রিডারের ঘোষণা ও ফোনের উপযোগী পাতায় সব খেলোয়াড়ের জন্য খেলা সহজ হয়েছে, আর কয়েকশো খেলোয়াড় থাকলেও খেলা দ্রুত চলে।',
    },
    to: '/play',
  },
  {
    date: '2026-12-19',
    title: { en: 'Smarter quiz voice and cleaner Parental Control', bn: 'শ্রেণি অনুযায়ী কুইজের কণ্ঠ ও সহজ অভিভাবক পাতা' },
    body: {
      en: 'Quiz questions read aloud automatically through Class 1 while Class 2 to 5 students use the Listen button whenever they want. Parental Control and Teaching pages now have a cleaner layout with learner dropdowns, toggle switches, and a break-reminder slider.',
      bn: 'প্রথম শ্রেণি পর্যন্ত কুইজের প্রশ্ন নিজে থেকে পড়ে শোনায়, আর দ্বিতীয় থেকে পঞ্চম শ্রেণিতে শুনতে চাইলে সাউন্ড বোতামে চাপ দেওয়া যায়। অভিভাবকের নিয়ন্ত্রণ ও শিক্ষকের ঘর পাতা আরও সাজানো ও সহজ হয়েছে।',
    },
    to: '/parents',
  },
  {
    date: '2026-12-19',
    title: { en: 'Live quiz: Maths, logic, code, presentations and rewards', bn: 'লাইভ কুইজ: গণিত, লজিক, কোড, প্রেজেন্টেশন ও পুরস্কার' },
    body: {
      en: 'Create quizzes with 23 question and slide types (including Maths expressions, Truth tables, Number lines, Code output, Rating, Likert and Brainstorm), presenter mode, badges, player pictures, journey worlds, and a categorized question-type picker.',
      bn: 'গাণিতিক রাশি, সত্যক সারণি, সংখ্যারেখা, কোড, রেটিং, স্লাইড ও ভাবনা ঝড়সহ ২৩ ধরনের প্রশ্ন, প্রেজেন্টার মোড, ব্যাজ, জার্নি ওয়ার্ল্ড এবং বিভাগভিত্তিক প্রশ্ন বাছাই পর্দা যোগ হয়েছে।',
    },
    to: '/play',
  },
  {
    date: '2026-12-18',
    title: { en: 'Creative zone: 120 levels through Class 5', bn: 'সৃজনশীল জগৎ: পঞ্চম শ্রেণি পর্যন্ত ১২০ ধাপ' },
    body: {
      en: 'All five thinking ladders (Sudoku, Chess, Tangram, Symmetry and Mental maths) now run up to 120 levels, adding 60 challenges for Classes 3 to 5 including 9×9 Sudoku, checkmate puzzles, and 7-piece Tangram shadows.',
      bn: 'সুডোকু, দাবা, ট্যানগ্রাম, প্রতিসাম্য ও মানসিক গণিতের প্রতিটি খেলায় এখন ১২০টি ধাপ। তৃতীয় থেকে পঞ্চম শ্রেণির জন্য ৯×৯ সুডোকু, কিস্তিমাত ধাঁধা ও ৭ টুকরোর ছায়া ট্যানগ্রাম যোগ হয়েছে।',
    },
    to: '/explore',
  },
  {
    date: '2026-12-18',
    title: { en: 'All 24 textbooks for Classes 1 to 5', bn: 'প্রথম থেকে পঞ্চম শ্রেণির ২৪টি বই সম্পূর্ণ' },
    body: {
      en: 'Class 3, Class 4 and Class 5 now have all six subjects (Bangla, English, Math, Science, Global Studies and Religion), with chapter quizzes, interactive steps, parent notes, and a page-number jump box inside every book.',
      bn: 'তৃতীয়, চতুর্থ ও পঞ্চম শ্রেণিতে বাংলা, ইংরেজি, গণিত, বিজ্ঞান, বাংলাদেশ ও বিশ্বপরিচয় এবং ইসলাম শিক্ষা সব বই যোগ হয়েছে। প্রতিটি পাঠে কুইজ, ছবি আঁকা, অভিভাবকের নোট ও সরাসরি পৃষ্ঠা নম্বরে যাওয়ার সুবিধা আছে।',
    },
    to: '/books',
  },
  {
    date: '2026-12-17',
    title: { en: 'Race, class goal and class journey', bn: 'দৌড়, ক্লাসের লক্ষ্য আর ক্লাসের অভিযান' },
    body: {
      en: 'Live quizzes can show the leaderboard as a race, set a goal the whole class reaches together, or take the class on a journey map that earns stars at every question.',
      bn: 'লাইভ কুইজে স্কোর তালিকা দৌড় হিসেবে দেখান, পুরো ক্লাসের জন্য একটি লক্ষ্য দিন, বা ক্লাসকে এমন অভিযানে নিন যেখানে প্রতিটি প্রশ্নে তারা মেলে।',
    },
    to: '/teach',
  },
  {
    date: '2026-12-17',
    title: { en: 'Series and bonus marks for live quizzes', bn: 'লাইভ কুইজে সিরিজ আর বোনাস নম্বর' },
    body: {
      en: 'Group the quizzes of a course into a series to see a running total, work out bonus marks and download them, or show the standings full screen.',
      bn: 'একটি কোর্সের কুইজগুলো একটি সিরিজে রাখুন: মোট অবস্থান দেখুন, বোনাস নম্বর হিসাব করে ডাউনলোড করুন, বা বড় পর্দায় দেখান।',
    },
    to: '/teach',
  },
  {
    date: '2026-12-17',
    title: { en: 'Play the live quiz in teams', bn: 'লাইভ কুইজ এখন দলে খেলা যায়' },
    body: {
      en: 'Split the class into 2 to 6 colour teams. Each team scores the average of its players, so small teams can win too.',
      bn: 'ক্লাসকে ২ থেকে ৬টি রঙের দলে ভাগ করুন। দলের স্কোর সদস্যদের গড়, তাই ছোট দলও জিততে পারে।',
    },
    to: '/teach',
  },
  {
    date: '2026-12-17',
    title: { en: 'Long answers in the live quiz', bn: 'লাইভ কুইজে বড় উত্তর' },
    body: {
      en: 'Teachers can now ask a question that players answer in their own words. The teacher reads each answer and marks it right, partly right or not right, and the scores update at once.',
      bn: 'এখন শিক্ষক এমন প্রশ্ন দিতে পারেন যার উত্তর খেলোয়াড়েরা নিজের ভাষায় লেখে। শিক্ষক প্রতিটি উত্তর পড়ে ঠিক, আংশিক বা হয়নি দেন, আর স্কোর সাথে সাথে বদলে যায়।',
    },
    to: '/teach',
  },
  {
    date: '2026-12-17',
    title: { en: 'Real medals and school grades', bn: 'আসল পদক আর স্কুলের গ্রেড' },
    body: {
      en: 'Medals now look like real medals, stickers stay sharp when you tap them, and the Gradebook uses the school letter grades from A+ to F.',
      bn: 'পদকগুলো এখন আসল পদকের মতো, স্টিকারে চাপ দিলে বড় হয়েও ঝকঝকে থাকে, আর গ্রেডবুকে স্কুলের মতো A+ থেকে F পর্যন্ত গ্রেড।',
    },
    to: '/grades',
  },
  {
    date: '2026-12-17',
    title: { en: 'New pictures and My profile', bn: 'নতুন ছবি আর আমার প্রোফাইল' },
    body: {
      en: 'Tap your picture to open your profile. Choose from 48 colourful pictures, or a grown-up can add a photo. The photo is never shown on leaderboards.',
      bn: 'নিজের ছবিতে চাপ দিলে প্রোফাইল খোলে। ৪৮টি রঙিন ছবি থেকে বাছো, অথবা বড়রা একটি নিজের ছবি দিতে পারেন। নিজের ছবি কখনো লিডারবোর্ডে দেখানো হয় না।',
    },
    to: '/profile',
  },
  {
    date: '2026-12-17',
    title: { en: 'Achievements, and classes up to 5', bn: 'অর্জন পাতা, আর পঞ্চম শ্রেণি পর্যন্ত' },
    body: {
      en: 'Stickers and medals now live together on the Achievements page, the home shortcuts are in a clearer order, and a learner can now be in any class up to Class 5.',
      bn: 'স্টিকার আর পদক এখন একসাথে অর্জন পাতায়, হোমের বোতামগুলো আরও সহজ ক্রমে সাজানো, আর শিক্ষার্থী এখন পঞ্চম শ্রেণি পর্যন্ত যেকোনো শ্রেণি বাছতে পারে।',
    },
    to: '/achievements',
  },
  {
    date: '2026-12-17',
    title: { en: 'See where you stand', bn: 'লিডারবোর্ডে নিজের জায়গা দেখো' },
    body: {
      en: 'Leaderboards for this week, this month and all time: for everyone, your country and your district, by subject and by game. Only nicknames and pictures are shown.',
      bn: 'এই সপ্তাহ, এই মাস ও সব সময়ের লিডারবোর্ড: সবার, নিজের দেশের ও জেলার, বিষয় আর খেলা অনুযায়ী। শুধু ডাকনাম আর ছবি দেখানো হয়।',
    },
    to: '/leaderboards',
  },
  {
    date: '2026-12-17',
    title: { en: 'Ratings like chess', bn: 'দাবার মতো রেটিং' },
    body: {
      en: 'Every quiz question and puzzle level now counts towards a rating, and a right answer to a hard question counts more. Find your ratings on the Achievements page, under Medals.',
      bn: 'প্রতিটি কুইজের প্রশ্ন আর খেলার ধাপ এখন রেটিংয়ে যোগ হয়; কঠিন প্রশ্নে ঠিক উত্তর দিলে বেশি বাড়ে। নিজের রেটিং অর্জন পাতার পদক অংশে দেখো।',
    },
    to: '/leaderboards?mode=rating',
  },
  {
    date: '2026-12-17',
    title: { en: 'Weekly challenge medals', bn: 'সাপ্তাহিক চ্যালেঞ্জের পদক' },
    body: {
      en: 'The top 10 of each class by Sunday night win a medal, kept on the Achievements page.',
      bn: 'রবিবার রাতের হিসাবে প্রতিটি শ্রেণির প্রথম ১০ জন একটি পদক পায়, যা অর্জন পাতায় থাকে।',
    },
    to: '/achievements?tab=medals',
  },
  {
    date: '2026-12-16',
    title: { en: 'More room to learn', bn: 'শেখার জন্য আরও জায়গা' },
    body: { en: 'A compact desktop home, developer information and a place to discover the latest features.', bn: 'ডেস্কটপে সাজানো ছোট হোমপেজ, ডেভেলপারের পরিচয় ও নতুন সুবিধার খবর।' },
    to: '/',
  },
  {
    date: '2026-12-16',
    title: { en: 'Five thinking ladders', bn: 'ভাবনার পাঁচটি সিঁড়ি' },
    body: {
      en: 'Explore 60 levels each of Sudoku, chess, tangram, symmetry and mental maths, from Pre-School through Class 2.',
      bn: 'প্রাক্‌-প্রাথমিক থেকে দ্বিতীয় শ্রেণি পর্যন্ত সুডোকু, দাবা, ট্যানগ্রাম, প্রতিসাম্য ও মানসিক গণিতে প্রতিটিতে ৬০টি ধাপ।',
    },
    to: '/explore',
  },
  {
    date: '2026-12-16',
    title: { en: 'Puzzles that fit your phone', bn: 'ফোনের পর্দায় মানানসই ধাঁধা' },
    body: {
      en: 'Boards and controls stay together on phones. Matching tangram triangles can exchange places and turn to fit.',
      bn: 'ফোনে খেলার বোর্ড ও নিয়ন্ত্রণ একসঙ্গে থাকে। একই মাপের ট্যানগ্রাম ত্রিভুজ বদলে বসানো যায়, আর সেগুলো নিজে থেকেই ঘুরে মিলে যায়।',
    },
    to: '/explore/tangram',
  },
  {
    date: '2026-12-16',
    title: { en: 'Celebrate your learning', bn: 'শেখার আনন্দ উদ্‌যাপন' },
    body: { en: 'Tap a sticker or medal for a closer look, and work towards your weekly learning goal.', bn: 'স্টিকার বা পদকে চাপ দিয়ে বড় করে দেখো, আর সপ্তাহের শেখার লক্ষ্য পূরণ করো।' },
    to: '/achievements',
  },
]

/**
 * Releases, newest first. Each version has its notes, newest first; the What's new page groups them by date.
 * For an update, add a note at the top of the newest version. For a new version (2.1 and on: improvements and
 * more content), add a release above this one with its own notes.
 */
export const releases: Release[] = [
  {
    version: '2.0',
    date: '2026-12-19',
    title: { en: 'Everything in the plan', bn: 'পরিকল্পনার সবকিছু' },
    summary: {
      en: 'The rebuilt Khelaghor, finished: textbooks from Pre-School to Class 5, the Creative zone, accounts for families and teachers, and the live quiz.',
      bn: 'নতুন করে গড়া খেলাঘর, সম্পূর্ণ: প্রাক্‌-প্রাথমিক থেকে পঞ্চম শ্রেণির বই, সৃজনশীল জগৎ, পরিবার ও শিক্ষকের অ্যাকাউন্ট এবং লাইভ কুইজ।',
    },
    notes: v2Notes,
  },
  {
    version: '1.0',
    date: '2026-12-14',
    title: { en: 'The first Khelaghor', bn: 'প্রথম খেলাঘর' },
    summary: {
      en: 'Where it started: Bangla, English and Maths learning with voice.',
      bn: 'যেখান থেকে শুরু: কণ্ঠসহ বাংলা, ইংরেজি ও গণিত শেখা।',
    },
    notes: [
      {
        date: '2026-12-14',
        title: { en: 'Bangla, English and Maths with voice', bn: 'কণ্ঠসহ বাংলা, ইংরেজি ও গণিত' },
        body: {
          en: 'Letters, words and numbers to learn by listening and playing, for children aged 1 to 10.',
          bn: '১ থেকে ১০ বছরের শিশুদের জন্য শুনে ও খেলে বর্ণ, শব্দ আর সংখ্যা শেখা।',
        },
        to: '/',
      },
    ],
  },
]
export const currentVersion = releases[0].version
/** The newest date in the newest version: the footer's "Last updated" and the app version in analytics. */
export const releaseDate = [releases[0].date, ...releases[0].notes.map((n) => n.date)].sort().at(-1)!
/** "2.0" in Bangla digits for Bangla. */
export const versionLabel = (v: string, lang: 'bn' | 'en') => (lang === 'bn' ? v.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : v)
/** Notes grouped by date, newest first (notes keep their order within a day). */
export function byDate(notes: ReleaseNote[]) {
  const days: { date: string; notes: ReleaseNote[] }[] = []
  for (const n of [...notes].sort((a, b) => b.date.localeCompare(a.date))) {
    const last = days.at(-1)
    if (last?.date === n.date) last.notes.push(n)
    else days.push({ date: n.date, notes: [n] })
  }
  return days
}
export function formatReleaseDate(date: string, lang: 'bn' | 'en', full = false) {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'long',
    year: 'numeric',
    ...(full ? { day: 'numeric' as const } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}
