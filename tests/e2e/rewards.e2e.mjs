// End-to-end test of rewards and worlds (Phase 6), against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:rewards
// Players pick a picture when joining; the host and the big screen show it. During the game a player sees a note
// for each new badge (quickest right answer, a streak); at the end the phone shows the badges and mission
// progress, the host shows who earned which badge, the journey map uses the chosen world, the report has a
// Badges column, and the player's collection page keeps the game, the badges and the opened avatar frame.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/rewards'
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
const email = `rewards${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Dr Rewards', returnSecureToken: true }),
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

const host = await newPage('host')
await host.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /ইমেইল দিয়ে|With email/)
await setValue(host, 'input[type=email]', email)
await setValue(host, 'input[type=password]', 'secret123')
await clickText(host, /^\s*(সাইন ইন|Sign in)\s*$/)
await host.waitForSelector('[data-new-template]', { timeout: 20000 })

log('1. a quiz of three questions from the template, hosted with the class journey in the ocean world')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
const pick = [/রাজধানী|capital of Bangladesh/, /ফোটে|boils/, /সূর্য কোন দিকে|sun rise/].map((re) => labels.findIndex((t) => re.test(t)))
await check(
  pick.every((i) => i >= 0),
  'the quiz, true-or-false and typed examples are in the template',
)
for (const i of pick) await (await host.$$('[data-template-list] input'))[i].click()
await host.click('[data-template-add]')
await sleep(400)
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Rewards check')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await host.waitForSelector('[role=dialog] input[type=checkbox]')
await host.$$eval('[role=dialog] label', (ls) =>
  ls
    .find((x) => /ক্লাসের অভিযান|Class journey/.test(x.textContent))
    .querySelector('input')
    .click(),
)
await host.waitForSelector('[data-world="ocean"]', { timeout: 5000 }).catch(() => fail('no world choice for the journey'))
await host.click('[data-world="ocean"]')
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
await host.waitForSelector('[data-qr]')
const link = await attr(host, '[data-qr]', 'data-qr')

log('2. players join with a picture')
const asha = await newPage('Asha', 390, 844)
await asha.goto(link, { waitUntil: 'load' })
await waitText(asha, /তোমার নাম|Your name/)
await asha.click('[data-avatar-change]')
await asha.waitForSelector('[data-avatar-picker]')
await check(await asha.$eval('[data-avatar-frame="1"]', (b) => b.disabled), 'frames stay locked before any badge is collected')
await asha.click('[data-avatar-icon="rocket"]')
await asha.click('[data-avatar-color="2"]')
await asha.screenshot({ path: OUT + '/join-avatar.png' })
await clickText(asha, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
const bilu = await newPage('Bilu', 390, 844)
await bilu.goto(link, { waitUntil: 'load' })
await waitText(bilu, /তোমার নাম|Your name/)
await clickText(bilu, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(bilu, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
await host.waitForSelector('[data-avatar="rocket.2.0"]', { timeout: 15000 }).catch(() => fail("the host lobby does not show Asha's picture"))
await check(true, "the host lobby shows Asha's rocket picture")
await host.screenshot({ path: OUT + '/host-lobby.png' })

log('3. play: Asha answers right and first, Bilu wrong')
await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
async function round(qi, right, wrong) {
  for (const p of [asha, bilu]) {
    await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 20000, `q=${qi}`)
    await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
  }
  await right(asha)
  await sleep(600)
  await wrong(bilu)
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
}
const typed = async (p, text) => {
  await setValue(p, 'form input', text)
  await p.$eval('[data-submit]', (b) => b.click())
}
await round(
  0,
  (p) => p.$eval('[data-option="1"]', (b) => b.click()),
  (p) => p.$eval('[data-option="0"]', (b) => b.click()),
)
await asha.waitForSelector('[data-new-badge="quickest"]', { timeout: 15000 }).catch(() => fail('no note for the quickest right answer'))
await check(true, 'Asha sees a "new badge" note for the quickest right answer')
await asha.screenshot({ path: OUT + '/phone-new-badge.png' })
await clickText(host, /পরের প্রশ্ন|Next question/)
await round(
  1,
  (p) => p.$eval('[data-option="0"]', (b) => b.click()),
  (p) => p.$eval('[data-option="1"]', (b) => b.click()),
)
await clickText(host, /পরের প্রশ্ন|Next question/)
await round(
  2,
  (p) => typed(p, 'পূর্ব'),
  (p) => typed(p, 'উত্তর'),
)
await asha.waitForSelector('[data-new-badge="streak"]', { timeout: 15000 }).catch(() => fail('no note for three in a row'))
await check(true, 'Asha sees a note for three right in a row')
await check(!(await bilu.$('[data-new-badge]')), 'Bilu, with nothing right, sees no badge note')

log('4. the end: badges, missions, highlights and the ocean journey')
await clickText(host, /^\s*(ফলাফল|Final results)\s*$/)
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
await asha.waitForSelector('[data-badge-shelf]', { timeout: 15000 }).catch(() => fail('no badges at the end'))
const got = await asha.$$eval('[data-badge-shelf] [data-badge]', (l) => l.map((x) => `${x.dataset.badge}:${x.dataset.badgeTier}`).sort())
await check(JSON.stringify(got) === JSON.stringify(['perfect:2', 'podium:2', 'quickest:1', 'steady:0', 'streak:0']), `Asha's badges: ${got.join(', ')}`)
await asha.waitForSelector('[data-mission-news]', { timeout: 5000 }).catch(() => fail('no mission progress at the end'))
await check(true, 'the end screen shows new mission tiers')
await asha.screenshot({ path: OUT + '/phone-end.png', fullPage: true })
await host.waitForSelector('[data-badge-highlights] [data-highlight="perfect"]', { timeout: 15000 }).catch(() => fail('the host does not show who earned which badge'))
await check(!!(await host.$('[data-badge-highlights] [data-highlight="perfect"] [data-avatar="rocket.2.0"]')), 'the host shows Asha (her rocket picture) as the perfect game')
await check((await attr(host, '[data-journey]', 'data-journey-world')) === 'ocean', 'the journey map uses the ocean world')
await host.screenshot({ path: OUT + '/host-end.png', fullPage: true })

log('5. the report has a Badges column')
await clickText(host, /পুরো ফলাফল|Full report/)
await waitText(host, /সারসংক্ষেপ|Summary/)
await clickText(host, /^\s*(খেলোয়াড়|Players)\s*$/)
await waitText(host, /Badges/)
await check(/Perfect game/.test(await host.evaluate(() => document.body.innerText)), 'the report lists "Perfect game" for Asha')

log("6. Asha's collection keeps the game and opens the bronze frame")
await asha.click('[data-my-collection]')
await asha.waitForSelector('[data-collection="1"]', { timeout: 10000 }).catch(() => fail('the collection does not count the game'))
await check((await attr(asha, '[data-badge-kind="perfect"]', 'data-badge-count')) === '1', 'the badge book counts one perfect game')
await check((await attr(asha, '[data-mission="games"]', 'data-mission-tier')) === '0', 'the games mission reached bronze')
await check(
  !(await asha.$eval('[data-avatar-frame="1"]', (b) => b.disabled)) && (await asha.$eval('[data-avatar-frame="2"]', (b) => b.disabled)),
  'the bronze frame is open, the silver one still locked',
)
await check((await asha.$$('[data-recent-game]')).length === 1, 'the game is listed under recent games')
await asha.screenshot({ path: OUT + '/collection.png', fullPage: true })
await asha.reload({ waitUntil: 'load' })
await asha.waitForSelector('[data-collection="1"]', { timeout: 10000 }).catch(() => fail('the collection was not kept'))
await check(true, 'the collection is still there after a reload (kept on the device)')

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
