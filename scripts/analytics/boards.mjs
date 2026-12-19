/**
 * Leaderboards for the daily job (phase E of docs/archive/analytics-and-leaderboards.md). Pure, so it is
 * unit-tested (src/lib/analytics/boards.test.ts); rollup.mjs reads and writes Firestore around it.
 *
 * Each learner keeps three running scores on students/{id}.periods: this week (Monday to Sunday,
 * Bangladesh days), this month and all time. The job adds each summed day to them, then ranks every
 * learner the site owner has not hidden (adminHidden) and writes one document per period and place:
 *   leaderboards/{period}_{scope}   period: week | month | all;  scope: all | c-<country> | d-<district>
 * holding, per category, the top 20 (nickname, avatar, colour, class, score, student code) and a short
 * ladder of scores, so a child finds their own rank from one read.
 */

import { ratingScores } from './ratings.mjs'

export const PERIODS = ['week', 'month', 'all']
export const SUBJECTS = ['bangla', 'english', 'math', 'science', 'bgs', 'religion']
export const TOP = 20
const LADDER_MAX = 200

/** Monday of the week a Bangladesh day falls in: the week's key. */
export function weekKey(date) {
  const d = new Date(date + 'T00:00:00Z')
  const back = (d.getUTCDay() + 6) % 7
  return new Date(d.getTime() - back * 86_400_000).toISOString().slice(0, 10)
}
export const monthKey = (date) => date.slice(0, 7)
export const periodKey = (period, date) => (period === 'week' ? weekKey(date) : period === 'month' ? monthKey(date) : 'all')

/** A place as part of a document id: letters and digits only. */
export const scopeId = (kind, name) => `${kind}-${String(name).replace(/[^A-Za-z0-9]+/g, '_')}`

/** Subject of a lesson id ("c1-bangla:12" -> "bangla"), or null for review and Pre-School. */
export function subjectOf(lessonId) {
  const m = /^c\d+-([a-z]+):/.exec(lessonId ?? '')
  return m && SUBJECTS.includes(m[1]) ? m[1] : null
}

const empty = (key) => ({ key, xp: 0, subj: {}, stars: {}, live: 0 })
const add = (a, b) => {
  a.xp += b.xp ?? 0
  a.live += b.live ?? 0
  for (const [k, v] of Object.entries(b.subj ?? {})) a.subj[k] = (a.subj[k] ?? 0) + v
  for (const [k, v] of Object.entries(b.stars ?? {})) a.stars[k] = (a.stars[k] ?? 0) + v
  return a
}

/**
 * Adds one day's board scores ({xp, subj, stars, live}) to a learner's periods. A new week or month
 * starts from zero; a day older than the period already kept is left out of it. All time starts from
 * the learner's XP total when it was never kept before.
 */
export function addDay(periods, day, date, totalsXp = 0) {
  const out = {}
  for (const p of PERIODS) {
    const key = periodKey(p, date)
    const cur = periods?.[p]
    if (cur && cur.key > key) out[p] = cur
    else {
      const base = cur && cur.key === key ? structuredClone(cur) : p === 'all' ? { ...empty('all'), xp: totalsXp } : empty(key)
      base.subj ??= {}
      base.stars ??= {}
      base.live ??= 0
      out[p] = add(base, day)
    }
  }
  return out
}

/** A learner's scores per category in one period (0 when the period kept is an older one). */
export function scoresOf(student, period, key) {
  const p = student.periods?.[period]
  const s = p && p.key === key ? p : empty(key)
  const out = { xp: s.xp, live: s.live ?? 0 }
  out[`class${student.classNo}`] = s.xp
  for (const k of SUBJECTS) out[k] = s.subj?.[k] ?? 0
  for (const [g, n] of Object.entries(s.stars ?? {})) out[`game-${g}`] = n
  // Ratings are kept for all time only, and only once settled (ratings.mjs).
  if (period === 'all') Object.assign(out, ratingScores(student.ratings))
  return out
}

/**
 * Scores high to low as two lists of the same length: `s` the score, `n` how many learners have it
 * (Firestore cannot keep a list of lists). Past LADDER_MAX rows, neighbours are merged (lowest score kept).
 */
export function ladderOf(scores) {
  const counts = new Map()
  for (const x of scores) counts.set(x, (counts.get(x) ?? 0) + 1)
  let rows = [...counts.entries()].sort((a, b) => b[0] - a[0])
  let exact = true
  if (rows.length > LADDER_MAX) {
    exact = false
    const per = Math.ceil(rows.length / LADDER_MAX)
    const merged = []
    for (let i = 0; i < rows.length; i += per) {
      const part = rows.slice(i, i + per)
      merged.push([part[part.length - 1][0], part.reduce((n, r) => n + r[1], 0)])
    }
    rows = merged
  }
  return { ladder: { s: rows.map((r) => r[0]), n: rows.map((r) => r[1]) }, exact }
}

/** Rank of a score on a ladder: 1 + learners with a higher score. */
export function rankOn(ladder, score) {
  let above = 0
  ladder.s.forEach((x, i) => {
    if (x > score) above += ladder.n[i]
  })
  return above + 1
}

/**
 * Weekly challenge: when a week has ended, the top 10 of each class on that week's board for everyone
 * earn a medal. Returns {studentId: [award]} for the awards not given yet.
 * @param weekDoc the week_all board document of the week that ended
 * @param students the same list buildBoards was given (with their `awards`)
 */
export function weeklyAwards(weekDoc, students) {
  const byCode = new Map(students.filter(visible).map((s) => [s.code, s]))
  const out = {}
  for (const [cat, b] of Object.entries(weekDoc?.boards ?? {})) {
    if (!/^class\d+$/.test(cat)) continue
    for (const e of b.top) {
      const s = byCode.get(e.k)
      if (!s || e.rank > 10) continue
      if ((s.awards ?? []).some((a) => a.week === weekDoc.key && a.cat === cat)) continue
      ;(out[s.id] ??= []).push({ week: weekDoc.key, cat, place: e.rank, score: e.s, of: b.total })
    }
  }
  return out
}

/** True when a Bangladesh day is a Sunday, the last day of a week. */
export const endsWeek = (date) => new Date(date + 'T00:00:00Z').getUTCDay() === 0

// Only the site owner hides a learner. `hidden` is a grown-up's request to hide (from Parental control):
// it waits for the owner, who approves it (adminHidden true) or declines it (adminHidden false).
const visible = (s) => !s.deleted && !s.adminHidden

/**
 * Every board document for the periods ending on `date`.
 * @param students [{id, code, nickname, avatar, color, classNo, country, district, periods, deleted, hidden, adminHidden}]
 * @returns [{id, period, key, scope, total, boards: {category: {top, ladder, exact, total}}}]
 */
export function buildBoards(students, date) {
  const shown = students.filter(visible)
  // Every place with a learner gets its documents, so no board is left from an older day.
  const scopes = new Map([['all', () => true]])
  for (const s of shown) {
    if (s.country) scopes.set(scopeId('c', s.country), (x) => x.country === s.country)
    if (s.district) scopes.set(scopeId('d', s.district), (x) => x.district === s.district)
  }
  const docs = []
  for (const period of PERIODS) {
    const key = periodKey(period, date)
    const scored = shown.map((s) => ({ s, sc: scoresOf(s, period, key) }))
    for (const [scope, inScope] of scopes) {
      const here = scored.filter((x) => inScope(x.s))
      const cats = new Set(here.flatMap((x) => Object.keys(x.sc)))
      const boards = {}
      for (const cat of cats) {
        const ranked = here.filter((x) => (x.sc[cat] ?? 0) > 0).sort((a, b) => b.sc[cat] - a.sc[cat] || String(a.s.nickname ?? '').localeCompare(String(b.s.nickname ?? '')))
        if (!ranked.length) continue
        const { ladder, exact } = ladderOf(ranked.map((x) => x.sc[cat]))
        boards[cat] = {
          total: ranked.length,
          exact,
          ladder,
          // Firestore refuses empty values, so a field an older entry lacks gets a plain default.
          top: ranked.slice(0, TOP).map((x) => ({
            rank: rankOn(ladder, x.sc[cat]),
            k: x.s.code ?? '',
            n: x.s.nickname ?? '',
            a: x.s.avatar ?? 'cat',
            c: x.s.color ?? '#ff8a3d',
            cl: x.s.classNo ?? 1,
            s: x.sc[cat],
          })),
        }
      }
      docs.push({ id: `${period}_${scope}`, period, key, scope, learners: here.length, boards })
    }
  }
  return docs
}
