/**
 * Nightly upkeep of the live leaderboard (docs/plans/learning-rating.md). Devices write their learner's entry as
 * they play; a learner who stops playing writes nothing, so once a day the job:
 *   - publishes question and level difficulties for devices (rating_public/items, calibrated ones only);
 *   - refreshes entries not written today: the skill's uncertainty widens with the days away and consistency
 *     fades (the same engine.mjs the devices use), and a streak with a missed day is 0;
 *   - removes entries of learners that were deleted or that the site owner hid.
 * Pure, so it is unit-tested (src/lib/rating/liveBoard.test.ts); rollup.mjs reads and writes.
 */
import { CALIBRATED, combine } from '../../src/lib/rating/engine.mjs'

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
 * @returns {{ action: 'delete' } | { action: 'update', data: object } | { action: 'keep' }}
 */
export function refreshEntry(e, student, now, today, yesterday) {
  if (!student || student.deleted || student.adminHidden === true) return { action: 'delete' }
  if (e.dd === today || !e.m?.t || !e.m?.c) return { action: 'keep' }
  const r = combine({ t: e.m.t, c: e.m.c, et: e.m.et ?? 0, ec: e.m.ec ?? 0, days: e.m.days ?? [] }, e.cl ?? 0, now, today)
  const streak = e.m.sd === today || e.m.sd === yesterday ? (e.m.sc ?? e.streak ?? 0) : 0
  const data = { ...r, streak, d0: r.rating, dd: today }
  const same = Object.entries(data).every(([k, v]) => e[k] === v)
  return same ? { action: 'keep' } : { action: 'update', data }
}
