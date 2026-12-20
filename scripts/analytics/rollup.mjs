/**
 * Daily analytics job (phase C of docs/archive/analytics-and-leaderboards.md). Runs once a day in GitHub
 * Actions (.github/workflows/analytics.yml), or by hand. Uses the Firebase Admin SDK, so it runs only
 * on the owner's computer or in that private job, never in the browser.
 *
 * For each Bangladesh day not yet summed (yesterday, plus any of the 7 days before that a failed run
 * missed):
 *   analytics_daily/{YYYY-MM-DD}   the day's totals and breakdowns (kept for good), with the live quiz games made
 *                                  that day (liveGames: kinds, players, question types, games per host)
 *   students/{id}.totals           per learner: active days, sessions, minutes, answers, xp, ...
 *   students/{id}.periods          per learner: week, month and all-time scores for the leaderboards
 *   students/{id}.ratings          per learner: rating per category (ratings.mjs)
 *   analytics_ratings/items        difficulty rating of every question and Creative zone level
 *   analytics_totals/items         first-try right and wrong per quiz item, all time, and wrong picks
 *   analytics_totals/overall       all-time totals
 * Then, every run:
 *   analytics_rolling/last90       the last 90 days summed into one document (one read for the dashboard)
 *   analytics_totals/missed        the 200 most-missed items
 *   leaderboards/{period}_{scope}  week, month and all-time boards for everyone, each country and district
 *   students/{id}.awards           weekly challenge medals (top 10 of each class), after a Sunday
 *   rating_public/items            calibrated question and level difficulties for devices (liveBoard.mjs)
 *   live_ratings/{id}              live leaderboard upkeep: entries of learners away fade, hidden ones go
 *   rating_checks/state            fair-play check of every live entry against the activity seen (fairPlay.mjs),
 *                                  and each learner's rating at the start of the week
 *   students/{id}.awards           weekly rating challenge medals (top 10 rating gain of each class), after a Sunday
 *   deletes analytics_sessions past their expireAt (90 days)
 *   analytics_system/lastRun       what this run read, wrote and deleted, document counts, storage estimate
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/outside/the/repo/key.json node scripts/analytics/rollup.mjs
 *   options: --date=2026-12-16 (one day)   --force (sum that day again; totals are not added twice)
 *            --dry-run (read and print only)
 *   emulator: FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=kids-learning-academy-efd6e node scripts/analytics/rollup.mjs
 */
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore'
import { aggregateDay, aggregateGames, DAY, dayOf, dayRange, mergeSum, mostMissed, yesterday } from './aggregate.mjs'
import { addDay, buildBoards, endsWeek, weeklyAwards } from './boards.mjs'
import { checkLearner, evidenceOf, ratingAwards } from './fairPlay.mjs'
import { publicDifficulty, refreshEntry } from './liveBoard.mjs'
import { rateDay } from './ratings.mjs'

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')))
const DRY = 'dry-run' in args
const FORCE = 'force' in args
const CATCH_UP_DAYS = 7
const MAX_DELETES = 15_000

const projectId = process.env.GCLOUD_PROJECT ?? 'kids-learning-academy-efd6e'
initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId } : { credential: applicationDefault(), projectId })
const db = getFirestore()

const t0 = Date.now()
const report = { at: t0, days: [], reads: 0, writes: 0, deletes: 0, errors: [] }
const log = (...a) => console.log(...a)

/** Days to sum: the one asked for, or yesterday and any recent day not yet done. */
async function daysToRun() {
  if (args.date) return [args.date]
  const last = yesterday(t0)
  const days = []
  for (let i = CATCH_UP_DAYS; i >= 0; i--) days.push(dayOf(Date.parse(last + 'T12:00:00Z') - i * DAY))
  const snaps = await db.getAll(...days.map((d) => db.doc(`analytics_daily/${d}`)))
  report.reads += snaps.length
  return days.filter((d, i) => d === last || !snaps[i].exists || !snaps[i].data().applied)
}

async function readStudents(ids) {
  const out = {}
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100)
    const snaps = await db.getAll(...chunk.map((id) => db.doc(`students/${id}`)))
    report.reads += snaps.length
    snaps.forEach((s, j) => {
      if (s.exists) out[chunk[j]] = s.data()
    })
  }
  return out
}

/** Live quiz games made that day (one count read per game for its players). */
async function gamesOfDay(start, end) {
  const q = await db.collection('games').where('createdAt', '>=', Timestamp.fromMillis(start)).where('createdAt', '<', Timestamp.fromMillis(end)).get()
  report.reads += Math.max(1, q.size)
  const games = []
  for (const d of q.docs) {
    const g = d.data()
    const players = (await d.ref.collection('players').count().get()).data().count
    report.reads++
    games.push({ hostUid: g.hostUid, hostName: g.hostName, mode: g.mode, phase: g.state?.phase, types: (g.questions ?? []).map((x) => x.type), players })
  }
  return aggregateGames(games)
}

async function runDay(date) {
  const [start, end] = dayRange(date)
  const ref = db.doc(`analytics_daily/${date}`)
  const before = await ref.get()
  report.reads++
  const applied = before.exists && before.data().applied
  if (applied && !FORCE) {
    log(`${date}: already summed (use --force to sum it again)`)
    return
  }

  const q = await db.collection('analytics_sessions').where('startedAt', '>=', start).where('startedAt', '<', end).get()
  report.reads += Math.max(1, q.size)
  const sessions = q.docs.map((s) => ({ id: s.id, ...s.data() }))
  const childIds = [...new Set(sessions.map((s) => s.childId).filter(Boolean))]
  const students = await readStudents(childIds)
  const { daily, perChild } = aggregateDay(date, sessions, students)
  const created = await db.collection('students').where('createdAt', '>=', start).where('createdAt', '<', end).count().get()
  report.reads++
  daily.learnersRegistered = created.data().count
  daily.bytes = sessions.reduce((n, s) => n + JSON.stringify(s).length, 0)
  daily.liveGames = await gamesOfDay(start, end)
  log(`${date}: ${daily.sessions} sessions, ${daily.installs} devices, ${daily.children} learners (${daily.newChildren} new), ${daily.answers} answers`)
  report.days.push({ date, sessions: daily.sessions, children: daily.children })
  if (DRY) return

  await ref.set({ ...daily, applied: applied || false, updatedAt: FieldValue.serverTimestamp() })
  report.writes++
  if (applied) return // totals already include this day

  // Ratings: the day's answers and levels, oldest first, against each question's difficulty.
  const ratingsRef = db.doc('analytics_ratings/items')
  const ratingsSnap = await ratingsRef.get()
  report.reads++
  const itemRatings = ratingsSnap.exists ? ratingsSnap.data().items : {}
  const learnerRatings = Object.fromEntries(Object.keys(students).map((id) => [id, structuredClone(students[id].ratings ?? {})]))
  const rated = rateDay(
    sessions.filter((s) => students[s.childId]),
    learnerRatings,
    itemRatings,
  )

  // Learner totals: one write per learner active that day.
  let batch = db.batch()
  let n = 0
  for (const [id, c] of Object.entries(perChild)) {
    if (!students[id]) continue // a learner not registered yet (its device has not sent it)
    const { lastSeenAt, board, ...sums } = c
    const totals = Object.fromEntries(Object.entries(sums).map(([k, v]) => [`totals.${k}`, FieldValue.increment(v)]))
    const periods = addDay(students[id].periods, board, date, students[id].totals?.xp ?? 0)
    const extra = rated.has(id) ? { ratings: learnerRatings[id] } : {}
    batch.update(db.doc(`students/${id}`), { ...totals, 'totals.days': FieldValue.increment(1), lastSeenAt: Math.max(lastSeenAt, students[id].lastSeenAt ?? 0), periods, ...extra })
    if (++n % 400 === 0) {
      await batch.commit()
      batch = db.batch()
    }
  }
  if (n % 400) await batch.commit()
  report.writes += n

  // All-time item stats and totals: one document each, read, added to, written.
  const itemsRef = db.doc('analytics_totals/items')
  const overallRef = db.doc('analytics_totals/overall')
  const [items, overall] = await db.getAll(itemsRef, overallRef)
  report.reads += 2
  const it = items.exists ? items.data() : { items: {}, wrong: {} }
  mergeSum(it.items, daily.items)
  mergeSum(it.wrong, daily.wrong)
  const { date: _d, items: _i, wrong: _w, pages: _p, lessons: _l, ...sums } = daily
  ;(void _d, _i, _w, _p, _l)
  const ov = mergeSum(overall.exists ? overall.data() : {}, { ...sums, days: 1 })
  delete ov.updatedAt
  const b2 = db.batch()
  b2.set(itemsRef, { ...it, updatedAt: FieldValue.serverTimestamp() })
  b2.set(overallRef, { ...ov, lastDay: date, updatedAt: FieldValue.serverTimestamp() })
  b2.set(ratingsRef, { items: itemRatings, updatedAt: FieldValue.serverTimestamp() })
  b2.update(ref, { applied: true })
  await b2.commit()
  report.writes += 4
}

async function rolling() {
  const from = dayOf(t0 - 90 * DAY)
  const q = await db.collection('analytics_daily').where('date', '>=', from).get()
  report.reads += Math.max(1, q.size)
  const sum = {}
  const days = []
  for (const d of q.docs) {
    const { date, applied: _a, updatedAt: _u, ...rest } = d.data()
    ;(void _a, _u)
    days.push(date)
    mergeSum(sum, rest)
  }
  days.sort()
  const items = await db.doc('analytics_totals/items').get()
  report.reads++
  // Daily documents count a learner once per day; distinct learners come from their last-seen time.
  const active = {}
  for (const n of [7, 30, 90]) {
    active[`learners${n}`] = (
      await db
        .collection('students')
        .where('lastSeenAt', '>=', t0 - n * DAY)
        .count()
        .get()
    ).data().count
    report.reads++
  }
  active.learnersAll = (await db.collection('students').count().get()).data().count
  report.reads++
  if (DRY) return log(`last 90 days: ${days.length} days summed`)
  const b = db.batch()
  b.set(db.doc('analytics_rolling/last90'), { ...sum, active, from, to: days[days.length - 1] ?? null, days: days.length, updatedAt: FieldValue.serverTimestamp() })
  if (items.exists) b.set(db.doc('analytics_totals/missed'), { top: mostMissed(items.data().items, items.data().wrong), updatedAt: FieldValue.serverTimestamp() })
  await b.commit()
  report.writes += 2
}

/** Ranks every learner who is not hidden and writes the board documents (about 3 per place). */
async function boards() {
  const q = await db.collection('students').get()
  report.reads += Math.max(1, q.size)
  const date = report.days[report.days.length - 1]?.date ?? yesterday(t0)
  const students = q.docs.map((d) => ({ id: d.id, ...d.data() }))
  const docs = buildBoards(students, date)
  const old = await db.collection('leaderboards').listDocuments()
  const keep = new Set(docs.map((d) => d.id))
  const gone = old.filter((r) => !keep.has(r.id))
  if (DRY) {
    log(`would write ${docs.length} boards, remove ${gone.length}`)
    return students
  }
  for (let i = 0; i < docs.length; i += 400) {
    const b = db.batch()
    for (const { id, ...d } of docs.slice(i, i + 400)) b.set(db.doc(`leaderboards/${id}`), { ...d, date, updatedAt: FieldValue.serverTimestamp() })
    await b.commit()
  }
  report.writes += docs.length
  if (gone.length) {
    const b = db.batch()
    gone.slice(0, 400).forEach((r) => b.delete(r))
    await b.commit()
    report.deletes += Math.min(400, gone.length)
  }
  report.boards = docs.length

  // Weekly challenge: the week that ended on this Sunday gives its class top 10 a medal (once).
  if (endsWeek(date)) {
    const week = docs.find((d) => d.id === 'week_all')
    const awards = weeklyAwards(week, students)
    const b = db.batch()
    for (const [id, list] of Object.entries(awards)) b.update(db.doc(`students/${id}`), { awards: FieldValue.arrayUnion(...list) })
    if (Object.keys(awards).length) await b.commit()
    report.writes += Object.keys(awards).length
    report.awards = Object.values(awards).flat().length
  }
  return students
}

/** The live leaderboard (docs/plans/learning-rating.md): difficulties for devices, entries of learners away. */
async function liveBoard(students) {
  const ratings = await db.doc('analytics_ratings/items').get()
  report.reads++
  const items = publicDifficulty(ratings.exists ? ratings.data().items : {})
  const q = await db.collection('live_ratings').get()
  report.reads += Math.max(1, q.size)
  const byId = Object.fromEntries(students.map((s) => [s.id, s]))
  const today = dayOf(t0)
  const prev = dayOf(t0 - DAY)
  const changes = q.docs.map((d) => ({ ref: d.ref, ...refreshEntry(d.data(), byId[d.id], t0, today, prev) })).filter((c) => c.action !== 'keep')
  report.live = {
    entries: q.size,
    refreshed: changes.filter((c) => c.action === 'update').length,
    removed: changes.filter((c) => c.action === 'delete').length,
    difficulties: Object.keys(items).length,
  }
  if (DRY) return log(`live board: ${JSON.stringify(report.live)}`)
  await db.doc('rating_public/items').set({ items, updatedAt: FieldValue.serverTimestamp() })
  report.writes++
  for (let i = 0; i < changes.length; i += 400) {
    const b = db.batch()
    for (const c of changes.slice(i, i + 400)) {
      if (c.action === 'delete') b.delete(c.ref)
      else b.update(c.ref, { ...c.data, updatedAt: FieldValue.serverTimestamp() })
    }
    await b.commit()
  }
  report.writes += report.live.refreshed
  report.deletes += report.live.removed
  // The entries as they stand after this run, for the fair-play check and the weekly rating challenge.
  const kept = new Map(changes.map((c) => [c.ref.id, c]))
  const entries = q.docs.flatMap((d) => {
    const c = kept.get(d.id)
    if (c?.action === 'delete') return []
    return [{ id: d.id, e: c?.action === 'update' ? { ...d.data(), ...c.data } : d.data() }]
  })
  await fairPlay(entries, byId, today)
}

/** Fair play of the live entries and the weekly rating challenge (fairPlay.mjs). */
async function fairPlay(entries, byId, today) {
  const ref = db.doc('rating_checks/state')
  const snap = await ref.get()
  report.reads++
  const prev = snap.exists ? (snap.data().learners ?? {}) : {}
  // Today's sessions so far: the summed totals end with yesterday.
  const q = await db.collection('analytics_sessions').where('startedAt', '>=', dayRange(today)[0]).get()
  report.reads += Math.max(1, q.size)
  const todayOf = new Map()
  for (const d of q.docs) {
    const s = d.data()
    if (s.childId) todayOf.set(s.childId, [...(todayOf.get(s.childId) ?? []), s])
  }
  const learners = {}
  for (const { id, e } of entries) learners[id] = checkLearner(e, evidenceOf(byId[id]?.totals, todayOf.get(id)), prev[id], t0, today)
  const flagged = Object.values(learners).filter((l) => l.f).length
  report.fair = { checked: entries.length, flagged, newFlags: Object.entries(learners).filter(([id, l]) => l.f && !prev[id]?.f).length }

  // Weekly rating challenge: the week that ended on this Sunday, against the ratings it started with.
  const date = report.days[report.days.length - 1]?.date ?? yesterday(t0)
  const awards = endsWeek(date) ? ratingAwards(entries, prev, byId, date) : {}
  report.fair.awards = Object.values(awards).flat().length
  if (DRY) return log(`fair play: ${JSON.stringify(report.fair)}`)
  await ref.set({ learners, flagged, updatedAt: FieldValue.serverTimestamp() })
  report.writes++
  const ids = Object.keys(awards)
  for (let i = 0; i < ids.length; i += 400) {
    const b = db.batch()
    for (const id of ids.slice(i, i + 400)) b.update(db.doc(`students/${id}`), { awards: FieldValue.arrayUnion(...awards[id]) })
    await b.commit()
  }
  report.writes += ids.length
}

async function purge() {
  const now = new Date(t0)
  while (report.deletes < MAX_DELETES) {
    const q = await db.collection('analytics_sessions').where('expireAt', '<', now).limit(400).get()
    report.reads += Math.max(1, q.size)
    if (q.empty) break
    if (DRY) {
      log(`would delete ${q.size}+ expired sessions`)
      break
    }
    const b = db.batch()
    q.docs.forEach((d) => b.delete(d.ref))
    await b.commit()
    report.deletes += q.size
    if (q.size < 400) break
  }
}

async function system() {
  const names = [
    'students',
    'analytics_sessions',
    'analytics_backfill',
    'analytics_daily',
    'leaderboards',
    'live_ratings',
    'rating_checks',
    'children',
    'games',
    'quizzes',
    'public_quizzes',
    'quiz_reports',
  ]
  const counts = {}
  for (const c of names) {
    counts[c] = (await db.collection(c).count().get()).data().count
    report.reads += Math.max(1, Math.ceil(counts[c] / 1000))
  }
  const lastDay = report.days[report.days.length - 1]
  const daily = lastDay ? (await db.doc(`analytics_daily/${lastDay.date}`).get()).data() : null
  const avgSession = daily?.sessions ? daily.bytes / daily.sessions : 2000
  const out = {
    ...report,
    durationMs: Date.now() - t0,
    counts,
    // Rough: sessions by their measured size, the rest at about 2 KB a document.
    estimatedStorageMB: Math.round(((counts.analytics_sessions * avgSession + (counts.students + counts.analytics_backfill + counts.children) * 2000) / 1e6) * 10) / 10,
    // Each visit writes its session 3 to 5 times; this is the device side of yesterday's writes.
    estimatedDeviceWritesYesterday: daily ? daily.sessions * 4 + (daily.learnersRegistered ?? 0) * 2 : null,
    limits: { readsPerDay: 50_000, writesPerDay: 20_000, deletesPerDay: 20_000, storageMB: 1024 },
  }
  if (DRY) return log(JSON.stringify(out, null, 2))
  await db.doc('analytics_system/lastRun').set(out)
  await db.doc(`analytics_system/run_${dayOf(t0)}`).set(out)
  log(`done in ${out.durationMs} ms: ${out.reads} reads, ${out.writes + 2} writes, ${out.deletes} deletes; storage about ${out.estimatedStorageMB} MB`)
}

try {
  const days = await daysToRun()
  for (const d of days) {
    try {
      await runDay(d)
    } catch (e) {
      report.errors.push(`${d}: ${e.message}`)
      console.error(d, e)
    }
  }
  await rolling()
  const students = await boards()
  await liveBoard(students)
  await purge()
} catch (e) {
  report.errors.push(e.message)
  console.error(e)
}
await system()
if (report.errors.length) process.exit(1)
