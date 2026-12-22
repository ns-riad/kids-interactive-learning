/**
 * The spoken hint above a thinking-game level. Free of React so the voice script
 * (scripts/generate-voices.mjs) can record a clip for every hint.
 */
import { SUDOKU_LEVELS } from './games/sudoku'
import { SYMMETRY_LEVELS } from './games/symmetry'
import type { GameId } from './ladder'

export function instructions(game: GameId, level: number, L: (bn: string, en: string) => string) {
  if (game === 'tangram') return L('টুকরো দিয়ে ছায়াটি পূরণ করো।', 'Fill the shadow with the pieces.')
  if (game === 'chess') return L('ঘুঁটি বেছে একটি ঘরে ছোঁও।', 'Choose a piece, then tap a square.')
  if (game === 'sudoku') {
    const s = SUDOKU_LEVELS[level]
    return s.shapes
      ? L('প্রতিটি সারি, কলাম আর মোটা দাগের ঘরে প্রতিটি আকার একবার করে বসাও। একটা ঘর ছুঁয়ে আকার বেছে নাও।', 'Every row, column and thick box has each shape once. Tap a square, then a shape.')
      : L(
          `প্রতিটি সারি, কলাম আর মোটা দাগের ঘরে ১ থেকে ${s.n === 4 ? '৪' : s.n === 6 ? '৬' : '৯'} প্রতিটি সংখ্যা একবার করে বসাও।`,
          `Every row, column and thick box has each number from 1 to ${s.n} once.`,
        )
  }
  if (game === 'symmetry') {
    const a = SYMMETRY_LEVELS[level].axis
    return a === 'vertical'
      ? L('আয়নার রেখার ডান পাশটা বাম পাশের মতো উল্টো করে রং করো।', 'Paint the right side so it mirrors the left side.')
      : a === 'horizontal'
        ? L('নিচের অংশটা উপরের অংশের আয়নার ছবির মতো রং করো।', 'Paint the bottom half as the mirror image of the top half.')
        : L('দুটো আয়না! বাকি তিন কোনা উপরের বাম কোনার মতো আয়নায় রং করো।', 'Two mirrors! Paint the other three corners as mirror images of the top-left one.')
  }
  return L('ঘড়ি শেষ হওয়ার আগে ১০টি অঙ্কের উত্তর দাও। ৬টি ঠিক হলে পরের ধাপ খুলবে।', 'Answer 10 sums before time runs out. Get 6 right to open the next level.')
}
