// End-to-end test of the student registry (analytics phase A) against the Firebase emulators.
//
// Run (three terminals, from the project folder):
//   1. npx -y firebase-tools@13.35.1 emulators:start --only auth,firestore --project kids-learning-academy-efd6e
//   2. VITE_FIREBASE_EMULATOR=1 npx vite --port 5288 --strictPort
//   3. node tests/e2e/registry.e2e.mjs
// Checks: a device with learners from before the registry registers them with a progress summary;
// a new learner from the form is created with age and district; a rename and a progress reset made
// while the site was closed are caught on the next visit; a second device joins the same learner;
// and the admin backfill script registers a learner saved only in an account.
import puppeteer from 'puppeteer-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
const PROJECT = 'kids-learning-academy-efd6e'
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = process.cwd() + '/tests/e2e/out/registry'
mkdirSync(OUT, { recursive: true })
initializeApp({ projectId: PROJECT })
const db = getFirestore()

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const check = (cond, m) => {
  if (!cond) throw new Error('FAIL: ' + m + (errors.length ? `\nPage errors: ${errors.join(' | ')}` : ''))
  log('  ok:', m)
}
/** Waits until the document exists and `test` passes. */
async function waitDoc(path, test = () => true, ms = 20000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const s = await db.doc(path).get()
    if (s.exists && test(s.data())) return s.data()
    await sleep(500)
  }
  return null
}

const T = Date.now()
const kidId = `kreg${T.toString(36)}`
const seed = {
  version: 2,
  profiles: [{ id: kidId, name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: T - 5 * 86400_000 }],
  activeId: kidId,
  kids: {
    [kidId]: {
      stars: { 'chess:0': 2 },
      completed: { a: true },
      xp: 120,
      streak: { count: 2, lastDay: '2026-12-15' },
      lessons: { 'c1-bangla:19': { stars: 3, best: 1, last: 1, attempts: 1, doneAt: T - 86400_000 } },
      cards: { 'c1-math:3:sum-4': { box: 1, due: 0, lapses: 2, seen: 5, last: 0 } },
      log: [{ at: T - 86400_000, lessonId: 'c1-bangla:19', asked: 8, firstTry: 7, xp: 75 }],
    },
  },
  settings: { uiLang: 'en', ageBand: null, breakMinutes: 0, openAllLessons: false, openAllGameLevels: false, muted: true },
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--no-sandbox'],
})
async function device(name, data) {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 390, height: 844 })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  await page.evaluateOnNewDocument((s) => {
    if (location.protocol === 'about:') return
    if (!localStorage.getItem('khelaghor.progress.v2')) localStorage.setItem('khelaghor.progress.v2', JSON.stringify(s))
  }, data)
  await page.goto(BASE + '#/')
  return page
}

try {
  log('Device A: a learner saved before the registry existed')
  const a = await device('A', seed)
  const reg = await waitDoc(`students/${kidId}`)
  check(reg, 'the existing learner is registered without any sign-in')
  check(reg.nickname === 'Inaya' && reg.classNo === 1 && reg.country === 'BD', 'nickname, class and default country saved')
  check(/^KG-[0-9A-Z]{4}-[0-9A-Z]{2}$/.test(reg.code), `student code ${reg.code}`)
  check(reg.history[0].type === 'registered' && reg.devices.length === 1, 'history starts with "registered", one device')
  check(['phone', 'tablet', 'desktop'].includes(reg.createdBy.device) && reg.createdBy.appVersion, `device info: ${reg.createdBy.device}, ${reg.createdBy.os}`)
  const installA = reg.devices[0]
  const bf = await waitDoc(`analytics_backfill/${kidId}_${installA}`)
  check(bf && bf.progress.xp === 120 && bf.progress.items['c1-math:3:sum-4'][1] === 2 && bf.progress.lessons['c1-bangla:19'].stars === 3, 'one-time progress summary sent (xp, missed item, lesson)')

  log('Device A: add a learner with age and district')
  await a.goto(BASE + '#/profiles')
  await a.waitForSelector('main')
  const add = await a.$$eval('main button', (bs) => bs.findIndex((b) => /Add a learner/.test(b.textContent)))
  check(add >= 0, 'the "Add a learner" button is there')
  await a.$$eval('main button', (bs, i) => bs[i].click(), add)
  await a.waitForSelector('form input')
  check(await a.$('a[href="#/privacy"]'), 'the form links to the privacy page')
  await a.type('form input', 'Rafi')
  const selects = await a.$$('form select')
  await selects[0].select('6')
  const districtSel = (await a.$$('form select'))[2]
  await districtSel.select('Sylhet')
  await a.screenshot({ path: `${OUT}/form.png`, fullPage: true })
  await a.$$eval('form button', (bs) => bs[bs.length - 1].click())
  const rafi = await (async () => {
    const end = Date.now() + 20000
    while (Date.now() < end) {
      const q = await db.collection('students').where('nickname', '==', 'Rafi').get()
      if (!q.empty) return q.docs[0].data()
      await sleep(500)
    }
    return null
  })()
  check(rafi && rafi.age === 6 && rafi.district === 'Sylhet' && rafi.history[0].type === 'created', 'new learner created with age 6 and district Sylhet')

  log('Device A: rename and reset while the site is closed, then visit again')
  await a.evaluate(
    (id, t) => {
      const s = JSON.parse(localStorage.getItem('khelaghor.progress.v2'))
      s.profiles.find((p) => p.id === id).name = 'Inu'
      s.kids[id] = { ...s.kids[id], xp: 0, resetAt: t }
      localStorage.setItem('khelaghor.progress.v2', JSON.stringify(s))
    },
    kidId,
    Date.now(),
  )
  await a.goto('about:blank')
  await a.goto(BASE + '#/')
  const renamed = await waitDoc(`students/${kidId}`, (d) => d.nickname === 'Inu')
  check(renamed, 'the rename reached the registry')
  const types = renamed.history.map((e) => e.type)
  check(types.includes('renamed') && types.includes('progressReset'), `history: ${types.join(', ')}`)

  log('Device B: the same learner on a second device')
  const seedB = JSON.parse(JSON.stringify(seed))
  seedB.profiles[0].name = 'Inu'
  await device('B', seedB)
  const both = await waitDoc(`students/${kidId}`, (d) => d.devices.length === 2)
  check(both && both.history.some((e) => e.type === 'registered' && e.by !== installA), 'second device joined and recorded')

  log('Admin backfill script: a learner saved only in an account')
  const accKid = `kacc${T.toString(36)}`
  await db
    .doc(`children/${accKid}`)
    .set({
      ownerUid: 'parent1',
      memberUids: ['parent1', 'teacher1'],
      classCodes: [],
      profile: { id: accKid, name: 'Mitu', avatar: 'dog', color: '#4aa8ff', classNo: 2, createdAt: T - 9 * 86400_000 },
      progress: { xp: 300, cards: {}, lessons: {} },
    })
  execFileSync('node', ['scripts/analytics/backfill.mjs', '--write'], { env: { ...process.env, GCLOUD_PROJECT: PROJECT }, stdio: 'inherit' })
  const mitu = (await db.doc(`students/${accKid}`).get()).data()
  check(mitu && mitu.accountUid === 'parent1' && mitu.teacherCount === 1 && mitu.classNo === 2, 'account learner registered and linked to the account')
  check((await db.doc(`analytics_backfill/${accKid}_account`).get()).data()?.progress.xp === 300, 'account progress summary saved')
  const linked = (await db.doc(`students/${kidId}`).get()).data()
  check(linked.accountUid === undefined, 'a device-only learner keeps no account link')

  check(errors.length === 0, 'no page errors')
  log('Registry e2e passed')
} finally {
  await browser.close()
}
