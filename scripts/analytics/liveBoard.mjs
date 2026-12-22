/**
 * Nightly upkeep of the live leaderboard (docs/plans/learning-rating.md). Devices write their learner's entry as
 * they play; a learner who stops playing writes nothing, so once a day the job:
 *   - publishes question and level difficulties for devices (rating_public/items, calibrated ones only);
 *   - refreshes entries not written today: the skill's uncertainty widens with the days away and consistency
 *     fades (the same engine.mjs the devices use), and a streak with a missed day is 0;
 *   - leaves entries of learners that were deleted, hidden or are not registered exactly as they are. Only the
 *     site owner takes an entry off the board (admin Leaderboards tab), never this job.
 * Pure, so it is unit-tested (src/lib/rating/liveBoard.test.ts); rollup.mjs reads and writes.
 */
import { branchWeights, CALIBRATED, combine } from '../../src/lib/rating/engine.mjs'

/** The difficulties devices need: questions and levels with enough answers, as [rating, games]. */
export function publicDifficulty(items) {
  const out = {}
  for (const [id, v] of Object.entries(items ?? {})) if (Array.isArray(v) && v[1] >= CALIBRATED) out[id] = [Math.round(v[0]), v[1]]
  return out
}

/**
 * What to do with one entry.
 * @param e the entry (live_ratings/{id})
 * @param student the registry entry, or undefined
 * @returns {{ action: 'update', data: object } | { action: 'keep' }}
 */
export function refreshEntry(e, student, now, today, yesterday) {
  // A deleted, hidden or unknown learner stays on the board, frozen, until the site owner removes the entry.
  if (!student || student.deleted || student.adminHidden === true) return { action: 'keep' }
  if (e.dd === today || !e.m?.t || !e.m?.c) return { action: 'keep' }
  const { sc: sp, ss, ...r } = combine({ t: e.m.t, c: e.m.c, et: e.m.et ?? 0, ec: e.m.ec ?? 0, days: e.m.days ?? [], s: e.m.s, es: e.m.es ?? 0 }, e.cl ?? 0, now, today)
  const streak = e.m.sd === today || e.m.sd === yesterday ? (e.m.sc ?? e.streak ?? 0) : 0
  // Science lab points: in the model (`m.sp`, `m.ss`), and on top (`sp`, Class 3 to 5) for the board's sort.
  const scienceSame = (e.m.sp ?? 0) === sp && (e.m.ss ?? 0) === ss
  const data = { ...r, streak, d0: r.rating, dd: today, ...(branchWeights(e.cl ?? 0).s > 0 ? { sp } : {}), ...(scienceSame ? {} : { m: { ...e.m, sp, ss } }) }
  const same = Object.entries(data).every(([k, v]) => e[k] === v)
  return same ? { action: 'keep' } : { action: 'update', data }
}
