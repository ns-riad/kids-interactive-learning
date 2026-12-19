// End-to-end test of family and classroom (Phase 7), against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:family
// A grown-up allows a learner's live games to be saved; on that device the player chooses it when joining, and
// after the game the result is in the learner's progress, gradebook and collection (the game itself only sees the
// nickname). Two teachers share a quiz through a team library: one makes it and shares a quiz, the other joins
// with the code, copies the quiz and hosts it from the shelf.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/family'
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
}
const emailA = `family-a${stamp}@example.com`
const emailB = `family-b${stamp}@example.com`
await account(emailA, 'Dr Alam')
await account(emailB, 'Ms Bose')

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

log('1. a teacher makes a two-question quiz from the template and hosts it')
const host = await newPage('teacherA')
await grownUp(host)
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await signIn(host, emailA, '[data-new-template]')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
const pick = [/রাজধানী|capital of Bangladesh/, /ফোটে|boils/].map((re) => labels.findIndex((t) => re.test(t)))
await check(
  pick.every((i) => i >= 0),
  'the quiz and true-or-false examples are in the template',
)
for (const i of pick) await (await host.$$('[data-template-list] input'))[i].click()
await host.click('[data-template-add]')
await sleep(400)
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Family check')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
await host.waitForSelector('[data-qr]')
const link = await attr(host, '[data-qr]', 'data-qr')

log("2. a grown-up allows saving Mitu's live games, then Mitu joins on that device")
const child = await newPage('Mitu', 390, 844)
await grownUp(child)
await child.evaluateOnNewDocument(() => {
  if (localStorage.getItem('khelaghor.progress.v2')) return
  const kid = { stars: {}, completed: {}, xp: 0, streak: { count: 0, lastDay: null }, lessons: {}, cards: {}, log: [] }
  localStorage.setItem(
    'khelaghor.progress.v2',
    JSON.stringify({
      version: 2,
      profiles: [{ id: 'kmitu', name: 'Mitu', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: 1 }],
      activeId: 'kmitu',
      kids: { kmitu: kid },
      settings: { uiLang: 'en', ageBand: '4-6', breakMinutes: 0, openAllLessons: false, openAllGameLevels: false },
    }),
  )
})
await child.goto(BASE + '#/parents', { waitUntil: 'load' })
await child.waitForSelector('[data-save-live="off"]', { timeout: 20000 }).catch(() => fail('no "save live quiz results" choice on the grown-ups page'))
await child.click('[data-save-live-toggle]')
await child.waitForSelector('[data-save-live="on"]', { timeout: 5000 }).catch(() => fail('the choice did not switch on'))
await check(true, 'the grown-up allowed saving live quiz results for Mitu')
await child.screenshot({ path: OUT + '/parents-toggle.png' })
await child.goto(link, { waitUntil: 'load' })
await waitText(child, /তোমার নাম|Your name/)
await child.waitForSelector('[data-save-learner] input', { timeout: 10000 }).catch(() => fail('no "save to Mitu" choice when joining'))
await check(await child.$eval('[data-save-learner] input', (i) => i.checked), 'joining offers "save to Mitu\'s progress", ticked')
await check(/Mitu/.test(await child.$eval('[data-save-learner]', (e) => e.textContent)), 'the choice names the learner')
await child.screenshot({ path: OUT + '/join-learner.png' })
const nickname = await child.$eval('form span.flex-1', (e) => e.textContent.trim()).catch(() => '')
await clickText(child, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(child, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
const other = await newPage('Bilu', 390, 844)
await other.goto(link, { waitUntil: 'load' })
await waitText(other, /তোমার নাম|Your name/)
await check(!(await other.$('[data-save-learner]')), 'a device without an allowed learner shows no such choice')
await clickText(other, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(other, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
await check(!(await host.evaluate(() => document.body.innerText)).includes('Mitu'), 'the host never sees the learner name')

log('3. play: Mitu answers both right')
await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
async function round(qi, right, wrong) {
  for (const p of [child, other]) {
    await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 20000, `q=${qi}`)
    await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
  }
  await child.$eval(`[data-option="${right}"]`, (b) => b.click())
  await sleep(500)
  await other.$eval(`[data-option="${wrong}"]`, (b) => b.click())
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
}
await round(0, 1, 0)
await clickText(host, /পরের প্রশ্ন|Next question/)
await round(1, 0, 1)
await clickText(host, /^\s*(ফলাফল|Final results)\s*$/)
await waitAttr(child, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
await child.waitForSelector('[data-badge-shelf]', { timeout: 15000 }).catch(() => fail('no badges at the end'))
await child.waitForSelector('[data-mission-news]', { timeout: 10000 }).catch(() => fail("no mission news from Mitu's collection"))
await check(true, "the end screen shows mission news from Mitu's own collection")

log("4. the result is in Mitu's progress, gradebook and collection")
const saved = await child.evaluate(() => JSON.parse(localStorage.getItem('khelaghor.progress.v2')).kids.kmitu.live ?? [])
await check(saved.length === 1, 'one live game saved to Mitu')
await check(
  saved[0].marked === 2 && saved[0].right === 2 && saved[0].rank === 1 && saved[0].players === 2 && saved[0].mode === 'live',
  `saved: ${saved[0].right}/${saved[0].marked} right, rank ${saved[0].rank} of ${saved[0].players}`,
)
await check(saved[0].title === 'Family check' && saved[0].badges.some((b) => b.id === 'podium' && b.n === 1), 'with the title and the badges')
await check(!nickname || !JSON.stringify(saved).includes(nickname), 'the nickname is not saved with the result')
await child.reload({ waitUntil: 'load' })
await waitAttr(child, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
await sleep(1500)
const again = await child.evaluate(() => JSON.parse(localStorage.getItem('khelaghor.progress.v2')).kids.kmitu.live.length)
await check(again === 1, 'a reload does not save the game twice')
await child.goto(BASE + '#/grades', { waitUntil: 'load' })
await child.waitForSelector('[data-live-results="1"]', { timeout: 15000 }).catch(() => fail('the gradebook has no live quiz section'))
await check((await child.$$('[data-live-game]')).length === 1, 'the gradebook lists the game')
await check(/2 of 2 right|২টির ২টি ঠিক/.test(await child.$eval('[data-live-game]', (e) => e.textContent)), 'with 2 of 2 right')
await child.screenshot({ path: OUT + '/gradebook.png', fullPage: true })
await child.goto(BASE + '#/play/me', { waitUntil: 'load' })
await child.waitForSelector('[data-collection-view="learner"]', { timeout: 15000 }).catch(() => fail("the collection does not open on Mitu's own"))
await check((await attr(child, '[data-collection]', 'data-collection')) === '1', "Mitu's collection counts the game")
await child.screenshot({ path: OUT + '/collection.png', fullPage: true })

log('5. teacher A makes a team library and shares the quiz')
await host.goto(BASE + '#/play/shared', { waitUntil: 'load' })
await host.waitForSelector('[data-library-name]', { timeout: 20000 })
await setValue(host, '[data-library-name]', 'Digital logic lab')
await host.click('[data-library-create]')
await host.waitForSelector('[data-library-code]', { timeout: 20000 }).catch(() => fail('the library was not made'))
const code = (await host.$eval('[data-library-code]', (e) => e.textContent)).trim()
await check(/^[A-HJ-NP-Z2-9]{8}$/.test(code), `the library has a code (${code})`)
await host.waitForSelector('[data-share-pick] option[value]:not([value=""])', { timeout: 15000 })
const quizId = await host.$eval('[data-share-pick] option[value]:not([value=""])', (o) => o.value)
await setValue(host, '[data-share-pick]', quizId)
await host.click('[data-share-quiz]')
await host.waitForSelector(`[data-shared-quiz="${quizId}"]`, { timeout: 15000 }).catch(() => fail('the quiz is not on the shelf'))
await check(true, 'the quiz is on the shelf')
await host.screenshot({ path: OUT + '/library-owner.png', fullPage: true })

log('6. teacher B joins with the code, copies the quiz and hosts it from the shelf')
const b = await newPage('teacherB', 390, 844)
await grownUp(b)
await b.goto(BASE + '#/play/shared', { waitUntil: 'load' })
await signIn(b, emailB, '[data-library-code-input]')
await setValue(b, '[data-library-code-input]', code.toLowerCase())
await b.click('[data-library-join]')
await b.waitForSelector(`[data-shared-quiz="${quizId}"]`, { timeout: 20000 }).catch(() => fail('teacher B does not see the shared quiz'))
await check(/Dr Alam/.test(await b.$eval(`[data-shared-quiz="${quizId}"]`, (e) => e.textContent)), 'the shelf names who shared it')
await b.click('[data-shared-copy]')
await waitText(b, /খসড়া হিসেবে কপি|Copied to your quizzes/)
await b.screenshot({ path: OUT + '/library-member.png', fullPage: true })
await b.goto(BASE + '#/play/library', { waitUntil: 'load' })
await waitText(b, /Family check/)
await check(true, "the copy is in teacher B's own quizzes")
await b.goto(BASE + `#/play/shared/${code}`, { waitUntil: 'load' })
await b.waitForSelector('[data-shared-host]', { timeout: 20000 })
await b.click('[data-shared-host]')
await clickText(b, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await b.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting from the shelf did not start'))
await b.waitForSelector('[data-qr]', { timeout: 20000 })
await check(true, 'teacher B hosts the shared quiz')

log('7. teacher A sees two members')
await host.goto(BASE + `#/play/shared/${code}`, { waitUntil: 'load' })
await host.reload({ waitUntil: 'load' }) // the same address: load the page again to read the new member
await waitText(host, /Members \(2\)|সদস্য \(২\)/)
await check(/Ms Bose/.test(await host.evaluate(() => document.body.textContent)), 'teacher B is listed as a member')

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
