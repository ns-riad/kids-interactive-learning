/**
 * The thinking-game ladders. Every ladder currently has 60 levels in class bands of 20 (Pre-school, then
 * Class 1 and Class 2; future bands are reserved through Class 5 in bands.ts). The last level of a band is that class's champion level.
 * A level opens once the one before it has a star, and the first level of every band up to the
 * child's own class is open from the start, so an older child can begin at their class.
 * Best stars per level are kept in the child's normal star record (key "think-<game>-<level>"),
 * so they sync with the account and count for stickers.
 */
import { Calculator, ChessKnight, FlipHorizontal2, Grid3x3, Shapes, type LucideIcon } from 'lucide-react'
import type { KidProgress } from '../lib/progress/ProgressStore'
import type { Bi } from '../lib/types'
import { ACTIVE_BANDS, BANDS, LEVELS, PER_BAND, place } from './bands'
import { chessLevel } from './games/chess'
import { mentalLevel } from './games/mental'
import { sudokuLevel } from './games/sudoku'
import { AXIS_TITLE, symmetryLevel } from './games/symmetry'
import { tangramLevel } from './games/tangram'

export type GameId = 'symmetry' | 'sudoku' | 'mental' | 'tangram' | 'chess'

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
  /** One stage per class band. */
  stages: Stage[]
  /** What a level practises, shown on the level and the ladder. */
  topic: (level: number) => Bi
}

const STAGES: Stage[] = BANDS.slice(0, ACTIVE_BANDS).map((b, i) => ({ from: i * PER_BAND, title: b.title, color: b.color }))

const champ = (level: number, topic: Bi): Bi => {
  const { band, champion } = place(level)
  if (!champion) return topic
  const s = BANDS[band].short
  return { bn: `${s.bn} চ্যাম্পিয়ন`, en: `${s.en} champion` }
}

export const GAMES: ThinkGame[] = [
  {
    id: 'symmetry',
    icon: FlipHorizontal2,
    title: { bn: 'প্রতিসম ছবি আঁকি', en: 'Symmetry drawing' },
    body: { bn: 'আয়নার মতো উল্টো পাশটা রং করি', en: 'Paint the mirror half of a picture' },
    how: { bn: 'দাঁড়ানো আয়না, শোয়ানো আয়না, দুটো আয়না, কোনাকুনি আয়না, শেষে ঘোরানো ছবি।', en: 'A standing mirror, a lying mirror, two mirrors, a diagonal mirror, then half turns.' },
    color: '#8e6cf0',
    levels: LEVELS,
    stages: STAGES,
    topic: (i) => champ(i, AXIS_TITLE[symmetryLevel(i).axis]),
  },
  {
    id: 'sudoku',
    icon: Grid3x3,
    title: { bn: 'ছোট সুডোকু', en: 'Mini sudoku' },
    body: { bn: 'প্রতি সারি, কলাম আর ঘরে সব একবার', en: 'Each row, column and box uses each one once' },
    how: { bn: 'আকার দিয়ে শুরু, তারপর সংখ্যা, ৬×৬ আর শেষে ৯×৯। সূত্র কমতে থাকে।', en: 'Shapes first, then numbers, 6×6 and finally 9×9, with fewer clues each time.' },
    color: '#4aa8ff',
    levels: LEVELS,
    stages: STAGES,
    topic: (i) => champ(i, sudokuLevel(i).topic),
  },
  {
    id: 'mental',
    icon: Calculator,
    title: { bn: 'মনে মনে অঙ্ক', en: 'Mental maths' },
    body: { bn: 'ঘড়ির সাথে ১০টি দ্রুত অঙ্ক', en: 'Ten quick sums against the clock' },
    how: { bn: 'বইয়ের মতো ধাপে ধাপে: ৫-এর মধ্যে যোগ থেকে নামতা, ভগ্নাংশ, ল.সা.গু., দশমিক আর শতকরা।', en: 'Step by step like the books: from adding within 5 to tables, fractions, LCM, decimals and percentages.' },
    color: '#ff8a3d',
    levels: LEVELS,
    stages: STAGES,
    topic: (i) => champ(i, mentalLevel(i).topic),
  },
  {
    id: 'tangram',
    icon: Shapes,
    title: { bn: 'ট্যানগ্রাম', en: 'Tangram' },
    body: { bn: 'সাতটি টুকরো দিয়ে ছায়াটা ভরাই', en: 'Fill the shadow with the seven pieces' },
    how: { bn: 'দুই-তিনটি টুকরো থেকে সাতটি, দাগ মুছে যায়, টুকরো ঘোরাতে হয়।', en: 'From two or three pieces to all seven, the guide lines fade and pieces must be turned.' },
    color: '#3bb273',
    levels: LEVELS,
    stages: STAGES,
    topic: (i) => champ(i, tangramLevel(i).topic),
  },
  {
    id: 'chess',
    icon: ChessKnight,
    title: { bn: 'দাবা শিখি', en: 'Chess steps' },
    body: { bn: 'ঘুঁটির চাল, ধরা আর কিস্তিমাত', en: 'How pieces move, capture and checkmate' },
    how: { bn: 'তারা কুড়িয়ে চাল শিখি, তারপর ঘুঁটি ধরি, নিরাপদ ঘরে চলি, শেষে এক চালে কিস্তিমাত।', en: 'Collect stars to learn the moves, then capture, stay safe and finally checkmate in one.' },
    color: '#d18f00',
    levels: LEVELS,
    stages: STAGES,
    topic: (i) => champ(i, chessLevel(i).topic),
  },
]

export const gameById = (id: string | undefined) => GAMES.find((g) => g.id === id)

export const starKey = (game: GameId, level: number) => `think-${game}-${level}`

export const levelStars = (kid: KidProgress, game: GameId, level: number) => kid.stars[starKey(game, level)] ?? 0

/** The band a child starts in: their class, kept inside the bands we have. */
export const homeBand = (classNo = 0) => Math.max(0, Math.min(ACTIVE_BANDS - 1, classNo))

/** Open: the first level of a band up to the child's class, or the level after one with a star. */
export function isOpen(kid: KidProgress, g: ThinkGame, level: number, classNo = 0, openAll = false) {
  if (level < 0 || level >= g.levels) return false
  if (openAll) return true
  if (level % PER_BAND === 0 && level / PER_BAND <= homeBand(classNo)) return true
  return levelStars(kid, g.id, level - 1) > 0
}

/** The level to play next: the first open one without a star, from the child's own class onwards. */
export function nextLevel(kid: KidProgress, g: ThinkGame, classNo = 0, openAll = false) {
  const from = homeBand(classNo) * PER_BAND
  for (let i = from; i < g.levels; i++) if (!levelStars(kid, g.id, i) && isOpen(kid, g, i, classNo, openAll)) return i
  for (let i = 0; i < from; i++) if (!levelStars(kid, g.id, i) && isOpen(kid, g, i, classNo, openAll)) return i
  return g.levels
}

export const stageOf = (g: ThinkGame, level: number) => [...g.stages].reverse().find((s) => level >= s.from) ?? g.stages[0]

export const isChampion = (level: number) => place(level).champion

export function gameStars(kid: KidProgress, g: ThinkGame) {
  let total = 0
  for (let i = 0; i < g.levels; i++) total += levelStars(kid, g.id, i)
  return total
}

/** Champion levels won (any star on a band's last level). */
export const championsWon = (kid: KidProgress, g: ThinkGame) => BANDS.filter((_, b) => levelStars(kid, g.id, b * PER_BAND + PER_BAND - 1) > 0).length
