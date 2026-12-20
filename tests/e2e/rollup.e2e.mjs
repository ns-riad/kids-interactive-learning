// Test of the daily analytics job (scripts/analytics/rollup.mjs) against the Firestore emulator.
// It empties the emulator's database first.
//
// Run (two terminals, from the project folder):
//   1. npx -y firebase-tools@13.35.1 emulators:start --only auth,firestore --project kids-learning-academy-efd6e
//   2. node tests/e2e/rollup.e2e.mjs
// Checks: yesterday is summed into analytics_daily; learner totals, all-time item stats, the
// most-missed list, the 90-day document and the run report are written; an expired session is
// deleted; a second run adds nothing twice; --force rewrites the day without double totals; ratings
// for learners and questions; on a Sunday, the class top 10 of the week get a weekly challenge medal;
// fair play of the live leaderboard (a forged entry is flagged, a real learner is not, the owner's
// "looks fine" starts a new baseline) and the weekly rating challenge medal.
import { execFileSync } from 'node:child_process'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { dayOf, dayRange, yesterday } from '../../scripts/analytics/aggregate.mjs'
import { weekKey } from '../../scripts/analytics/boards.mjs'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
const PROJECT = 'kids-learning-academy-efd6e'
initializeApp({ projectId: PROJECT })
const db = getFirestore()
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const check = (cond, m) => {
  if (!cond) throw new Error('FAIL: ' + m)
  log('  ok:', m)
}
const run = (...extra) => execFileSync('node', ['scripts/analytics/rollup.mjs', ...extra], { env: { ...process.env, GCLOUD_PROJECT: PROJECT }, encoding: 'utf8' })

await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })

const day = yesterday()
const [start] = dayRange(day)
const DAY = 86_400_000
const session = (over) => ({
  v: 1,
  installId: 'dev1',
  childId: 'k1',
  classNo: 1,
  country: 'BD',
  device: 'phone',
  os: 'Android',
  lang: 'bn',
  appVersion: '2026-12-16',
  screen: '412x915',
  startedAt: start + 9 * 3600_000,
  lastAt: start + 9 * 3600_000 + 15 * 60_000,
  expireAt: Timestamp.fromMillis(start + 90 * DAY),
  pages: { '/': 1, '/book/c1-math/:n': 1 },
  lessons: { 'c1-math:3': { opened: 1, done: 1 } },
  quizzes: [{ lessonId: 'c1-math:3', asked: 6, firstTry: 3, xp: 45, ms: 90000 }],
  items: { 'c1-math:3:sum-4': [0, 6], 'c1-math:3:sum-5': [5, 1] },
  wrong: { 'c1-math:3:sum-4': { 2: 5, 1: 1 } },
  games: { sudoku: { started: { 0: 1 }, cleared: { 0: 2 }, ms: 50000 } },
  preschool: {},
  live: [],
  feed: [{ at: start + 9 * 3600_000, type: 'quizDone', ref: 'c1-math:3', v: 50 }],
  answers: 12,
  right: 5,
  ...over,
})

log('Seeding learners and sessions')
const b = db.batch()
b.set(db.doc('students/k1'), { nickname: 'Inaya', classNo: 1, country: 'BD', district: 'Dhaka', age: 5, createdAt: start - 10 * DAY, history: [], devices: ['dev1'], deleted: false })
b.set(db.doc('students/k2'), { nickname: 'Rafi', classNo: 2, country: 'BD', district: 'Sylhet', age: 7, createdAt: start + 3600_000, history: [], devices: ['dev2'], deleted: false })
b.set(db.doc('analytics_sessions/s1yesterday'), session({}))
b.set(
  db.doc('analytics_sessions/s2yesterday'),
  session({ installId: 'dev2', childId: 'k2', classNo: 2, device: 'desktop', os: 'Windows', startedAt: start + 20 * 3600_000, lastAt: start + 20 * 3600_000 + 5 * 60_000 }),
)
b.set(
  db.doc('analytics_sessions/s3yesterday'),
  session({
    installId: 'dev3',
    childId: null,
    classNo: null,
    country: null,
    lessons: {},
    quizzes: [],
    items: {},
    wrong: {},
    games: {},
    answers: 0,
    right: 0,
    startedAt: start + 60_000,
    lastAt: start + 120_000,
  }),
)
b.set(db.doc('analytics_sessions/s4today'), session({ startedAt: start + DAY + 3600_000, lastAt: start + DAY + 7200_000 }))
b.set(db.doc('analytics_sessions/s5expired'), session({ startedAt: start - 95 * DAY, lastAt: start - 95 * DAY + 60_000, expireAt: Timestamp.fromMillis(start - 5 * DAY) }))
await b.commit()

log('First run')
console.log(
  run()
    .trim()
    .split('\n')
    .map((l) => '    ' + l)
    .join('\n'),
)
const d = (await db.doc(`analytics_daily/${day}`).get()).data()
check(d && d.applied, `analytics_daily/${day} written and applied`)
check(d.sessions === 3 && d.installs === 3 && d.children === 2 && d.sessionsWithoutLearner === 1, 'three sessions from three devices, two learners, one visit without a learner')
check(d.newChildren === 1 && d.returningChildren === 1 && d.learnersRegistered === 1, 'one new learner, one returning')
check(d.answers === 24 && d.right === 10 && d.xp === 90 && d.quizzes === 2, 'answers, right, xp and quizzes summed')
check(d.childrenBy.district.Dhaka === 1 && d.childrenBy.district.Sylhet === 1 && d.by.device.desktop === 1, 'districts and devices')
check(d.games.sudoku.cleared['0'] === 2 && d.books['c1-math'] === 3, 'Creative zone levels and book opens')
const k1 = (await db.doc('students/k1').get()).data()
check(k1.totals.sessions === 1 && k1.totals.answers === 12 && k1.totals.xp === 45 && k1.totals.days === 1 && k1.totals.minutes === 15, 'learner totals (sessions, answers, xp, active days, minutes)')
check(k1.lastSeenAt === start + 9 * 3600_000 + 15 * 60_000, 'learner last seen')
const items = (await db.doc('analytics_totals/items').get()).data()
check(items.items['c1-math:3:sum-4'][1] === 12 && items.wrong['c1-math:3:sum-4']['2'] === 10, 'all-time item stats with wrong picks')
const missed = (await db.doc('analytics_totals/missed').get()).data()
check(missed.top[0].id === 'c1-math:3:sum-4' && missed.top[0].rate === 1, 'most-missed list')
const r90 = (await db.doc('analytics_rolling/last90').get()).data()
check(r90.days >= 1 && r90.sessions === 3 && r90.active.learnersAll === 2 && r90.active.learners7 === 2, `90-day document (${r90.days} days) with active learners ${JSON.stringify(r90.active)}`)
check(!(await db.doc('analytics_sessions/s5expired').get()).exists, 'the expired session was deleted')
check((await db.doc('analytics_sessions/s4today').get()).exists, "today's session is left for tomorrow")
const sys = (await db.doc('analytics_system/lastRun').get()).data()
check(k1.periods?.week?.xp === 45 && k1.periods.all.xp === 45 && k1.periods.week.subj.math === 45, `leaderboard scores kept on the learner ${JSON.stringify(k1.periods?.week)}`)
const wk = (await db.doc('leaderboards/week_all').get()).data()
check(wk && wk.boards.xp.total === 2 && wk.boards.xp.top[0].n === 'Inaya' && wk.boards.xp.ladder.s[0] === 45, 'weekly board for everyone, with a ladder')
check((await db.doc('leaderboards/month_d-Dhaka').get()).exists && (await db.doc('leaderboards/all_d-Sylhet').get()).exists, 'boards per district and period')
check(k1.ratings?.quiz?.n === 12 && k1.ratings.math.n === 12 && k1.ratings['game-sudoku'].n === 1, `learner ratings ${JSON.stringify(k1.ratings)}`)
const rt = (await db.doc('analytics_ratings/items').get()).data()
check(
  rt.items['c1-math:3:sum-4'][0] > 1000 && rt.items['c1-math:3:sum-4'][1] === 12 && rt.items['lv:sudoku:0'][1] === 2 && rt.items['lv:sudoku:0'][0] < 800,
  'question and level difficulty ratings (a question missed every time grows harder, a level cleared every time easier)',
)
check(sys.deletes === 1 && sys.counts.students === 2 && sys.errors.length === 0 && sys.estimatedStorageMB >= 0, `run report (reads ${sys.reads}, writes ${sys.writes}, deletes ${sys.deletes})`)

log('Second run: nothing added twice')
console.log(run().trim().split('\n')[0].replace(/^/, '    '))
check((await db.doc('students/k1').get()).data().totals.sessions === 1, 'learner totals unchanged')
check((await db.doc('students/k1').get()).data().periods.week.xp === 45, 'leaderboard scores unchanged')
check((await db.doc('students/k1').get()).data().ratings.quiz.n === 12, 'ratings unchanged')
check((await db.doc('analytics_totals/overall').get()).data().sessions === 3, 'all-time totals unchanged')

log('Forced re-run of the day after a late session arrives')
await db.doc('analytics_sessions/s6late').set(session({ installId: 'dev4', childId: 'k1', startedAt: start + 22 * 3600_000, lastAt: start + 22 * 3600_000 + 60_000 }))
run(`--date=${day}`, '--force')
check((await db.doc(`analytics_daily/${day}`).get()).data().sessions === 4, 'the day now counts the late session')
check((await db.doc('students/k1').get()).data().totals.sessions === 1, 'totals are not added a second time')
check((await db.doc('students/k1').get()).data().ratings.quiz.n === 12, 'ratings are not played a second time')

log('A Sunday: weekly challenge medals')
await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })
let sunday = day
while (new Date(sunday + 'T00:00:00Z').getUTCDay() !== 0) sunday = new Date(Date.parse(sunday + 'T00:00:00Z') - DAY).toISOString().slice(0, 10)
const [sun] = dayRange(sunday)
const w = db.batch()
w.set(db.doc('students/k1'), { code: 'KG-AAAA-11', nickname: 'Inaya', classNo: 1, country: 'BD', district: 'Dhaka', createdAt: sun - 10 * DAY, history: [], devices: ['dev1'], deleted: false })
w.set(db.doc('students/k2'), { code: 'KG-BBBB-22', nickname: 'Rafi', classNo: 1, country: 'BD', district: 'Dhaka', createdAt: sun - 10 * DAY, history: [], devices: ['dev2'], deleted: false })
w.set(db.doc('analytics_sessions/w1'), session({ startedAt: sun + 9 * 3600_000, lastAt: sun + 9 * 3600_000 + 60_000, expireAt: Timestamp.fromMillis(sun + 90 * DAY) }))
w.set(
  db.doc('analytics_sessions/w2'),
  session({
    installId: 'dev2',
    childId: 'k2',
    startedAt: sun + 10 * 3600_000,
    lastAt: sun + 10 * 3600_000 + 60_000,
    quizzes: [{ lessonId: 'c1-math:3', asked: 6, firstTry: 6, xp: 80, ms: 60000 }],
    expireAt: Timestamp.fromMillis(sun + 90 * DAY),
  }),
)
await w.commit()
run(`--date=${sunday}`)
const a1 = (await db.doc('students/k1').get()).data().awards
const a2 = (await db.doc('students/k2').get()).data().awards
check(a2?.length === 1 && a2[0].place === 1 && a2[0].cat === 'class1' && a2[0].of === 2 && a1?.[0]?.place === 2, `weekly medals for ${sunday}: ${JSON.stringify(a2)}`)
run(`--date=${sunday}`, '--force')
check((await db.doc('students/k2').get()).data().awards.length === 1, 'a forced re-run gives no second medal for the same week')

log('Fair play of the live leaderboard')
await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })
const today = dayOf(Date.now())
const [todayStart] = dayRange(today)
const branch = (n) => ({ r: 1600, rd: 90, vol: 0.06, n, at: Date.now() })
const live = (over, tn, cn) => ({
  k: 'x',
  n: 'x',
  cl: 1,
  co: 'BD',
  di: null,
  rating: 900,
  tb: 1000,
  cz: 700,
  xp: 1000,
  quizzes: 10,
  streak: 1,
  d0: 900,
  dd: today,
  m: { t: branch(tn), c: branch(cn), et: 0.2, ec: 0.1, days: [today], sd: today, sc: 1 },
  ...over,
})
const f1 = db.batch()
f1.set(db.doc('students/k1'), {
  code: 'KG-AAAA-11',
  nickname: 'Inaya',
  classNo: 1,
  country: 'BD',
  createdAt: start - 10 * DAY,
  history: [],
  devices: ['dev1'],
  deleted: false,
  totals: { answers: 200, levelsStarted: 30, xp: 1000, quizzes: 10 },
})
f1.set(db.doc('students/k2'), {
  code: 'KG-BBBB-22',
  nickname: 'Rafi',
  classNo: 1,
  country: 'BD',
  createdAt: start - 10 * DAY,
  history: [],
  devices: ['dev2'],
  deleted: false,
  totals: { answers: 200, levelsStarted: 30, xp: 1000, quizzes: 10 },
})
f1.set(db.doc('live_ratings/k1'), live({}, 300, 40))
f1.set(db.doc('live_ratings/k2'), live({}, 300, 40))
await f1.commit()
run()
let st = (await db.doc('rating_checks/state').get()).data()
check(st.learners.k1.b.tn === 300 && st.learners.k2.b.tn === 300 && st.flagged === 0, 'first run takes a baseline for each entry and flags nothing')
// Inaya plays 60 questions today (a session is sent); Rafi's entry claims 3000 more games and 50,000 XP with nothing played.
const f2 = db.batch()
f2.set(
  db.doc('analytics_sessions/t1'),
  session({
    startedAt: todayStart + 3600_000,
    lastAt: todayStart + 3600_000 + 60_000,
    answers: 60,
    right: 50,
    quizzes: [{ lessonId: 'c1-math:3', asked: 60, firstTry: 50, xp: 400, ms: 1 }],
    expireAt: Timestamp.fromMillis(todayStart + 90 * DAY),
  }),
)
f2.set(db.doc('live_ratings/k1'), live({ xp: 1400, quizzes: 11 }, 360, 40))
f2.set(db.doc('live_ratings/k2'), live({ xp: 51000, rating: 2600 }, 3300, 40))
await f2.commit()
run()
st = (await db.doc('rating_checks/state').get()).data()
check(!st.learners.k1.f, 'a learner who really played is not flagged')
check(st.learners.k2.f?.gaps?.t?.over > 2000 && st.learners.k2.f.gaps.xp && st.flagged === 1, `the forged entry is flagged: ${JSON.stringify(st.learners.k2.f.gaps)}`)
await db.doc('rating_checks/state').update({ 'learners.k2.reset': true })
run()
st = (await db.doc('rating_checks/state').get()).data()
check(!st.learners.k2.f && st.learners.k2.b.tn === 3300 && !st.learners.k2.reset, 'the owner\'s "looks fine" starts a new baseline')

log('A Sunday: weekly rating challenge medals')
// The week that ended on the last Sunday: Inaya started it at 700 and is at 900 now, Rafi at 2600 but flagged.
const ratingWeek = weekKey(sunday)
await db
  .doc('rating_checks/state')
  .set({ learners: { k1: { b: st.learners.k1.b, wk: { key: ratingWeek, r: 700 } }, k2: { b: st.learners.k2.b, wk: { key: ratingWeek, r: 100 }, f: { at: 1, gaps: {}, rating: 2600 } } }, flagged: 1 })
run(`--date=${sunday}`, '--force')
const r1 = (await db.doc('students/k1').get()).data().awards ?? []
const r2 = (await db.doc('students/k2').get()).data().awards ?? []
check(
  r1.some((a) => a.cat === 'rating-class1' && a.place === 1 && a.score === 200 && a.week === ratingWeek),
  `rating medal for the week's rating gain: ${JSON.stringify(r1)}`,
)
check(!r2.some((a) => a.cat === 'rating-class1'), 'a flagged learner gets no rating medal')
st = (await db.doc('rating_checks/state').get()).data()
check(st.learners.k1.wk.key === weekKey(today), 'the new week starts from the rating now')
log('Rollup test passed')
