// End-to-end test of analytics and administration (Phase 9), against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:insights
// A teacher runs the same quiz twice with two players; the insights page shows both games, each learner across them
// (one flagged), the quiz run twice and the hardest questions, also after a game's summary was lost (it is made again).
// The teacher sends the quiz to the public library; another teacher cannot see it until the administrator approves
// it; then they copy it and report it, and the administrator takes it down. The daily job counts the games.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
const PROJECT = 'kids-learning-academy-efd6e'
initializeApp({ projectId: PROJECT })
const adb = getFirestore()

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/insights'
mkdirSync(OUT, { recursive: true })
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const errors = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const allPages = []
const fail = async (m) => {
  console.log('PAGE ERRORS SO FAR:', errors)
  for (const p of allPages) {
    await p.screenshot({ path: `${OUT}/fail-${p.name}.png` }).catch(() => {})
    console.log(`--- ${p.name}:`, (await p.evaluate(() => document.body.innerText).catch(() => '')).replace(/\s+/g, ' ').slice(0, 300))
  }
  throw new Error('FAIL: ' + m)
}
const check = async (cond, m) => (cond ? log('  ok:', m) : fail(m))
const stamp = Date.now()
async function account(email, displayName) {
  const r = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123', displayName, returnSecureToken: true }),
  }).then((r) => r.json())
  await check(r.localId, `account for ${displayName} created in the auth emulator`)
  return r.localId
}

// ---------- browser helpers ----------
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--no-sandbox'],
})
async function newPage(name, w = 1280, h = 900) {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: w, height: h })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_|Could not reach Cloud Firestore|WebChannel|net::|offline/i.test(m.text())) errors.push(`${name} console: ${m.text()}`)
  })
  page.name = name
  allPages.push(page)
  return page
}
async function clickText(page, re, sel = 'button, a, [role=tab]') {
  for (let i = 0; i < 50; i++) {
    if (await tryClick(page, re, sel)) return
    await sleep(200)
  }
  await fail(`${page.name}: no clickable ${re}`)
}
async function tryClick(page, re, sel) {
  return page.evaluate(
    (src, flags, sel) => {
      const rx = new RegExp(src, flags)
      const el = [...document.querySelectorAll(sel)].find((e) => rx.test(e.textContent ?? '') && !e.disabled && e.offsetParent !== null)
      if (!el) return false
      el.scrollIntoView({ block: 'center' })
      el.click()
      return true
    },
    re.source,
    re.flags,
    sel,
  )
}
async function waitText(page, re, timeout = 20000) {
  await page.waitForFunction((src, flags) => new RegExp(src, flags).test(document.body.innerText), { timeout }, re.source, re.flags).catch(() => fail(`${page.name}: text ${re} not shown`))
}
async function setValue(page, selector, value) {
  await page.waitForSelector(selector, { timeout: 15000 })
  await page.$eval(
    selector,
    (el, v) => {
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v)
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    },
    value,
  )
}
const attr = (page, sel, a) => page.$eval(sel, (el, a) => el.getAttribute(a), a).catch(() => null)
async function waitAttr(page, sel, a, pred, timeout = 30000, what = '') {
  const t0 = Date.now()
  while (Date.now() - t0 < timeout) {
    const v = await attr(page, sel, a)
    if (pred(v)) return v
    await sleep(150)
  }
  await fail(`${page.name}: ${sel}[${a}] never became ${what}; last=${await attr(page, sel, a)}`)
}

async function signIn(page, email, wait) {
  await clickText(page, /ইমেইল দিয়ে|With email/)
  await setValue(page, 'input[type=email]', email)
  await setValue(page, 'input[type=password]', 'secret123')
  await clickText(page, /^\s*(সাইন ইন|Sign in)\s*$/)
  await page.waitForSelector(wait, { timeout: 20000 })
}
const grownUp = (p) => p.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))

const emailA = `insights-a${stamp}@example.com`
const emailB = `insights-b${stamp}@example.com`
const emailBoss = `insights-boss${stamp}@example.com`
const uidA = await account(emailA, 'Dr Alam')
await account(emailB, 'Ms Bose')
const uidBoss = await account(emailBoss, 'Site Admin')
await adb.doc(`admins/${uidBoss}`).set({ note: 'e2e administrator' })

// Ask for typed nicknames in the hosting dialog, so the same learner is matched across games.
async function hostWithNicknames(page) {
  await page.waitForSelector('[role=dialog] select', { timeout: 15000 })
  await page.evaluate(() => {
    const sel = [...document.querySelectorAll('[role=dialog] select')].find((s) => s.querySelector('option[value=nickname]'))
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, 'nickname')
    sel.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await clickText(page, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
  await page.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
  await page.waitForSelector('[data-qr]', { timeout: 20000 })
  return { link: await attr(page, '[data-qr]', 'data-qr'), gameId: await page.evaluate(() => location.hash.split('/').pop()) }
}

async function playGame(link, answers) {
  const players = []
  for (const [name] of answers) {
    const p = allPages.find((x) => x.name === name) ?? (await newPage(name, 390, 844))
    await p.goto(link, { waitUntil: 'load' })
    await waitText(p, /তোমার নাম|Your name/)
    await setValue(p, 'form label input', name)
    await clickText(p, /^\s*(যোগ দাও|Join)\s*$/)
    await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
    players.push(p)
  }
  await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
  for (let qi = 0; qi < 2; qi++) {
    for (const p of players) {
      await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 20000, `q=${qi}`)
      await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
    }
    for (const [i, p] of players.entries()) {
      await p.$eval(`[data-option="${answers[i][1][qi]}"]`, (b) => b.click())
      await sleep(300)
    }
    await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
    await clickText(host, qi === 0 ? /পরের প্রশ্ন|Next question/ : /^\s*(ফলাফল|Final results)\s*$/)
  }
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
}

log('1. a teacher makes a two-question quiz and hosts it')
const host = await newPage('teacherA')
await grownUp(host)
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await signIn(host, emailA, '[data-new-template]')
await check(!!(await host.$('[data-insights-link]')) && !!(await host.$('[data-public-library]')), 'My quizzes links to insights and the public library')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
const pick = [/রাজধানী|capital of Bangladesh/, /ফোটে|boils/].map((re) => labels.findIndex((t) => re.test(t)))
for (const i of pick) await (await host.$$('[data-template-list] input'))[i].click()
await host.click('[data-template-add]')
await sleep(400)
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Insights check')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
const g1 = await hostWithNicknames(host)

log('2. game 1: Ana gets both right, Ben both wrong')
await playGame(g1.link, [
  ['Ana', [1, 0]],
  ['Ben', [0, 1]],
])
await check(true, 'game 1 finished')
await sleep(1500)
await check((await adb.doc(`games/${g1.gameId}/secret/summary`).get()).exists, 'the finished game keeps a summary')

log('3. game 2 of the same quiz: Ana one right, Ben both wrong again')
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /খেলান বা বাড়ির কাজ দিন|Host or set as homework/)
const g2 = await hostWithNicknames(host)
await playGame(g2.link, [
  ['Ana', [1, 1]],
  ['Ben', [0, 1]],
])
await check(true, 'game 2 finished')
await sleep(1500)

log('4. a summary that is missing is made again; the insights page shows both games')
await adb.doc(`games/${g1.gameId}/secret/summary`).delete()
await host.goto(BASE + '#/play/insights', { waitUntil: 'load' })
await waitAttr(host, '[data-insights]', 'data-insights', (v) => v === '2', 30000, '2 games')
await check((await attr(host, '[data-learners]', 'data-learners')) === '2', 'two learners across the games')
await check(!!(await host.$('[data-learner="Ben"] [data-flag="low"]')), 'Ben is flagged with a low average')
await check(!(await host.$('[data-learner="Ana"] [data-flag]')), 'Ana is not flagged')
await check((await attr(host, '[data-runs]', 'data-runs')) === '1', 'the quiz shows as played twice')
await check(Number(await attr(host, '[data-hard]', 'data-hard')) === 2, 'both questions are in the hardest list')
await check((await adb.doc(`games/${g1.gameId}/secret/summary`).get()).exists, 'the missing summary was written again')
await host.click('[data-attention]')
await check((await host.$$('[data-learner]')).length === 1, '"Needs attention" leaves only Ben')
await host.screenshot({ path: OUT + '/insights-1280.png', fullPage: true })
await host.setViewport({ width: 390, height: 844 })
await sleep(300)
await check(await host.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'the page does not scroll sideways on a phone (the table scrolls in its own box)')
await host.screenshot({ path: OUT + '/insights-390.png', fullPage: true })
await host.setViewport({ width: 1280, height: 900 })

log('5. the teacher sends the quiz to the public library')
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await host.waitForSelector('[data-share-open]', { timeout: 20000 })
await host.click('[data-share-open]')
await host.waitForSelector('[data-share-subject]', { timeout: 15000 })
await setValue(host, '[data-share-subject]', 'General knowledge')
await check(/short/.test((await attr(host, '[data-share-flags]', 'data-share-flags')) ?? ''), 'the check points out that the quiz is short')
await host.screenshot({ path: OUT + '/share.png' })
await host.click('[data-share-send]')
await host.waitForSelector('[data-share-sent]', { timeout: 15000 }).catch(() => fail('the quiz was not sent'))
await check(true, 'sent for review')

log('6. another teacher does not see it before review')
const b = await newPage('teacherB', 390, 844)
await grownUp(b)
await b.goto(BASE + '#/play/public', { waitUntil: 'load' })
await signIn(b, emailB, '[data-public-tab]')
await waitText(b, /এখনো কোনো কুইজ নেই|No quizzes yet/)
await check(!(await b.$('[data-public-quiz]')), 'nothing is shown before review')

log('7. the administrator approves it')
const boss = await newPage('admin')
await grownUp(boss)
await boss.goto(BASE + '#/admin/library', { waitUntil: 'load' })
await signIn(boss, emailBoss, '[data-review-view]')
await boss.waitForSelector('[data-submission-review="Insights check"]', { timeout: 20000 }).catch(() => fail('the quiz is not in the review queue'))
await check(/short/.test((await attr(boss, '[data-review-flags]', 'data-review-flags')) ?? ''), 'the administrator sees the check result')
await boss.screenshot({ path: OUT + '/admin-queue.png', fullPage: true })
await boss.click('[data-approve]')
await waitText(boss, /এখানে কিছু নেই|Nothing here/)
await check(true, 'approved')

log('8. the other teacher sees it, looks inside, copies it and reports it')
await b.reload({ waitUntil: 'load' })
await b.waitForSelector('[data-public-quiz="Insights check"]', { timeout: 20000 }).catch(() => fail('the approved quiz is not shown'))
await check(/Dr Alam/.test(await b.$eval('[data-public-quiz="Insights check"]', (e) => e.textContent)), 'it names who shared it')
await b.click('[data-public-peek]')
await b.waitForSelector('[data-quiz-peek] li', { timeout: 5000 })
await check((await b.$$('[data-quiz-peek] li')).length === 2, 'looking inside lists the two questions')
await b.click('[data-public-copy]')
await waitText(b, /খসড়া হিসেবে কপি|Copied to your quizzes/)
await b.screenshot({ path: OUT + '/public-390.png', fullPage: true })
await b.click('[data-public-report]')
await b.waitForSelector('[data-report-dialog]')
await b.click('[data-report-send]')
await waitText(b, /ধন্যবাদ|Thank you/)
await b.click('[data-public-report]')
await b.waitForSelector('[data-report-dialog]')
await b.click('[data-report-send]')
await waitText(b, /আগেই জানিয়েছেন|already reported/)
await check(true, 'one report per teacher')
await b.goto(BASE + '#/play/library', { waitUntil: 'load' })
await waitText(b, /Insights check/)
await check(true, "the copy is in the other teacher's quizzes")

log('9. the administrator sees the report and takes the quiz down')
boss.on('dialog', (d) => d.accept('Wrong answers reported'))
await boss.reload({ waitUntil: 'load' })
await boss.waitForSelector('[data-review-view="reports"]', { timeout: 20000 })
await boss.click('[data-review-view="reports"]')
await boss.waitForSelector('[data-reported] [data-take-down]', { timeout: 20000 }).catch(() => fail('the report is not listed'))
await boss.screenshot({ path: OUT + '/admin-reports.png', fullPage: true })
await boss.click('[data-reported] [data-take-down]')
await waitText(boss, /কোনো অভিযোগ নেই|No reports/)
await check(true, 'taken down, reports cleared')

log('10. the author sees it was taken down; the other teacher no longer sees it')
await host.goto(BASE + '#/play/public', { waitUntil: 'load' })
await host.waitForSelector('[data-public-tab="mine"]', { timeout: 20000 })
await host.click('[data-public-tab="mine"]')
await host.waitForSelector('[data-submission="removed"]', { timeout: 20000 }).catch(() => fail('the author does not see the quiz as taken down'))
await check(/Wrong answers reported/.test(await host.$eval('[data-submission="removed"]', (e) => e.textContent)), 'with the note from the administrator')
await b.goto(BASE + '#/play/public', { waitUntil: 'load' })
await waitText(b, /এখনো কোনো কুইজ নেই|No quizzes yet/)
await check(!(await b.$('[data-public-quiz]')), 'the other teacher no longer sees it')

log('11. the daily job counts the games of the day')
const day = new Date(Date.now() + 6 * 3_600_000).toISOString().slice(0, 10)
execFileSync('node', ['scripts/analytics/rollup.mjs', `--date=${day}`, '--force'], { env: { ...process.env, GCLOUD_PROJECT: PROJECT }, encoding: 'utf8' })
const daily = (await adb.doc(`analytics_daily/${day}`).get()).data()
await check(daily?.liveGames?.hosted >= 2 && daily.liveGames.hosts[uidA] === 2, `the day counts ${daily?.liveGames?.hosted} games, 2 by this teacher`)
await check(daily.liveGames.hostNames[uidA] === 'Dr Alam' && daily.liveGames.types.quiz >= 2, 'with the host name and the question types')
await boss.goto(BASE + '#/admin/live', { waitUntil: 'load' })
await boss.reload({ waitUntil: 'load' })
await waitText(boss, /Dr Alam/)
await check(true, 'the Live tab lists the teacher among the top hosts')
await boss.screenshot({ path: OUT + '/admin-live.png', fullPage: true })

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
