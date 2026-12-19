/**
 * Ratings (phase F of docs/archive/analytics-and-leaderboards.md), like chess ratings: every learner has a
 * rating per category and every quiz question and Creative zone level has a difficulty rating. Each
 * first-try answer and each level played is a "game" between the learner and the question: a right
 * answer moves the learner up and the question down, more so when the question was rated harder than
 * the learner. Pure, so it is unit-tested (src/lib/analytics/ratings.test.ts); rollup.mjs applies each
 * summed day once.
 *
 *   learner categories: quiz (every question), bangla, english, math, game-<id>
 *   students/{id}.ratings          { category: { r, n } }   r = rating, n = questions or levels played
 *   analytics_ratings/items        { items: { questionId | lv:<game>:<level>: [r, n] } }
 */
import { subjectOf } from './boards.mjs'

export const START = 1000
/** Fewer games than this: the rating is still settling ("provisional") and is kept off the boards. */
export const PROVISIONAL = 20
/** Bands for the badges, the same five as the medals: bronze, silver, gold, platinum, diamond. */
export const BANDS = [0, 1050, 1200, 1350, 1500]

export const bandOf = (r) => BANDS.filter((b) => r >= b).length - 1
export const expected = (r, d) => 1 / (1 + 10 ** ((d - r) / 400))
/** Learners settle quickly at first, then move less; questions are played often, so they move less. */
const kLearner = (n) => (n < PROVISIONAL ? 40 : n < 100 ? 24 : 16)
const kItem = (n) => (n < 20 ? 24 : n < 100 ? 12 : 6)
/** A level's starting difficulty grows with the level, so the first results land sensibly. */
export const levelPrior = (level) => 800 + 12 * Number(level)
const round = (x) => Math.round(x * 10) / 10

/**
 * Applies one day's sessions (oldest first) to the ratings.
 * @param sessions session documents with childId, items {id: [right, wrong]}, games {g: {started, cleared}}
 * @param learners {childId: {category: {r, n}}} (changed in place; missing ones start at START)
 * @param items {id: [r, n]} question and level difficulty (changed in place)
 * @returns the ids of learners whose ratings changed
 */
export function rateDay(sessions, learners, items) {
  const changed = new Set()
  const play = (child, cats, itemId, prior, score) => {
    const L = (learners[child] ??= {})
    const it = (items[itemId] ??= [prior, 0])
    // The question moves against the learner's main rating in that area (all quizzes, or the game).
    const main = (L[cats[0]] ??= { r: START, n: 0 })
    const e = expected(main.r, it[0])
    for (const c of cats) {
      const R = (L[c] ??= { r: START, n: 0 })
      const ec = expected(R.r, it[0])
      R.r = round(R.r + kLearner(R.n) * (score - ec))
      R.n++
    }
    it[0] = round(it[0] - kItem(it[1]) * (score - e))
    it[1]++
    changed.add(child)
  }
  for (const s of [...sessions].sort((a, b) => a.startedAt - b.startedAt)) {
    if (!s.childId) continue
    for (const [id, [right, wrong]] of Object.entries(s.items ?? {})) {
      const sub = subjectOf(id)
      const cats = sub ? ['quiz', sub] : ['quiz']
      // Wrong tries first: the right answer usually ends a run of questions.
      for (let i = 0; i < wrong; i++) play(s.childId, cats, id, START, 0)
      for (let i = 0; i < right; i++) play(s.childId, cats, id, START, 1)
    }
    for (const [game, g] of Object.entries(s.games ?? {})) {
      const levels = new Set([...Object.keys(g.started ?? {}), ...Object.keys(g.cleared ?? {})])
      for (const lvl of levels) {
        const won = lvl in (g.cleared ?? {}) ? 1 : 0
        const tries = Math.max(g.started?.[lvl] ?? 0, won)
        for (let i = 0; i < tries - won; i++) play(s.childId, [`game-${game}`], `lv:${game}:${lvl}`, levelPrior(lvl), 0)
        if (won) play(s.childId, [`game-${game}`], `lv:${game}:${lvl}`, levelPrior(lvl), 1)
      }
    }
  }
  return changed
}

/** Settled ratings as board scores: rating-<category> = whole rating (all-time boards only). */
export function ratingScores(ratings) {
  const out = {}
  for (const [c, { r, n }] of Object.entries(ratings ?? {})) if (n >= PROVISIONAL) out[`rating-${c}`] = Math.round(r)
  return out
}
