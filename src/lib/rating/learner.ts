/**
 * A learner's Khelaghor Learning Rating (docs/plans/learning-rating.md): the state kept in their progress, how
 * one answer, level or Pre-School round moves it, how a learner with history but no rating yet gets one, and
 * the snapshot shown on the live leaderboard. No Firebase here; the arithmetic is in engine.mjs.
 */
import { achievements, tierOf } from '../../content/achievements'
import type { ClassNo } from '../../content/curriculum/types'
import { GAMES } from '../../thinking/ladder'
import { ACTIVE_BANDS, place } from '../../thinking/bands'
import type { KidProgress, Profile } from '../progress/ProgressStore'
import { currentStreak, dayKey, MASTERED_BOX } from '../srs'
import { combine, CREATIVE, effort, LEVEL_SCORE, newBranch, opponent, play, TEXTBOOK, type Branch, type Difficulty, type Game } from './engine.mjs'

export type RatingState = {
  v: 1
  /** Textbook branch (quiz questions and Pre-School rounds) and Creative zone branch (levels). */
  t: Branch
  c: Branch
  /** Days with learning (local day keys), newest last, at most KEEP_DAYS. */
  days: string[]
  /** The overall rating at the start of the day, for the "today" change. */
  d0?: { day: string; rating: number }
}
const KEEP_DAYS = 40

export const emptyRating = (): RatingState => ({ v: 1, t: newBranch(), c: newBranch(), days: [] })
const games = (b: Branch) => b.n

/** The state that saw more games wins (two devices); on a tie, the newer one. */
export function mergeRating(a: RatingState | undefined, b: RatingState | undefined): RatingState | undefined {
  if (!a) return b
  if (!b) return a
  const na = games(a.t) + games(a.c)
  const nb = games(b.t) + games(b.c)
  if (na !== nb) return na > nb ? a : b
  return Math.max(a.t.at, a.c.at) >= Math.max(b.t.at, b.c.at) ? a : b
}

const withDay = (days: string[], at: number) => {
  const d = dayKey(at)
  return days.at(-1) === d ? days : [...days.filter((x) => x !== d), d].slice(-KEEP_DAYS)
}

/** One first-try answer to a quiz question. */
export function rateAnswer(s: RatingState, itemId: string, correct: boolean, at: number, diff?: Difficulty | null): RatingState {
  const o = opponent(itemId, diff)
  return { ...s, t: play(s.t, [{ ...o, s: correct ? 1 : 0 }], at), days: withDay(s.days, at) }
}

/** One Pre-School round (first try right is a win). */
export function rateRound(s: RatingState, activityId: string, firstTry: boolean, at: number): RatingState {
  const o = opponent(`ps:${activityId}`)
  return { ...s, t: play(s.t, [{ ...o, s: firstTry ? 1 : 0 }], at), days: withDay(s.days, at) }
}

/** One Creative zone level finished with 0 to 3 stars. */
export function rateLevel(s: RatingState, game: string, level: number, stars: number, at: number, diff?: Difficulty | null): RatingState {
  const o = opponent(`lv:${game}:${level}`, diff)
  const score = LEVEL_SCORE[Math.max(0, Math.min(3, Math.round(stars)))]
  return { ...s, c: play(s.c, [{ ...o, s: score }], at), days: withDay(s.days, at) }
}

/** Days with learning that the progress already shows (quizzes, lessons, live games). */
function historyDays(k: KidProgress): string[] {
  const at = [...k.log.map((l) => l.at), ...Object.values(k.lessons).map((l) => l.doneAt), ...(k.live ?? []).map((g) => g.at), ...Object.values(k.play ?? {}).map((p) => p.lastAt)]
  return [...new Set(at.filter((t) => t > 0).map(dayKey))].sort().slice(-KEEP_DAYS)
}

/**
 * A rating for a learner who has history but no rating yet (everyone, the first time this version runs, and
 * after a backup is restored). All of the history is rated as one Glicko-2 rating period: per question, the
 * first tries that were right are wins and the misses (lapses) are losses; per level, its best stars.
 */
export function bootstrap(k: KidProgress, at: number, diff?: Difficulty | null): RatingState {
  const tGames: Game[] = []
  for (const [id, c] of Object.entries(k.cards)) {
    const o = opponent(id, diff)
    const wins = Math.max(0, c.seen - c.lapses)
    for (let i = 0; i < c.lapses; i++) tGames.push({ ...o, s: 0 })
    for (let i = 0; i < wins; i++) tGames.push({ ...o, s: 1 })
  }
  for (const [id, p] of Object.entries(k.play ?? {})) {
    const o = opponent(`ps:${id}`)
    for (let i = 0; i < p.firstTry; i++) tGames.push({ ...o, s: 1 })
    for (let i = 0; i < p.rounds - p.firstTry; i++) tGames.push({ ...o, s: 0 })
  }
  const cGames: Game[] = []
  for (const [key, stars] of Object.entries(k.stars)) {
    const m = /^think-([a-z]+)-(\d+)$/.exec(key)
    if (!m || stars <= 0) continue
    cGames.push({ ...opponent(`lv:${m[1]}:${m[2]}`, diff), s: LEVEL_SCORE[Math.min(3, stars)] })
  }
  const days = historyDays(k)
  return { v: 1, t: play(newBranch(), tGames, at), c: play(newBranch(), cGames, at), days }
}

/** The numbers behind each branch's progress index, from the learner's progress. */
export function indicators(k: KidProgress, classNo: number, drawings: number) {
  let tStars = 0
  let cStars = 0
  let cleared = 0
  let champions = 0
  const played = new Set<string>()
  for (const [key, n] of Object.entries(k.stars)) {
    const m = /^think-([a-z]+)-(\d+)$/.exec(key)
    if (!m) {
      tStars += n
      continue
    }
    cStars += n
    if (n > 0) {
      cleared++
      played.add(m[1])
      if (place(Number(m[2])).champion) champions++
    }
  }
  const list = achievements(k, classNo as ClassNo, drawings)
  const medals = list.reduce((s, a) => s + tierOf(a), 0)
  return {
    textbook: {
      mastered: Object.values(k.cards).filter((c) => c.box >= MASTERED_BOX).length,
      stars: tStars,
      quizzes: k.log.length,
      xp: k.xp,
      medals: list.length ? medals / (list.length * 5) : 0,
    },
    creative: { stars: cStars, cleared, breadth: played.size / GAMES.length, champions: champions / (GAMES.length * ACTIVE_BANDS) },
    medals,
    stars: tStars + cStars,
    levels: cleared,
  }
}

/** One learner's entry on the live leaderboard (live_ratings/{childId}), with the model the nightly job decays. */
export type LiveEntry = {
  k: string
  n: string
  a: string
  c: string
  cl: number
  co: string
  di: string | null
  rating: number
  /** Textbook and Creative zone points, and the skill part of each. */
  tb: number
  cz: number
  ts: number
  cs: number
  /** Consistency, 0 to 100. */
  cons: number
  stars: number
  xp: number
  medals: number
  quizzes: number
  streak: number
  levels: number
  /** Rating at the start of the day (dd: that day), for the change today. */
  d0: number
  dd: string
  m: { t: Branch; c: Branch; et: number; ec: number; days: string[]; sd: string | null; sc: number }
}

export function snapshot(profile: Profile, k: KidProgress, s: RatingState, code: string, drawings: number, now: number): LiveEntry {
  const today = dayKey(now)
  const ind = indicators(k, profile.classNo, drawings)
  const et = effort(ind.textbook, TEXTBOOK)
  const ec = effort(ind.creative, CREATIVE)
  const m = { t: s.t, c: s.c, et, ec, days: s.days, sd: k.streak.lastDay, sc: k.streak.count }
  const r = combine(m, profile.classNo, now, today)
  const d0 = s.d0?.day === today ? s.d0.rating : r.rating
  const country = profile.country ?? 'BD'
  return {
    k: code,
    n: profile.name.slice(0, 40),
    a: profile.avatar,
    c: profile.color,
    cl: profile.classNo,
    co: country,
    di: country === 'BD' ? (profile.district ?? null) : null,
    ...r,
    stars: ind.stars,
    xp: k.xp,
    medals: ind.medals,
    quizzes: k.log.length,
    streak: currentStreak(k.streak, now),
    levels: ind.levels,
    d0,
    dd: today,
    m,
  }
}
