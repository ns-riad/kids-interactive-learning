// End-to-end test of activity sessions (analytics phase B) against the Firebase emulators.
//
// Run (three terminals, from the project folder):
//   1. npx -y firebase-tools@13.35.1 emulators:start --only auth,firestore --project kids-learning-academy-efd6e
//   2. VITE_FIREBASE_EMULATOR=1 npx vite --port 5288 --strictPort
//   3. node tests/e2e/activity.e2e.mjs
// One visit: home, a lesson quiz (first-try answers, a wrong pick), a chess level; the page is hidden
// and the session is saved. Then offline: more activity is kept and sent when the connection returns.
import puppeteer from 'puppeteer-core'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
initializeApp({ projectId: 'kids-learning-academy-efd6e' })
const db = getFirestore()

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const check = (cond, m) => {
  if (!cond) throw new Error('FAIL: ' + m + (errors.length ? `\nPage errors: ${errors.join(' | ')}` : ''))
  log('  ok:', m)
}

const T = Date.now()
const kidId = `kact${T.toString(36)}`
const seed = {
  version: 2,
  profiles: [{ id: kidId, name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: T - 86400_000, country: 'BD', district: 'Dhaka' }],
  activeId: kidId,
  kids: {},
  settings: { uiLang: 'en', ageBand: null, breakMinutes: 0, openAllLessons: true, openAllGameLevels: true, muted: true },
}

async function sessionsOf(childId) {
  const q = await db.collection('analytics_sessions').where('childId', '==', childId).get()
  return q.docs.map((d) => ({ id: d.id, ...d.data() }))
}
async function waitFor(fn, ms = 20000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const v = await fn()
    if (v) return v
    await sleep(500)
  }
  return null
}
const hide = (page) =>
  page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
const show = (page) =>
  page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
  })

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--no-sandbox'],
})
try {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 390, height: 844 })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/activity|registry/.test(m.text())) errors.push(m.text())
  })
  await page.evaluateOnNewDocument((s) => {
    if (location.protocol === 'about:') return
    if (!localStorage.getItem('khelaghor.progress.v2')) localStorage.setItem('khelaghor.progress.v2', JSON.stringify(s))
  }, seed)

  log('A visit: home, a lesson quiz, a chess level')
  await page.goto(BASE + '#/')
  await sleep(1500)
  await page.goto(BASE + '#/book/c1-bangla/19?step=quiz')
  await page.waitForSelector('[data-choice]', { timeout: 15000 })
  let wrongPicks = 0
  for (let q = 0; q < 2; q++) {
    // Try the choices in order until the right one: wrong ones are recorded.
    for (let tries = 0; tries < 6; tries++) {
      const choices = await page.$$('[data-choice]:not(.opacity-50)')
      await choices[0].click()
      await sleep(400)
      if (await page.$('.bg-leaf[data-choice]')) break
      wrongPicks++
    }
    await sleep(2200)
  }
  log(`  (answered 2 questions with ${wrongPicks} wrong picks)`)
  await page.goto(BASE + '#/explore/chess/0')
  await page.waitForSelector('main')
  await sleep(1200)

  log('The page is hidden: the session is saved')
  await hide(page)
  const saved = await waitFor(async () => (await sessionsOf(kidId)).find((s) => s.answers >= 2 && s.games?.chess), 40000)
  check(saved, 'one session saved for the learner')
  check(saved.installId && saved.device && saved.appVersion && saved.expireAt, `install id and device (${saved.device}, ${saved.os}), expires ${saved.expireAt.toDate().toISOString().slice(0, 10)}`)
  check(saved.pages['/'] >= 1 && saved.pages['/book/c1-bangla/:n'] >= 1 && saved.pages['/explore/chess/:n'] >= 1, `pages: ${Object.keys(saved.pages).join(', ')}`)
  check(saved.lessons['c1-bangla:19']?.opened >= 1, 'the lesson was opened')
  check(Object.keys(saved.items).length === 2 && saved.answers === 2, `first-try answers per question: ${JSON.stringify(saved.items)}`)
  if (wrongPicks) check(Object.keys(saved.wrong).length >= 1 && saved.right < 2, 'the wrong choice is recorded')
  // Development mode runs page effects twice, so counts here can be 2 where the live site records 1.
  check(saved.games.chess.started['0'] >= 1, 'chess level 1 started')
  check(saved.classNo === 1 && saved.country === 'BD', 'class and country of the learner')
  const sessionId = saved.id

  log('Offline: more activity waits, then goes when back online')
  await show(page)
  await page.setOfflineMode(true)
  await page.goto(BASE + '#/explore').catch(() => {})
  await page.evaluate(() => (location.hash = '#/stickers'))
  await sleep(800)
  await hide(page)
  await sleep(2500)
  const still = (await db.doc(`analytics_sessions/${sessionId}`).get()).data()
  check(!still.pages['/stickers'], 'nothing sent while offline')
  check(await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('khelaghor.activity.v1')).current.pages).includes('/stickers')), 'the visit is kept on the device')
  await show(page)
  await page.setOfflineMode(false)
  const after = await waitFor(async () => {
    const d = (await db.doc(`analytics_sessions/${sessionId}`).get()).data()
    return d.pages['/stickers'] ? d : null
  })
  check(after && after.startedAt === saved.startedAt, 'sent after reconnecting, same session')
  check((await sessionsOf(kidId)).length === 1, 'still one session for the visit')

  check(errors.length === 0, 'no page errors')
  log('Activity e2e passed')
} finally {
  await browser.close()
}
