/**
 * Fair play for the live leaderboard (phase 3 of docs/plans/learning-rating.md) and the weekly rating challenge
 * (phase 4). Each device works out its own learner's rating, so a grown-up who edits the browser's storage could
 * raise it. Every night this compares how much each entry grew since a baseline with how much the learner was
 * seen playing in the activity sessions (answers and Pre-School rounds for the textbook branch, Creative zone
 * levels started for the other, plus XP and quizzes). A clear gap is listed for the site owner, who hides the
 * learner or marks the entry as fine; nothing is hidden automatically.
 *
 * Pure, so it is unit-tested (src/lib/rating/fairPlay.test.ts); rollup.mjs reads and writes
 * rating_checks/state: { learners: { childId: { b, f?, wk?, reset? } } }.
 *   b      baseline: entry counts (tn, cn, xp, q) and evidence (et, ec, ex, eq) when it was taken
 *   f      flag: the gaps found and when
 *   wk     the rating at the start of the current week, for the weekly rating challenge
 *   reset  set by the owner ("looks fine"): the next run takes a new baseline and drops the flag
 */
import { periodKey } from './boards.mjs'

/** How far the entry may run ahead of what was seen: a fixed allowance plus a share of the real growth. */
export const SLACK = {
  t: { add: 50, share: 0.25 }, // textbook and Science lab games: first-try answers and Pre-School rounds
  c: { add: 15, share: 0.25 }, // Creative zone levels
  xp: { add: 600, share: 0.25 },
  q: { add: 8, share: 0.25 }, // quizzes finished
}

/** What the learner was seen doing: summed days (students/{id}.totals) plus today's sessions so far. */
export function evidenceOf(totals, sessions) {
  const ev = { t: (totals?.answers ?? 0) + (totals?.preschoolRounds ?? 0), c: totals?.levelsStarted ?? 0, xp: totals?.xp ?? 0, q: totals?.quizzes ?? 0 }
  for (const s of sessions ?? []) {
    ev.t += (s.answers ?? 0) + Object.values(s.preschool ?? {}).reduce((n, p) => n + (p.rounds ?? 0), 0)
    for (const g of Object.values(s.games ?? {})) ev.c += Object.values(g.started ?? {}).reduce((n, x) => n + x, 0)
    for (const q of s.quizzes ?? []) {
      ev.xp += q.xp ?? 0
      ev.q++
    }
  }
  return ev
}

// Science lab answers are counted as answers in the evidence too, so its games join the textbook ones.
const counts = (e) => ({ tn: (e.m?.t?.n ?? 0) + (e.m?.s?.n ?? 0), cn: e.m?.c?.n ?? 0, xp: e.xp ?? 0, q: e.quizzes ?? 0 })
const baseline = (e, ev, at) => ({ at, ...counts(e), et: ev.t, ec: ev.c, ex: ev.xp, eq: ev.q })

/** The gaps of one entry against its baseline: positive where the entry grew more than the slack allows. */
export function gapsOf(e, ev, b) {
  const now = counts(e)
  const out = {}
  const check = (k, grew, seen) => {
    const allowed = SLACK[k].add + SLACK[k].share * Math.max(0, seen)
    const over = Math.round(grew - seen - allowed)
    if (over > 0) out[k] = { grew: Math.round(grew), seen: Math.round(seen), over }
  }
  check('t', now.tn - b.tn, ev.t - b.et)
  check('c', now.cn - b.cn, ev.c - b.ec)
  check('xp', now.xp - b.xp, ev.xp - b.ex)
  check('q', now.q - b.q, ev.q - b.eq)
  return out
}

/**
 * One learner's check.
 * @param e the live entry (after the night's refresh)
 * @param ev evidenceOf(...) for the learner
 * @param prev the learner's state from last night, or undefined
 * @returns the new state
 */
export function checkLearner(e, ev, prev, now, today) {
  const wk = prev?.wk?.key === periodKey('week', today) ? prev.wk : { key: periodKey('week', today), r: e.rating ?? 0 }
  // First sight, or the owner said it looks fine: start counting from here.
  if (!prev?.b || prev.reset) return { b: baseline(e, ev, now), wk }
  // A learner whose progress was reset (fewer games than the baseline) starts again too.
  const c = counts(e)
  if (c.tn < prev.b.tn || c.cn < prev.b.cn) return { b: baseline(e, ev, now), wk }
  const gaps = gapsOf(e, ev, prev.b)
  if (!Object.keys(gaps).length) return { b: prev.b, wk }
  return { b: prev.b, wk, f: { at: prev.f?.at ?? now, gaps, rating: e.rating ?? 0 } }
}

/**
 * The weekly rating challenge: in each class, the 10 learners whose rating grew most in the week that ended on
 * `date` (a Sunday) get a medal. Flagged learners and learners whose rating did not grow take no part.
 * @param entries [{ id, e }] live entries after the night's refresh
 * @param state rating_checks learners (with wk from before this run)
 * @param students registry entries by id (awards already given are skipped)
 * @returns { childId: [award] }
 */
export function ratingAwards(entries, state, students, date) {
  const key = periodKey('week', date)
  const byClass = new Map()
  for (const { id, e } of entries) {
    const st = state[id]
    const s = students[id]
    if (!s || s.deleted || s.adminHidden || st?.f || st?.wk?.key !== key) continue
    const gain = Math.round((e.rating ?? 0) - st.wk.r)
    if (!byClass.has(e.cl)) byClass.set(e.cl, [])
    byClass.get(e.cl).push({ id, gain })
  }
  const out = {}
  for (const [cl, list] of byClass) {
    const cat = `rating-class${cl}`
    list.sort((a, b) => b.gain - a.gain)
    list.forEach((x, i) => {
      if (i >= 10 || x.gain <= 0) return
      if ((students[x.id].awards ?? []).some((a) => a.week === key && a.cat === cat)) return
      // Equal gains share a place.
      const place = list.findIndex((y) => y.gain === x.gain) + 1
      ;(out[x.id] ??= []).push({ week: key, cat, place, score: x.gain, of: list.length })
    })
  }
  return out
}
