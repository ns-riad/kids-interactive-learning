/**
 * Live quiz ("Khelaghor Live") data types. One question model is shared by the editor, the
 * host screen, the player screen, scoring and reports.
 *
 * A question exists in two forms:
 *   - `Question` (full, with the right answers) is saved in the teacher's quiz and never shown to players;
 *   - `PublicQuestion` (no answers) is what a running game shows; the answers go to a key only the host can read.
 */
import type { Choice, Say } from '../../content/curriculum/types'

import type { ExprMode } from './expr'
import type { TruthMode } from './truth'
import type { CodeLang, CodeMode } from './code'
import type { NumLine, PublicLine } from './numline'

export type QType =
  | 'quiz'
  | 'multi'
  | 'truefalse'
  | 'type'
  | 'slider'
  | 'order'
  | 'poll'
  | 'wordcloud'
  | 'blanks'
  | 'number'
  | 'match'
  | 'classify'
  | 'pin'
  | 'audio'
  | 'open'
  | 'expr'
  | 'truth'
  | 'numline'
  | 'code'
  | 'slide'
  | 'rating'
  | 'likert'
  | 'brainstorm'

/** Slides are shown, not answered: the host moves on from them without a reveal. */
export const isSlide = (q: { type: QType }) => q.type === 'slide'

/** Question types that give points. Polls and word clouds only collect opinions. */
export const SCORED: Record<QType, boolean> = {
  quiz: true,
  multi: true,
  truefalse: true,
  type: true,
  slider: true,
  order: true,
  poll: false,
  wordcloud: false,
  blanks: true,
  number: true,
  match: true,
  classify: true,
  pin: true,
  audio: true,
  open: true,
  expr: true,
  truth: true,
  numline: true,
  code: true,
  slide: false,
  rating: false,
  likert: false,
  brainstorm: false,
}

/** What a slide is for (Phase 8). example: a worked example whose steps the presenter shows one by one. */
export type SlideKind = 'info' | 'story' | 'example' | 'discussion'
export const SLIDE_KINDS: SlideKind[] = ['info', 'story', 'example', 'discussion']
export type Slide = { kind: SlideKind; body?: string; steps?: string[] }

/** rating: a scale from 1 to max (3 to 10), with optional words for the two ends. */
export type Scale = { max: number; low?: string; high?: string }

/** A game's own look (Phase 8): a name, an accent colour (BRAND_COLORS index) and an optional small logo. */
export type Brand = { name: string; color: number; logo?: string }

/** A point on a picture, in percent of its width (x) and height (y), with a radius in percent of the width. */
export type Spot = { x: number; y: number; r: number }

export type PointsMode = 'standard' | 'double' | 'none' | 'custom'

/** An answer option: text and/or a picture (emoji or a textbook crop). */
export type Option = Choice

export type Question = {
  id: string
  type: QType
  prompt: string
  /** Something to look at with the question (a picture or a big word). */
  show?: Choice
  /** Read aloud with the Listen button. */
  say?: Say
  /**
   * quiz, multi, poll, audio: the options. order: the options in the RIGHT order. truefalse: ignored.
   * match: the left side of each pair. classify: the items to sort.
   */
  options: Option[]
  /**
   * quiz, audio: one or more accepted options. multi: exactly the options to pick. truefalse: [0] true or [1] false.
   * classify: the group of each item.
   */
  correct: number[]
  /** type: accepted answers (case and spaces are ignored). */
  accepted: string[]
  /** slider: range, step, right value and how far off still counts. */
  slider?: { min: number; max: number; step: number; answer: number; margin: number }
  /** blanks: the text with each missing word in square brackets, e.g. "The [sun|Sun] rises in the [east]." */
  cloze?: string
  /** number: the right value, how far off still counts, and an optional unit shown next to the box. */
  number?: { answer: number; tolerance: number; unit?: string }
  /** match: the right side of each pair (pairs[i] goes with options[i]). */
  pairs?: Option[]
  /** classify: the group names (2 to 4). */
  groups?: string[]
  /** pin: an uploaded picture (a small JPEG data URL), else the emoji or book picture in `show`. */
  image?: string
  /** pin: where on the picture the right spot is. */
  target?: Spot
  /** Seconds to answer; null = no limit (no speed bonus then). */
  time: number | null
  points: PointsMode
  customPoints?: number
  explanation?: string
  hint?: string
  /** open: what a good answer says, for the teacher marking it (never shown to players). */
  guide?: string
  /** expr: how typed expressions are compared with the accepted answer (see engine/expr.ts). */
  exprMode?: ExprMode
  /**
   * truth: fill (players fill in the outputs) or write (players write an expression for the table), and whether
   * the expression is kept from players in fill mode (when a circuit picture says what to work out). The
   * expression is accepted[0].
   */
  truth?: { mode: TruthMode; hideExpr?: boolean }
  /** numline: the line, the right value and how far off still counts (see engine/numline.ts). */
  line?: NumLine
  /**
   * code: the program, its language and the task: output (players type what it prints; accepted holds the output)
   * or line (players write the left-out line `line`, counted from 0; accepted holds other lines that also count).
   */
  code?: { lang: CodeLang; src: string; mode: CodeMode; line?: number }
  /** slide: its kind, text and (for a worked example) the steps. The title is the prompt. */
  slide?: Slide
  /** rating: the scale. */
  scale?: Scale
  /** Speaker notes for the presenter; kept with the answers, never shown to players. */
  notes?: string
  /** Where the question came from in the academy's books, for traceability. */
  source?: { itemId?: string; lessonId?: string }
}

export type ScoringMode = 'speed' | 'accuracy'

export type QuizSettings = {
  /** Default seconds for new questions. */
  defaultTime: number
  scoring: ScoringMode
  /** Partial credit for multi-select, ordering and slider answers. */
  partial: boolean
  /** Points taken away for a wrong answer, as a share of the question's points (0 = none). */
  negative: number
  /** Bonus for answering several in a row correctly. */
  streak: boolean
  randomQuestions: boolean
  randomAnswers: boolean
  /** Play only this many questions, picked at random (0 = all). */
  pool: number
  /** Percent needed to pass (0 = no pass mark). */
  passPercent: number
}

export const defaultSettings: QuizSettings = {
  defaultTime: 20,
  scoring: 'speed',
  partial: true,
  negative: 0,
  streak: false,
  randomQuestions: false,
  randomAnswers: false,
  pool: 0,
  passPercent: 0,
}

export type QuizStatus = 'draft' | 'published'

/** A teacher's saved quiz (Firestore: quizzes/{id}). */
export type QuizDoc = {
  id: string
  ownerUid: string
  ownerName: string
  title: string
  description: string
  folder: string
  status: QuizStatus
  lang: 'bn' | 'en'
  settings: QuizSettings
  questions: Question[]
  createdAt: number
  updatedAt: number
  version: number
}

// ---------- running games ----------

/** What players see of a question: no right answers. Order questions show options shuffled. */
export type PublicQuestion = Omit<Question, 'correct' | 'accepted' | 'slider' | 'explanation' | 'cloze' | 'number' | 'pairs' | 'target' | 'guide' | 'line' | 'code' | 'notes'> & {
  slider?: { min: number; max: number; step: number }
  /** blanks: the text around the blanks (one more piece than blanks). */
  segments?: string[]
  /** number: the unit shown next to the box. */
  unit?: string
  /** match: the right side, mixed up. */
  right?: Option[]
  /** truth: the inputs; in fill mode the expression (unless hidden); in write mode the output column ("0110..."). */
  table?: { mode: TruthMode; vars: string[]; expr?: string; out?: string }
  /** numline: the line without its answer. */
  line?: PublicLine
  /** code: the program; in line mode the left-out line is empty (only its indentation is kept). */
  code?: { lang: CodeLang; src: string; mode: CodeMode; line?: number }
}

/** The right answers of one question, kept where only the host can read them. */
export type KeyEntry = {
  /** match: for each left item, the right item (as shown) that goes with it. classify: the group of each item as shown. */
  correct: number[]
  accepted: string[]
  slider?: { answer: number; margin: number }
  /** blanks: accepted words per blank (Firestore cannot store a list of lists, hence the objects). */
  blanks?: { a: string[] }[]
  number?: { answer: number; tolerance: number }
  target?: Spot
  explanation?: string
  /** open: the marking guide. */
  guide?: string
  /** The presenter's speaker notes. */
  notes?: string
  /** expr: boolean (same truth table) or algebra (same values). */
  exprMode?: ExprMode
  /** truth: the right output column ("0110..."), one digit per row. */
  table?: string
  /**
   * open: the teacher's mark for each player who answered (1 right, 0.5 partly right, 0 not right).
   * Kept apart in games/{id}/secret/marks and attached when the keys are read. No entry = not marked yet.
   */
  marks?: Record<string, number>
}

/**
 * An answer as sent by a player. open: the player's own words (at most OPEN_LEN letters). blanks: a word per blank. match: the right item picked for each left item.
 * classify: the group picked for each item. pin: [x, y] in percent.
 */
export type AnswerValue = number | number[] | string | string[]

/** live: the host runs the questions for everyone. homework: open for a set time, each player at their own pace. */
export type GameMode = 'live' | 'homework'

/** How long a homework link stays open, in hours. */
export const HOMEWORK_HOURS = [1, 24, 72, 168] as const

export type IdentityMode = 'generated' | 'nickname' | 'studentId'

export type GameSettings = {
  /** Anyone with the PIN may join without an account. */
  guests: boolean
  identity: IdentityMode
  /** Extra field players fill in, e.g. "Roll number" (empty = none). */
  customField: string
  /** New players wait until the host lets them in. */
  approve: boolean
  /** Players may join after the game has started. */
  lateJoin: boolean
  /** Go on to the next step by itself after a few seconds. */
  autoAdvance: boolean
  /** Show the leaderboard between questions. */
  leaderboard: boolean
  /** Lock a question as soon as everyone has answered. */
  lockWhenAllAnswered: boolean
  /** Team mode: number of teams (2 to 6), or 0 for everyone on their own. */
  teams: number
  /** Show the leaderboard as a race: a vehicle per player (or team) driving towards the finish line. */
  race: boolean
  /** Cooperative mode: a class goal in percent of the best possible score (0 = none). */
  goal: number
  /** Adventure mode: a class journey map with a stop per question, shown after each question and at the end. */
  journey: boolean
  /** The look of the class journey map (missing = meadow). */
  world?: JourneyWorld
  /** The game's own name, colour and logo on every screen (missing = the site's look). */
  brand?: Brand
}

/** Themes for the class journey map. */
export type JourneyWorld = 'meadow' | 'ocean' | 'space' | 'city'
export const JOURNEY_WORLDS: JourneyWorld[] = ['meadow', 'ocean', 'space', 'city']

export const defaultGameSettings: GameSettings = {
  guests: true,
  identity: 'generated',
  customField: '',
  approve: false,
  lateJoin: true,
  autoAdvance: false,
  leaderboard: true,
  lockWhenAllAnswered: true,
  teams: 0,
  race: false,
  goal: 0,
  journey: false,
}

export type Phase = 'lobby' | 'countdown' | 'question' | 'paused' | 'locked' | 'reveal' | 'leaderboard' | 'ended'

/**
 * The live state. Time is measured on the server: `anchor` is a server time and `leftMs` the time
 * left at that moment, so the deadline is anchor + leftMs. `usedMs` is the answering time already
 * used before `anchor` (it grows when the host pauses or adds time).
 */
export type GameState = {
  phase: Phase
  q: number
  /** Server time in ms when the current timing started (question start, resume or extra time). */
  anchor: number | null
  leftMs: number | null
  usedMs: number
  /** A worked-example slide: how many of its steps are shown (missing = only the first). */
  step?: number
}

/** Time line of one played question, written by the host when it locks. */
export type QuestionLog = { q: number; startedAt: number; endedAt: number; limitMs: number | null; skipped: boolean }

/** What the host reveals after a question: the right answer and how people answered. */
export type Reveal = {
  q: number
  correct: number[]
  accepted: string[]
  sliderAnswer?: number
  explanation?: string
  /** quiz/multi/truefalse/poll/audio: count per option. Other scored types: count of fully right. */
  counts: number[]
  answered: number
  words?: { text: string; n: number }[]
  blanks?: { a: string[] }[]
  number?: { answer: number; tolerance: number }
  target?: Spot
  /** pin: where players put their pins (at most 200). */
  pins?: { x: number; y: number }[]
  /** numline: where players placed their points (at most 200). */
  placed?: number[]
  /** truth: the right output column. */
  table?: string
  /** match, classify, blanks, truth (fill): share right (0 to 100) per pair, item, blank or row. */
  parts?: number[]
  /** rating, likert: the average answer (rating 1 to max, likert 1 to 5). counts holds the answers per point. */
  average?: number
  /** brainstorm: the ideas sent, alike ones counted together (at most 60). */
  ideas?: { text: string; n: number }[]
}

export type Player = {
  uid: string
  nickname: string
  studentId: string
  custom: string
  joinedAt: number
  approved: boolean
  removed: boolean
  /** Team mode: the player's team (0 to teams - 1). */
  team?: number
  /** Picture as "icon.colour.frame" (engine/avatar.ts); missing = one picked from the uid. */
  avatar?: string
}

export type Answer = {
  uid: string
  q: number
  value: AnswerValue
  /** Server time when the answer arrived (checked by the security rules). */
  at: number
  /** Copies of the game's timing at that moment (checked by the security rules). */
  anchor: number
  usedMs: number
}
