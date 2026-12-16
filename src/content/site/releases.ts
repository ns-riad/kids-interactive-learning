import type { Bi } from '../../lib/types'

// Update this date and the family-facing notes together when shipping a release.
// Bundled metadata keeps the date accurate for the version available offline.
export const releaseDate = '2026-12-16'
export const developer = {
  name: { en: 'Md Nazmus Shakib Riad', bn: 'মোঃ নাজমুস সাকিব রিয়াদ' } as Bi,
  website: 'https://ns-riad.github.io/',
  email: 'mdnazmus.shakib.cse@gmail.com',
}
export const releaseNotes: { date: string; title: Bi; body: Bi; to: string }[] = [
  {
    date: releaseDate,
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
    to: '/stickers',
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
