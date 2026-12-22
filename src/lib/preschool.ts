/**
 * Pre-School as a class: how far a child is in each early game and the grade for it.
 * Quizzes and games with questions are graded by right-first-time answers; letter, number
 * and rhyme cards count how many were opened. Quiz results live with the lesson results,
 * under "pre:<activity id>".
 */
import { activities, modules, type Activity, type ModuleId } from '../content/activities'
import { banglaConsonants, banglaVowels } from '../content/bangla-alphabet'
import { englishLetters } from '../content/english-alphabet'
import { firstWords } from '../content/first-words'
import { numbers, traceDigits } from '../content/numbers'
import { rhymes } from '../content/rhymes'
import type { KidProgress } from './progress/ProgressStore'
import { gradeFor, type Grade } from './srs'

/**
 * Card activities: the key prefix of their "seen" marks and how many cards there are.
 * `game`: the activity also has a graded game (First words: gallery plus "find the picture").
 */
const cards: Record<string, { prefix: string; total: number; game?: true }> = {
  'bn-vowels': { prefix: 'bn-vowels:', total: banglaVowels.length },
  'bn-consonants': { prefix: 'bn-consonants:', total: banglaConsonants.length },
  'bn-trace': { prefix: 'bn-trace:', total: banglaVowels.length + banglaConsonants.length },
  'bn-numbers': { prefix: 'bn-numbers:', total: numbers.length },
  'math-trace': { prefix: 'math-trace:', total: traceDigits.length },
  'en-letters': { prefix: 'en-letters:', total: englishLetters.length },
  'en-trace': { prefix: 'en-trace:', total: englishLetters.length },
  rhymes: { prefix: 'rhyme:', total: rhymes.length },
  'bn-words': { prefix: 'bn-words:', total: firstWords.length, game: true },
  'en-words': { prefix: 'en-words:', total: firstWords.length, game: true },
}

export type ActivityGrade = {
  activity: Activity
  /** Questions answered: rounds of a game, or questions of all quiz runs. 0 for cards. */
  rounds: number
  /** Quiz runs finished (quizzes only). */
  quizzes: number
  firstTry: number
  /** Right first time, 0..1, or null when no round was played. */
  share: number | null
  grade: Grade | null
  points: number
  stars: number
  /** Cards opened and how many there are (card activities only). */
  seen: number | null
  total: number | null
  tried: boolean
}

export function activityGrade(kid: KidProgress, a: Activity): ActivityGrade {
  if (a.quiz) {
    const runs = kid.log.filter((l) => l.lessonId === `pre:${a.id}` && l.asked > 0)
    const rounds = runs.reduce((n, l) => n + l.asked, 0)
    const firstTry = runs.reduce((n, l) => n + l.firstTry, 0)
    const share = rounds ? firstTry / rounds : null
    return {
      activity: a,
      rounds,
      quizzes: runs.length,
      firstTry,
      share,
      grade: share === null ? null : gradeFor(share),
      points: runs.reduce((n, l) => n + l.xp, 0),
      stars: kid.lessons[`pre:${a.id}`]?.stars ?? 0,
      seen: null,
      total: null,
      tried: runs.length > 0,
    }
  }
  const p = kid.play?.[a.id]
  const c = cards[a.id]
  const seen = c ? Object.keys(kid.completed).filter((k) => k.startsWith(c.prefix)).length : null
  const rounds = p?.rounds ?? 0
  const share = rounds ? p!.firstTry / rounds : null
  const stars = kid.stars[a.id] ?? 0
  return {
    activity: a,
    rounds,
    quizzes: 0,
    firstTry: p?.firstTry ?? 0,
    share,
    grade: share === null ? null : gradeFor(share),
    points: p?.xp ?? 0,
    stars,
    seen,
    total: c?.total ?? null,
    tried: rounds > 0 || (seen ?? 0) > 0 || stars > 0,
  }
}

export type PreschoolGrade = {
  modules: { id: ModuleId; rows: ActivityGrade[] }[]
  tried: number
  total: number
  /** Right first time over all games, or null before any game. */
  average: number | null
  grade: Grade | null
  points: number
  rounds: number
  firstTry: number
}

export function preschoolGrade(kid: KidProgress): PreschoolGrade {
  const rows = activities.map((a) => activityGrade(kid, a))
  const rounds = rows.reduce((n, r) => n + r.rounds, 0)
  const firstTry = rows.reduce((n, r) => n + r.firstTry, 0)
  const average = rounds ? firstTry / rounds : null
  return {
    modules: modules.map((m) => ({ id: m.id, rows: rows.filter((r) => r.activity.module === m.id) })),
    tried: rows.filter((r) => r.tried).length,
    total: rows.length,
    average,
    grade: average === null ? null : gradeFor(average),
    points: rows.reduce((n, r) => n + r.points, 0),
    rounds,
    firstTry,
  }
}

/** Solved rounds after which a question game counts as fully played on the home cards. */
export const GAME_GOAL = 10

/**
 * How far one activity is, 0..1: cards opened, quiz stars out of 3, or solved rounds out of GAME_GOAL.
 * Cards with a game (First words) count both halves: cards opened and game rounds.
 */
export function activityShare(g: ActivityGrade) {
  if (g.activity.quiz) return g.stars / 3
  const game = Math.min(g.rounds, GAME_GOAL) / GAME_GOAL
  if (g.total) {
    const opened = (g.seen ?? 0) / g.total
    return cards[g.activity.id]?.game ? (opened + game) / 2 : opened
  }
  return game
}

/**
 * Progress of one Pre-School subject for its home card. The bar is the average of its
 * activities. A subject with one card activity (Rhymes) counts its cards ("3/8 rhymes");
 * the others count activities started ("2/6 activities").
 */
export function moduleProgress(kid: KidProgress, moduleId: ModuleId) {
  const rows = activities.filter((a) => a.module === moduleId).map((a) => activityGrade(kid, a))
  const share = rows.length ? rows.reduce((n, r) => n + activityShare(r), 0) / rows.length : 0
  // Rhymes: one card activity (plus its quiz) is counted by its cards.
  const games = rows.filter((r) => !r.activity.quiz)
  const only = games.length === 1 && games[0].total ? games[0] : null
  return only
    ? { share, done: only.seen ?? 0, total: only.total!, unit: 'cards' as const }
    : { share, done: rows.filter((r) => r.tried).length, total: rows.length, unit: 'activities' as const }
}
