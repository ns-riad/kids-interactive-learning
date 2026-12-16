/**
 * The thinking-game ladders: each game has numbered levels grouped into stages. A level opens once
 * the one before it has at least one star. Best stars per level are kept in the child's normal
 * star record (key "think-<game>-<level>"), so they sync with the account and count for stickers.
 */
import { Calculator, FlipHorizontal2, Grid3x3, type LucideIcon } from 'lucide-react'
import type { KidProgress } from '../lib/progress/ProgressStore'
import type { Bi } from '../lib/types'
import { MENTAL_LEVELS } from './games/mental'
import { SUDOKU_LEVELS } from './games/sudoku'
import { SYMMETRY_LEVELS } from './games/symmetry'

export type GameId = 'symmetry' | 'sudoku' | 'mental'

export type Stage = { from: number; title: Bi; color: string }

export type ThinkGame = {
  id: GameId
  icon: LucideIcon
  title: Bi
  body: Bi
  /** How the levels get harder, shown on the ladder page. */
  how: Bi
  color: string
  levels: number
  stages: Stage[]
}

export const GAMES: ThinkGame[] = [
  {
    id: 'symmetry',
    icon: FlipHorizontal2,
    title: { bn: 'প্রতিসম ছবি আঁকি', en: 'Symmetry drawing' },
    body: { bn: 'আয়নার মতো উল্টো পাশটা রং করি', en: 'Paint the mirror half of a picture' },
    how: { bn: 'ছবি বড় হয়, রং বাড়ে, আয়না শুয়ে পড়ে, শেষে দুটো আয়না।', en: 'Bigger pictures, more colours, a lying mirror, then two mirrors.' },
    color: '#8e6cf0',
    levels: SYMMETRY_LEVELS.length,
    stages: [
      { from: 0, title: { bn: 'দাঁড়ানো আয়না', en: 'Standing mirror' }, color: '#8e6cf0' },
      { from: 5, title: { bn: 'রঙিন ছবি', en: 'Colourful' }, color: '#4aa8ff' },
      { from: 10, title: { bn: 'শোয়ানো আয়না', en: 'Lying mirror' }, color: '#3bb273' },
      { from: 15, title: { bn: 'চার ভাগ', en: 'Four ways' }, color: '#ff8a3d' },
    ],
  },
  {
    id: 'sudoku',
    icon: Grid3x3,
    title: { bn: 'ছোট সুডোকু', en: 'Mini sudoku' },
    body: { bn: 'প্রতি সারি, কলাম আর ঘরে সব একবার', en: 'Each row, column and box uses each one once' },
    how: { bn: 'আকার দিয়ে শুরু, তারপর সংখ্যা, ৬×৬ আর শেষে ৯×৯। সূত্র কমতে থাকে।', en: 'Shapes first, then numbers, 6×6 and finally 9×9, with fewer clues each time.' },
    color: '#4aa8ff',
    levels: SUDOKU_LEVELS.length,
    stages: [
      { from: 0, title: { bn: 'আকারের ৪×৪', en: 'Shapes 4×4' }, color: '#3bb273' },
      { from: 5, title: { bn: 'সংখ্যার ৪×৪', en: 'Numbers 4×4' }, color: '#4aa8ff' },
      { from: 10, title: { bn: '৬×৬', en: '6×6' }, color: '#8e6cf0' },
      { from: 17, title: { bn: '৯×৯', en: '9×9' }, color: '#e0526b' },
    ],
  },
  {
    id: 'mental',
    icon: Calculator,
    title: { bn: 'মনে মনে অঙ্ক', en: 'Mental maths' },
    body: { bn: 'ঘড়ির সাথে ১০টি দ্রুত অঙ্ক', en: 'Ten quick sums against the clock' },
    how: { bn: '৫-এর মধ্যে যোগ থেকে ১০০ পর্যন্ত, গুণ, ভাগ আর মিশ্র অঙ্ক। সময়ও কমে।', en: 'From adding within 5 to sums up to 100, times tables, division and mixed, with less time.' },
    color: '#ff8a3d',
    levels: MENTAL_LEVELS.length,
    stages: [
      { from: 0, title: { bn: '১০-এর মধ্যে', en: 'Within 10' }, color: '#3bb273' },
      { from: 5, title: { bn: '২০-এর মধ্যে', en: 'Within 20' }, color: '#4aa8ff' },
      { from: 9, title: { bn: '১০০ পর্যন্ত', en: 'Up to 100' }, color: '#8e6cf0' },
      { from: 12, title: { bn: 'গুণ ও ভাগ', en: 'Times and divide' }, color: '#ff8a3d' },
      { from: 17, title: { bn: 'চ্যাম্পিয়ন', en: 'Champion' }, color: '#e0526b' },
    ],
  },
]

export const gameById = (id: string | undefined) => GAMES.find((g) => g.id === id)

export const starKey = (game: GameId, level: number) => `think-${game}-${level}`

export const levelStars = (kid: KidProgress, game: GameId, level: number) => kid.stars[starKey(game, level)] ?? 0

/** The first level without a star (the one to play next); equals `levels` when all are done. */
export function nextLevel(kid: KidProgress, g: ThinkGame) {
  for (let i = 0; i < g.levels; i++) if (!levelStars(kid, g.id, i)) return i
  return g.levels
}

export const isOpen = (kid: KidProgress, g: ThinkGame, level: number) => level === 0 || levelStars(kid, g.id, level - 1) > 0

export const stageOf = (g: ThinkGame, level: number) => [...g.stages].reverse().find((s) => level >= s.from) ?? g.stages[0]

export function gameStars(kid: KidProgress, g: ThinkGame) {
  let total = 0
  for (let i = 0; i < g.levels; i++) total += levelStars(kid, g.id, i)
  return total
}
