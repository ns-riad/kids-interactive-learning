/**
 * Fixed sentences the app speaks (game prompts and the like). EDIT HERE.
 * Each one can have a recorded clip: public/audio/<lang>/phrase-<id>.mp3
 * (npm run voices creates them; see scripts/generate-voices.mjs).
 */
import type { Bi } from '../lib/types'

export const shapeNames = {
  circle: { bn: 'বৃত্ত', en: 'circle' },
  square: { bn: 'বর্গ', en: 'square' },
  triangle: { bn: 'ত্রিভুজ', en: 'triangle' },
  rectangle: { bn: 'আয়ত', en: 'rectangle' },
  star: { bn: 'তারা', en: 'star' },
  heart: { bn: 'হার্ট', en: 'heart' },
  oval: { bn: 'ডিম্বাকার', en: 'oval' },
  diamond: { bn: 'রম্বস', en: 'diamond' },
} satisfies Record<string, Bi>
export type ShapeId = keyof typeof shapeNames

const shapePrompts = Object.fromEntries(
  Object.entries(shapeNames).map(([id, n]) => [`shape-${id}`, { bn: `${n.bn} কোনটি?`, en: `Find the ${n.en}.` }]),
) as Record<`shape-${ShapeId}`, Bi>

export const phrases = {
  count: { bn: 'কয়টি আছে? গুনে দেখো।', en: 'How many are there? Let’s count.' },
  patternNext: { bn: 'এরপর কোনটি আসবে?', en: 'What comes next?' },
  oddOne: { bn: 'কোনটি বাকিগুলোর থেকে আলাদা?', en: 'Which one is different?' },
  numberNext: { bn: 'এরপর কোন সংখ্যা আসবে?', en: 'Which number comes next?' },
  missingNumber: { bn: 'কোন সংখ্যা বসালে মিলবে?', en: 'Which number makes it true?' },
  balance: { bn: 'একটির দাম কত?', en: 'What is one worth?' },
  great: { bn: 'দারুণ!', en: 'Great!' },
  breakTime: { bn: 'একটু বিশ্রাম নাও!', en: 'Time for a little break!' },
  soundTest: { bn: 'আমি বাঘু। তুমি কি আমাকে শুনতে পাচ্ছো?', en: 'Hello! Can you hear me?' },
  ...shapePrompts,
} satisfies Record<string, Bi>

export type PhraseId = keyof typeof phrases
