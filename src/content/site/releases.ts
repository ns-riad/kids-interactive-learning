import type { Bi } from '../../lib/types'

// Update this date and the family-facing notes together when shipping a release.
// Bundled metadata keeps the date accurate for the version available offline.
export const releaseDate = '2026-12-17'
export const developer = {
  name: { en: 'Md Nazmus Shakib Riad', bn: 'মোঃ নাজমুস সাকিব রিয়াদ' } as Bi,
  website: 'https://ns-riad.github.io/',
  email: 'mdnazmus.shakib.cse@gmail.com',
}
export const releaseNotes: { date: string; title: Bi; body: Bi; to: string }[] = [
  {
    date: releaseDate,
    title: { en: 'Race, class goal and class journey', bn: 'দৌড়, ক্লাসের লক্ষ্য আর ক্লাসের অভিযান' },
    body: {
      en: 'Live quizzes can show the leaderboard as a race, set a goal the whole class reaches together, or take the class on a journey map that earns stars at every question.',
      bn: 'লাইভ কুইজে স্কোর তালিকা দৌড় হিসেবে দেখান, পুরো ক্লাসের জন্য একটি লক্ষ্য দিন, বা ক্লাসকে এমন অভিযানে নিন যেখানে প্রতিটি প্রশ্নে তারা মেলে।',
    },
    to: '/teach',
  },
  {
    date: releaseDate,
    title: { en: 'Series and bonus marks for live quizzes', bn: 'লাইভ কুইজে সিরিজ আর বোনাস নম্বর' },
    body: {
      en: 'Group the quizzes of a course into a series to see a running total, work out bonus marks and download them, or show the standings full screen.',
      bn: 'একটি কোর্সের কুইজগুলো একটি সিরিজে রাখুন: মোট অবস্থান দেখুন, বোনাস নম্বর হিসাব করে ডাউনলোড করুন, বা বড় পর্দায় দেখান।',
    },
    to: '/teach',
  },
  {
    date: releaseDate,
    title: { en: 'Play the live quiz in teams', bn: 'লাইভ কুইজ এখন দলে খেলা যায়' },
    body: {
      en: 'Split the class into 2 to 6 colour teams. Each team scores the average of its players, so small teams can win too.',
      bn: 'ক্লাসকে ২ থেকে ৬টি রঙের দলে ভাগ করুন। দলের স্কোর সদস্যদের গড়, তাই ছোট দলও জিততে পারে।',
    },
    to: '/teach',
  },
  {
    date: releaseDate,
    title: { en: 'Long answers in the live quiz', bn: 'লাইভ কুইজে বড় উত্তর' },
    body: {
      en: 'Teachers can now ask a question that players answer in their own words. The teacher reads each answer and marks it right, partly right or not right, and the scores update at once.',
      bn: 'এখন শিক্ষক এমন প্রশ্ন দিতে পারেন যার উত্তর খেলোয়াড়েরা নিজের ভাষায় লেখে। শিক্ষক প্রতিটি উত্তর পড়ে ঠিক, আংশিক বা হয়নি দেন, আর স্কোর সাথে সাথে বদলে যায়।',
    },
    to: '/teach',
  },
  {
    date: releaseDate,
    title: { en: 'Real medals and school grades', bn: 'আসল পদক আর স্কুলের গ্রেড' },
    body: {
      en: 'Medals now look like real medals, stickers stay sharp when you tap them, and the Gradebook uses the school letter grades from A+ to F.',
      bn: 'পদকগুলো এখন আসল পদকের মতো, স্টিকারে চাপ দিলে বড় হয়েও ঝকঝকে থাকে, আর গ্রেডবুকে স্কুলের মতো A+ থেকে F পর্যন্ত গ্রেড।',
    },
    to: '/grades',
  },
  {
    date: releaseDate,
    title: { en: 'New pictures and My profile', bn: 'নতুন ছবি আর আমার প্রোফাইল' },
    body: {
      en: 'Tap your picture to open your profile. Choose from 48 colourful pictures, or a grown-up can add a photo. The photo is never shown on leaderboards.',
      bn: 'নিজের ছবিতে চাপ দিলে প্রোফাইল খোলে। ৪৮টি রঙিন ছবি থেকে বাছো, অথবা বড়রা একটি নিজের ছবি দিতে পারেন। নিজের ছবি কখনো লিডারবোর্ডে দেখানো হয় না।',
    },
    to: '/profile',
  },
  {
    date: releaseDate,
    title: { en: 'Achievements, and classes up to 5', bn: 'অর্জন পাতা, আর পঞ্চম শ্রেণি পর্যন্ত' },
    body: {
      en: 'Stickers and medals now live together on the Achievements page, the home shortcuts are in a clearer order, and a learner can now be in any class up to Class 5.',
      bn: 'স্টিকার আর পদক এখন একসাথে অর্জন পাতায়, হোমের বোতামগুলো আরও সহজ ক্রমে সাজানো, আর শিক্ষার্থী এখন পঞ্চম শ্রেণি পর্যন্ত যেকোনো শ্রেণি বাছতে পারে।',
    },
    to: '/achievements',
  },
  {
    date: releaseDate,
    title: { en: 'See where you stand', bn: 'লিডারবোর্ডে নিজের জায়গা দেখো' },
    body: {
      en: 'Leaderboards for this week, this month and all time: for everyone, your country and your district, by subject and by game. Only nicknames and pictures are shown.',
      bn: 'এই সপ্তাহ, এই মাস ও সব সময়ের লিডারবোর্ড: সবার, নিজের দেশের ও জেলার, বিষয় আর খেলা অনুযায়ী। শুধু ডাকনাম আর ছবি দেখানো হয়।',
    },
    to: '/leaderboards',
  },
  {
    date: releaseDate,
    title: { en: 'Ratings like chess', bn: 'দাবার মতো রেটিং' },
    body: {
      en: 'Every quiz question and puzzle level now counts towards a rating, and a right answer to a hard question counts more. Find your ratings on the Achievements page, under Medals.',
      bn: 'প্রতিটি কুইজের প্রশ্ন আর খেলার ধাপ এখন রেটিংয়ে যোগ হয়; কঠিন প্রশ্নে ঠিক উত্তর দিলে বেশি বাড়ে। নিজের রেটিং অর্জন পাতার পদক অংশে দেখো।',
    },
    to: '/leaderboards?mode=rating',
  },
  {
    date: releaseDate,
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
export function formatReleaseDate(date: string, lang: 'bn' | 'en', full = false) {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'long',
    year: 'numeric',
    ...(full ? { day: 'numeric' as const } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}
