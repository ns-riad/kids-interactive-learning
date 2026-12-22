import type { ClassNo } from '../../content/curriculum/types'
import type { Card, Streak } from '../srs'
import type { AgeBand, Lang } from '../types'
import type { RatingState } from '../rating/learner'
import type { ThemeId } from '../themes'

/**
 * Everything the app remembers. Several children can learn on one device; each has a
 * profile and their own progress. It always lives on the device; when a grown-up signs in,
 * lib/cloud/sync.ts copies it to and from their account.
 */

/** Picture ids. The first eight are the original ones, so saved profiles keep their picture. */
export const avatarIds = [
  'cat',
  'dog',
  'rabbit',
  'bird',
  'fish',
  'turtle',
  'squirrel',
  'snail',
  'tiger',
  'lion',
  'panda',
  'fox',
  'koala',
  'bear',
  'unicorn',
  'frog',
  'monkey',
  'penguin',
  'owl',
  'octopus',
  'dolphin',
  'butterfly',
  'elephant',
  'peacock',
  'chick',
  'hamster',
  'deer',
  'cow',
  'horse',
  'zebra',
  'giraffe',
  'hedgehog',
  'sloth',
  'otter',
  'whale',
  'shark',
  'crab',
  'ladybug',
  'bee',
  'parrot',
  'flamingo',
  'swan',
  'dinosaur',
  'trex',
  'dragon',
  'robot',
  'alien',
  'sunflower',
] as const
export type AvatarId = (typeof avatarIds)[number]
export const avatarColors = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#e8a400'] as const

export type Profile = {
  id: string
  /** A first name or nickname only. Never a full name. */
  name: string
  avatar: AvatarId
  color: string
  classNo: ClassNo
  createdAt: number
  /** Optional, set by a grown-up: age in years. */
  age?: number
  /** ISO country code, or "OTHER". Bangladesh when not set. */
  country?: string
  /** A Bangladesh district (English name), when the country is Bangladesh. */
  district?: string
  /**
   * Optional photo chosen by a grown-up: a 256 by 256 WebP or JPEG data URL (about 10 to 30 KB). It syncs with
   * the account and is kept in the registry so the site owner can tell learners with the same name apart.
   * Leaderboards never show it.
   */
  photo?: string
  /** Set by a grown-up in Parental control: leave this learner out of the leaderboards. */
  hideFromBoards?: boolean
  /**
   * Set by a grown-up: live quiz games played on this device may be saved to this learner's progress (the player
   * chooses each time when joining). The live game itself only ever sees the nickname.
   */
  saveLive?: boolean
}

export type LessonResult = {
  /** Best stars (1 to 3). */
  stars: number
  /** Best first-try accuracy, 0..1. */
  best: number
  /** Latest first-try accuracy, 0..1 (used for the grade). */
  last: number
  attempts: number
  /** First time the lesson was finished. */
  doneAt: number
}

/**
 * One Science Lab experiment (docs/plans/science-corner.md, section 8). `best`: Explain questions right on the first
 * try, in the best round, out of `of`. Try at home: `homeAt` when the child started it, `doneAt` when they recorded
 * what happened, `pick` the choice they recorded (an index into the experiment's home choices).
 */
export type SciRecord = { best?: number; of?: number; homeAt?: number; doneAt?: number; pick?: number }

/** A Pre-School game (activity id): rounds played, how many right on the first try, points. */
export type PlayResult = { rounds: number; firstTry: number; xp: number; lastAt: number }

/**
 * One live quiz or homework game the learner played, saved from their own device after the game (newest last).
 * `marked`: questions with marks; `right` and `answered`: of those, right and answered. `badges` are the live
 * quiz badges (`src/play/engine/badges.ts`).
 */
export type LiveResult = {
  id: string
  at: number
  title: string
  mode: 'live' | 'homework'
  score: number
  rank: number
  players: number
  marked: number
  right: number
  answered: number
  badges: { id: string; tier: number; n: number }[]
}
export const LIVE_LIMIT = 200

/** One finished quiz or review, for reports. */
export type QuizLog = { at: number; lessonId: string | null; asked: number; firstTry: number; xp: number }

export type KidProgress = {
  /** Stars per activity or lesson id (sticker book counts these). */
  stars: Record<string, number>
  /** Things seen or done, e.g. "bn-vowels:অ". */
  completed: Record<string, true>
  xp: number
  streak: Streak
  lessons: Record<string, LessonResult>
  /** Spaced-repetition card per quiz item id. */
  cards: Record<string, Card>
  log: QuizLog[]
  /** Pre-School games, per activity id. Missing in progress saved before it existed. */
  play?: Record<string, PlayResult>
  /** Live quiz games saved to this learner (missing until the first one). At most LIVE_LIMIT, newest last. */
  live?: LiveResult[]
  /** Science Lab experiments, by experiment id. Missing until the first one. */
  science?: Record<string, SciRecord>
  /** The Khelaghor Learning Rating's state (src/lib/rating/learner.ts). Missing until worked out the first time. */
  rating?: RatingState
  lastLessonId?: string
  /**
   * When a grown-up last erased this child's progress. Sync drops anything older, so the
   * account's copy cannot bring the old progress back.
   */
  resetAt?: number
}

export type Settings = {
  uiLang: Lang
  theme?: ThemeId
  ageBand: AgeBand | null
  /** Minutes before a gentle "time for a break" screen; 0 = off. */
  breakMinutes: number
  /** Let children open any lesson, not only the next one. */
  openAllLessons: boolean
  /** Open every available Thinking Ladder level on this device. */
  openAllGameLevels: boolean
  /**
   * Read out on their own for Class 2 to 5, the science corner and the thinking games (Pre-School and Class 1
   * always hear them; see src/lib/autoVoice.ts). Missing in older saved data means on.
   */
  autoReadQuiz?: boolean
  autoPlayListening?: boolean
  autoReadScience?: boolean
  autoReadHints?: boolean
}

export type ProgressData = {
  version: 2
  profiles: Profile[]
  activeId: string | null
  kids: Record<string, KidProgress>
  settings: Settings
}

export type QuizResult = { asked: number; firstTry: number; xp: number }

export interface ProgressStore {
  get(): ProgressData
  subscribe(listener: () => void): () => void

  addProfile(p: Omit<Profile, 'id' | 'createdAt'>): string
  updateProfile(id: string, patch: Partial<Omit<Profile, 'id'>>): void
  removeProfile(id: string): void
  setActive(id: string | null): void

  // The following act on the active child.
  addStar(activityId: string, count?: number): void
  markCompleted(itemId: string): void
  /** Record an answer. Only the first try moves the spaced-repetition card. */
  answer(itemId: string, correct: boolean, firstTry: boolean): void
  /** A quiz (lessonId) or a daily review (null) was finished. */
  finishQuiz(lessonId: string | null, result: QuizResult): void
  /** A lesson without a quiz was read to the end. */
  finishReading(lessonId: string): void
  openedLesson(lessonId: string): void
  /** A round of a Pre-School game was solved (firstTry: no wrong pick before). */
  playRound(activityId: string, firstTry: boolean): void
  /** A live quiz game for the given learner (not only the active one). Returns false if it was already saved. */
  addLiveResult(kidId: string, r: LiveResult): boolean
  /** Science Lab: changes the active child's record for one experiment. */
  science(experimentId: string, patch: SciRecord): void
  /** The learning rating of the given learner (src/lib/rating/live.ts keeps it up to date). */
  setRating(kidId: string, r: RatingState): void

  /**
   * Cloud sync: put in learners and progress from the account (already merged with this
   * device's), and take out learners that were deleted elsewhere. Keeps the active child
   * unless that child was removed.
   */
  applyCloud(upsert: { profile: Profile; progress: KidProgress }[], remove: string[]): void

  updateSettings(patch: Partial<Settings>): void
  /** Erase the active child's progress (keeps the profile). */
  resetActive(): void
}

export const emptyKid = (): KidProgress => ({
  stars: {},
  completed: {},
  xp: 0,
  streak: { count: 0, lastDay: null },
  lessons: {},
  cards: {},
  log: [],
})

export const defaultSettings = (): Settings => ({ uiLang: 'bn', theme: 'classic', ageBand: null, breakMinutes: 20, openAllLessons: false, openAllGameLevels: false, autoReadQuiz: true, autoPlayListening: true, autoReadScience: true, autoReadHints: true })

export const emptyProgress = (): ProgressData => ({
  version: 2,
  profiles: [],
  activeId: null,
  kids: {},
  settings: defaultSettings(),
})

export const activeKid = (p: ProgressData): KidProgress => (p.activeId && p.kids[p.activeId]) || EMPTY_KID
export const activeProfile = (p: ProgressData): Profile | undefined => p.profiles.find((x) => x.id === p.activeId)

const EMPTY_KID = emptyKid()

export function totalStars(k: KidProgress) {
  return Object.values(k.stars).reduce((a, b) => a + b, 0)
}
