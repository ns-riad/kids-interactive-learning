// End-to-end test of homework (a self-paced link open for a set time) and solo practice, against the
// Firebase emulators. Same setup as live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   node tests/e2e/homework.e2e.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/homework'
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
const email = `homework${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Ms Homework', returnSecureToken: true }),
}).then((r) => r.json())
await check(su.localId, 'teacher account created in the auth emulator')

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

// ---------- the teacher makes a quiz and sets it as homework ----------
log('1. sign in and make a quiz')
const host = await newPage('host')
await host.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /ইমেইল দিয়ে|With email/)
await setValue(host, 'input[type=email]', email)
await setValue(host, 'input[type=password]', 'secret123')
await clickText(host, /^\s*(সাইন ইন|Sign in)\s*$/)
await waitText(host, /নতুন কুইজ|New quiz/)
const quizId = await host.evaluate(async () => {
  const api = await import('/src/play/firebase/api.ts')
  const qs = await import('/src/play/engine/questions.ts')
  const types = await import('/src/play/engine/types.ts')
  const q = (type, over) => ({ ...qs.blankQuestion(type, 20), ...over })
  const quiz = {
    id: api.newQuizId(),
    ownerUid: '',
    ownerName: '',
    title: 'বাড়ির কাজ পরীক্ষা',
    description: '',
    folder: '',
    status: 'published',
    lang: 'bn',
    settings: types.defaultSettings,
    questions: [
      q('quiz', { prompt: 'কোনটি ফল?', options: [{ text: 'আম' }, { text: 'ইট' }], correct: [0] }),
      q('number', { prompt: 'সপ্তাহে কত দিন?', number: { answer: 7, tolerance: 0 }, time: 10 }),
      q('match', { prompt: 'মিল করো', options: [{ text: 'বিড়াল' }, { text: 'গরু' }], pairs: [{ text: 'ছানা' }, { text: 'বাছুর' }] }),
      q('blanks', { cloze: 'সূর্য [পূর্ব] দিকে ওঠে।', time: null }),
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    version: 0,
  }
  await api.saveQuiz(quiz)
  return quiz.id
})
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await waitText(host, /বাড়ির কাজ পরীক্ষা/)
await clickText(host, /খেলান বা বাড়ির কাজ দিন|Host or set as homework/)
await host.waitForSelector('[data-mode="homework"]')
await host.$eval('[data-mode="homework"]', (b) => b.click())
await host.$eval('[role=dialog] select:not([data-hours])', (s) => {
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'nickname')
  s.dispatchEvent(new Event('change', { bubbles: true }))
})
await setValue(host, '[data-hours]', '1')
await host.screenshot({ path: OUT + '/host-setup.png' })
await clickText(host, /বাড়ির কাজ দিন|Set homework/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
const gameId = await host.evaluate(() => location.hash.split('/').pop())
await host.waitForSelector('[data-homework]')
await host.waitForFunction(() => document.querySelector('[data-qr] svg path'), { timeout: 10000 })
const link = await attr(host, '[data-qr]', 'data-qr')
await check(/join\/\d{6}$/.test(link), 'homework has a join link with a PIN')
await waitText(host, /বাড়ির কাজ খোলা|Homework open until/)
await check(true, 'the host sees that the homework is open and until when')

// ---------- two players, each at their own pace ----------
log('2. players join and play at their own pace')
const players = []
for (const name of ['Asha', 'Babu']) {
  const p = await newPage(name, 390, 844)
  await p.goto(link, { waitUntil: 'load' })
  await waitText(p, /তোমার নাম|Your name/)
  await setValue(p, 'form input:not([inputmode])', name)
  await clickText(p, /যোগ দাও|Join/)
  await p.waitForSelector('[data-step="intro"]', { timeout: 20000 })
  players.push(p)
}
const [asha, babu] = players
await check(true, 'both players see the homework introduction')
await asha.screenshot({ path: OUT + '/player-intro.png' })
await waitAttr(host, '[data-homework]', 'data-players', (v) => v === '2', 15000, '2')

const sent = (p) => waitAttr(p, '[data-homework]', 'data-sent', (v) => v === 'true', 15000, 'sent')
const step = (p, q) => waitAttr(p, '[data-homework]', 'data-q', (v) => v === String(q), 15000, `q=${q}`)
const next = (p) => p.$eval('[data-next]', (b) => b.click())

// Asha: everything right.
await asha.$eval('[data-start]', (b) => b.click())
await asha.waitForSelector('[data-option]')
await asha.$eval('[data-option="0"]', (b) => b.click()).catch(() => {})
await sent(asha)
// The first question may be shown with its options in another order: check it was the right one later in the report.
await next(asha)
await step(asha, 1)
await setValue(asha, 'input[inputmode=decimal]', '৭')
await asha.$eval('[data-submit]', (b) => b.click())
await sent(asha)
await next(asha)
await step(asha, 2)
await asha.waitForSelector('[data-left="0"]')
const key = await host.evaluate(async (id) => (await import('/src/play/firebase/api.ts')).getKeys(id), gameId)
for (let i = 0; i < 2; i++) {
  await asha.$eval(`[data-left="${i}"]`, (b) => b.click())
  await asha.$eval(`[data-right="${key[2].correct[i]}"]`, (b) => b.click())
}
await asha.$eval('[data-submit]', (b) => b.click())
await sent(asha)
await next(asha)
await step(asha, 3)
await setValue(asha, '[data-blank="0"]', 'পূর্ব')
await asha.screenshot({ path: OUT + '/player-blanks.png' })
await asha.$eval('[data-submit]', (b) => b.click())
await sent(asha)
await next(asha)
await asha.waitForSelector('[data-step="done"]')
await check(true, 'Asha finished all four questions')

// Babu: wrong first answer, lets the 10-second question run out, reloads, then one right and one wrong.
await babu.$eval('[data-start]', (b) => b.click())
await babu.waitForSelector('[data-option]')
const wrongOption = key[0].correct[0] === 0 ? 1 : 0
await babu.$eval(`[data-option="${wrongOption}"]`, (b) => b.click())
await sent(babu)
await next(babu)
await step(babu, 1)
await waitText(babu, /সময় শেষ|Time is up/, 20000)
await check(true, 'a question left alone runs out of time on the player’s own clock')
await sleep(2500) // past the server's grace time too
const late = await babu.evaluate(async (id) => {
  const api = await import('/src/play/firebase/api.ts')
  const pa = await import('/src/play/firebase/playApp.ts')
  const g = await new Promise((r) => {
    const off = api.watchGame(pa.playApp().db, id, (x) => {
      off()
      r(x)
    })
  })
  const s = await api.myStart(id, 1)
  try {
    await api.submitHomeworkAnswer(g, s, 7)
    return 'accepted'
  } catch (e) {
    return e.code ?? e.message
  }
}, gameId)
await check(late === 'permission-denied', `a late answer is refused by the server (${late})`)
await next(babu)
await step(babu, 2)
await babu.waitForSelector('[data-left="0"]')
await babu.reload({ waitUntil: 'load' })
await step(babu, 2)
await babu.waitForSelector('[data-left="0"]', { timeout: 15000 })
await check(true, 'after a reload the player is back on the same question')
for (let i = 0; i < 2; i++) {
  await babu.$eval(`[data-left="${i}"]`, (b) => b.click())
  await babu.$eval(`[data-right="${key[2].correct[i]}"]`, (b) => b.click())
}
await babu.$eval('[data-submit]', (b) => b.click())
await sent(babu)
await next(babu)
await step(babu, 3)
await setValue(babu, '[data-blank="0"]', 'পশ্চিম')
await babu.$eval('[data-submit]', (b) => b.click())
await sent(babu)
await next(babu)
await babu.waitForSelector('[data-step="done"]')
await check(true, 'Babu finished')

// ---------- the host sees progress, closes and shares the scores ----------
log('3. progress, closing, scores')
await host
  .waitForFunction(
    () =>
      [...document.querySelectorAll('[data-progress]')]
        .map((x) => x.dataset.progress)
        .sort()
        .join(',') === '3,4',
    { timeout: 15000 },
  )
  .catch(() => fail('progress 4 and 3'))
await check(true, 'the host sees each player’s progress (4 of 4 and 3 of 4)')
await host.screenshot({ path: OUT + '/host-progress.png', fullPage: true })
host.on('dialog', (d) => d.accept())
await clickText(host, /বন্ধ করে স্কোর জানান|Close and share scores/)
await waitAttr(host, '[data-homework]', 'data-phase', (v) => v === 'ended', 15000, 'ended')
await asha.waitForSelector('[data-score]', { timeout: 15000 })
await check(true, 'after closing, players see their score and place')
await asha.screenshot({ path: OUT + '/player-score.png' })

// The released result goes into the player's activity session (analytics phase B) when the page is hidden.
process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
initializeApp({ projectId: 'kids-learning-academy-efd6e' })
const ashaScore = Number(await asha.$eval('[data-score]', (e) => e.getAttribute('data-score')))
await asha.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
})
let liveRow = null
for (let i = 0; i < 60 && !liveRow; i++) {
  const q = await getFirestore().collection('analytics_sessions').get()
  liveRow = q.docs.flatMap((d) => d.data().live).find((r) => r.gameId === gameId)
  if (!liveRow) await sleep(500)
}
await check(liveRow && liveRow.mode === 'homework' && liveRow.score === ashaScore && liveRow.rank >= 1, `the released result is in the player's activity session (${JSON.stringify(liveRow)})`)

const data = await host.evaluate(async (id) => {
  const api = await import('/src/play/firebase/api.ts')
  const t = await import('/src/play/export/tables.ts')
  const d = await api.loadGameData(id)
  const tables = t.reportTables(d.game, d.report)
  return { players: d.report.players.map((p) => ({ n: p.nickname, c: p.correct, u: p.unanswered, w: p.wrong, s: p.score })), mode: tables[0].rows.find((r) => r[0] === 'Mode')?.[1] }
}, gameId)
const A = data.players.find((p) => p.n === 'Asha')
const B = data.players.find((p) => p.n === 'Babu')
await check(A.c === 4 && A.u === 0, `report: Asha 4 right (${JSON.stringify(A)})`)
await check(B.c === 1 && B.u === 1 && B.w === 2, `report: Babu 1 right, 2 wrong, 1 missed (${JSON.stringify(B)})`)
await check(data.mode === 'Homework (self-paced)', 'the report says it was homework')
await host.goto(BASE + '#/play/reports/' + gameId, { waitUntil: 'load' })
await waitText(host, /গড় স্কোর|Average score/)
await host.screenshot({ path: OUT + '/report.png', fullPage: true })
await check(true, 'the same report page opens for homework')

const late2 = await newPage('late', 390, 844)
await late2.goto(link, { waitUntil: 'load' })
await waitText(late2, /শেষ হয়ে গেছে|has ended|বন্ধ হয়ে গেছে|has closed/)
await check(true, 'nobody can join closed homework')

// ---------- solo practice ----------
log('4. solo practice')
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /একা অনুশীলন|Practise alone/)
await host.waitForSelector('[data-practice]')
await host.waitForSelector('[data-option]')
const r = await host.evaluate(async (id) => {
  const api = await import('/src/play/firebase/api.ts')
  return (await api.getQuiz(id)).questions[0].options.map((o) => o.text)
}, quizId)
// Find the tile that says the right answer.
await host.$$eval('[data-option]', (bs, right) => bs.find((b) => b.textContent.includes(right)).click(), r[0])
await host.waitForSelector('[data-feedback="right"]')
await check(true, 'practice marks a right answer at once')
await host.screenshot({ path: OUT + '/practice-feedback.png', fullPage: true })
await host.$eval('[data-next]', (b) => b.click())
await setValue(host, 'input[inputmode=decimal]', '8')
await host.$eval('[data-submit]', (b) => b.click())
await host.waitForSelector('[data-feedback="wrong"]')
await check(true, 'and a wrong one, with the right answer shown')
await host.$eval('[data-next]', (b) => b.click())
for (const sel of ['[data-left="0"]', '[data-right="0"]', '[data-left="1"]', '[data-right="1"]', '[data-submit]']) await host.$eval(sel, (b) => b.click())
await host.waitForSelector('[data-feedback]')
await host.$eval('[data-next]', (b) => b.click())
await setValue(host, '[data-blank="0"]', 'পূর্ব')
await host.$eval('[data-submit]', (b) => b.click())
await host.waitForSelector('[data-feedback="right"]')
await host.$eval('[data-next]', (b) => b.click())
await host.waitForSelector('[data-practice-done]')
await host.screenshot({ path: OUT + '/practice-done.png', fullPage: true })
await check(true, 'practice ends with a summary')
const overflow = await host.evaluate(() => document.documentElement.scrollWidth - innerWidth)
await check(overflow <= 0, 'no sideways scrolling')

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await browser.close()
if (errors.length) throw new Error('page errors')
console.log('ALL STEPS PASSED')
