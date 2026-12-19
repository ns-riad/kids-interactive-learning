// Accessibility and phone-size audit of the live quiz (Phase 10), against the Firebase emulators. Same setup as
// tests/e2e/live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:a11y
// A teacher makes a quiz and hosts it; a player joins on a phone and plays. Every screen on the way (player and
// host, the big screen, reports, insights, libraries, the admin review) is checked with axe-core (WCAG 2.1 A and
// AA) at 390 px in Bangla and 1280 px in English; player screens also at 320 px wide and on a phone turned sideways (740 by 360) for sideways
// scrolling, and for controls too small to tap; the join form and the editor are walked with the Tab key for visible focus.
// Serious and critical problems fail the run. Results: tests/a11y/out/report.json.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080'
initializeApp({ projectId: 'kids-learning-academy-efd6e' })
const adb = getFirestore()
const AXE = readFileSync(process.cwd() + '/node_modules/axe-core/axe.min.js', 'utf8')

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/a11y/out'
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

// ---------- the audit ----------
const found = []
const setLang = (page, lang) =>
  page.evaluate((lang) => {
    const k = 'khelaghor.progress.v2'
    const p = JSON.parse(localStorage.getItem(k) ?? 'null') ?? {
      version: 2,
      profiles: [],
      activeId: null,
      kids: {},
      settings: { ageBand: null, breakMinutes: 0, openAllLessons: false, openAllGameLevels: false },
    }
    p.settings.uiLang = lang
    localStorage.setItem(k, JSON.stringify(p))
  }, lang)
async function axe(page, name) {
  await sleep(500) // let entrance motion settle
  if (!(await page.evaluate(() => 'axe' in window))) await page.addScriptTag({ content: AXE })
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })
    return res.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 6).map((n) => ({ target: n.target.join(' '), summary: (n.failureSummary ?? '').split('\n').slice(0, 3).join(' ') })),
      count: v.nodes.length,
    }))
  })
  const width = page.viewport().width
  await page.screenshot({ path: `${OUT}/${name.replace(/[^a-z0-9]+/gi, '-')}-${width}.png` })
  for (const v of r) found.push({ screen: name, width, ...v })
  log(`  ${name} @${width}: ${r.length ? r.map((v) => `${v.id} (${v.impact}, ${v.count})`).join(', ') : 'no problems'}`)
}
// Sideways scrolling and controls too small to tap, on a narrow phone.
async function phoneCheck(page, name) {
  const vp = page.viewport()
  await page.setViewport({ width: 320, height: 640 })
  await sleep(400)
  const r = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    small: [...document.querySelectorAll('button, a, input, select, [role=button]')]
      .filter((e) => e.offsetParent !== null && e.type !== 'hidden')
      .map((e) => ({ e, b: e.getBoundingClientRect() }))
      .filter(({ b }) => b.width > 0 && (b.width < 24 || b.height < 24))
      .map(
        ({ e, b }) =>
          `${e.tagName.toLowerCase()}${e.getAttribute('aria-label') ? `[${e.getAttribute('aria-label')}]` : ''} "${(e.textContent ?? '').trim().slice(0, 20)}" ${Math.round(b.width)}x${Math.round(b.height)}`,
      ),
  }))
  if (r.overflow > 1) found.push({ screen: name, width: 320, id: 'sideways-scroll', impact: 'serious', help: `The page is ${r.overflow} px wider than a 320 px phone`, nodes: [], count: 1 })
  if (r.small.length)
    found.push({
      screen: name,
      width: 320,
      id: 'target-size',
      impact: 'moderate',
      help: 'Controls smaller than 24 by 24 px',
      nodes: r.small.slice(0, 6).map((t) => ({ target: t })),
      count: r.small.length,
    })
  log(`  ${name} @320: ${r.overflow > 1 ? `scrolls sideways by ${r.overflow} px` : 'fits'}${r.small.length ? `, ${r.small.length} small controls` : ''}`)
  // A phone turned sideways.
  await page.setViewport({ width: 740, height: 360 })
  await sleep(300)
  const side = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (side > 1) found.push({ screen: name, width: 740, id: 'sideways-scroll', impact: 'serious', help: `Turned sideways, the page is ${side} px too wide`, nodes: [], count: 1 })
  log(`  ${name} @740x360: ${side > 1 ? `scrolls sideways by ${side} px` : 'fits'}`)
  await page.setViewport(vp)
}
// Tab through a page: every stop must show where the focus is.
async function tabWalk(page, name, stops = 12) {
  await page.evaluate(() => document.activeElement?.blur?.())
  const seen = []
  for (let i = 0; i < stops; i++) {
    await page.keyboard.press('Tab')
    await sleep(60)
    const f = await page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body) return null
      const s = getComputedStyle(e)
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none')
      return { tag: e.tagName.toLowerCase(), label: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 30), ring: !!ring }
    })
    if (f) seen.push(f)
  }
  const hidden = seen.filter((f) => !f.ring)
  if (hidden.length)
    found.push({
      screen: name,
      width: page.viewport().width,
      id: 'focus-visible',
      impact: 'serious',
      help: 'Keyboard focus is not shown',
      nodes: hidden.map((h) => ({ target: `${h.tag} "${h.label}"` })),
      count: hidden.length,
    })
  log(`  ${name}: Tab reached ${seen.length} stops, ${hidden.length} without a visible focus ring`)
}
// A page that can be opened again: Bangla at 390 px, English at 1280 px.
async function both(page, name, { phone = false } = {}) {
  await page.setViewport({ width: 390, height: 844 })
  await setLang(page, 'bn')
  await page.reload({ waitUntil: 'load' })
  await sleep(1500)
  await axe(page, name)
  if (phone) await phoneCheck(page, name)
  await page.setViewport({ width: 1280, height: 900 })
  await setLang(page, 'en')
  await page.reload({ waitUntil: 'load' })
  await sleep(1500)
  await axe(page, name)
}

const email = `a11y${stamp}@example.com`
const bossEmail = `a11y-boss${stamp}@example.com`
await account(email, 'Dr Alam')
const bossUid = await account(bossEmail, 'Site Admin')
await adb.doc(`admins/${bossUid}`).set({ note: 'a11y' })

log('1. player pages before a game')
const kid = await newPage('player', 390, 844)
await kid.goto(BASE + '#/play', { waitUntil: 'load' })
await both(kid, 'play home', { phone: true })
await kid.goto(BASE + '#/play/join', { waitUntil: 'load' })
await both(kid, 'join (PIN)', { phone: true })
await tabWalk(kid, 'join (PIN)')

log('2. host pages')
const host = await newPage('host')
await grownUp(host)
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await signIn(host, email, '[data-new-template]')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await axe(host, 'editor template dialog')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
for (const re of [/রাজধানী|capital of Bangladesh/, /ফোটে|boils/]) await (await host.$$('[data-template-list] input'))[labels.findIndex((t) => re.test(t))].click()
await host.click('[data-template-add]')
await sleep(400)
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Access check')
await axe(host, 'editor')
await tabWalk(host, 'editor', 20)
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await host.waitForSelector('[role=dialog]')
await axe(host, 'host setup dialog')
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 })
await host.waitForSelector('[data-qr]', { timeout: 20000 })
const link = await attr(host, '[data-qr]', 'data-qr')
const gameId = await host.evaluate(() => location.hash.split('/').pop())
await axe(host, 'host lobby')

log('3. the player joins and plays; the host console and the big screen on the way')
await kid.goto(link, { waitUntil: 'load' })
await waitText(kid, /তোমার নাম|Your name/)
await both(kid, 'join (name)', { phone: true })
await tabWalk(kid, 'join (name)')
await clickText(kid, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(kid, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
await axe(kid, 'player lobby')
await phoneCheck(kid, 'player lobby')
const screen = await newPage('screen')
await grownUp(screen)
await screen.goto(BASE + '#/play/library', { waitUntil: 'load' })
await signIn(screen, email, '[data-new-template]')
await screen.goto(BASE + `#/play/screen/${gameId}`, { waitUntil: 'load' })
await sleep(1500)
await axe(screen, 'big screen lobby')
await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
await waitAttr(kid, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await axe(kid, 'player question')
await phoneCheck(kid, 'player question')
await axe(host, 'host question')
await axe(screen, 'big screen question')
await kid.$eval('[data-option="1"]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await waitAttr(kid, '[data-phase]', 'data-phase', (v) => v === 'reveal' || v === 'leaderboard', 30000, 'reveal')
await axe(kid, 'player reveal')
await phoneCheck(kid, 'player reveal')
await axe(host, 'host reveal')
await axe(screen, 'big screen reveal')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(kid, '[data-phase]', 'data-q', (v) => v === '1', 30000, 'q=1')
await waitAttr(kid, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await axe(kid, 'player true or false')
await kid.$eval('[data-option="0"]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await clickText(host, /^\s*(ফলাফল|Final results)\s*$/)
await waitAttr(kid, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
await axe(kid, 'player end')
await phoneCheck(kid, 'player end')
await axe(host, 'host end (podium)')
await axe(screen, 'big screen end')

log('4. grown-up pages after the game')
for (const [path, name] of [
  ['#/play/library', 'my quizzes'],
  ['#/play/reports', 'past games'],
  [`#/play/reports/${gameId}`, 'report'],
  ['#/play/insights', 'insights'],
  ['#/play/public', 'public library'],
  ['#/play/shared', 'team libraries'],
  ['#/play/series', 'series'],
]) {
  await host.goto(BASE + path, { waitUntil: 'load' })
  await both(host, name)
}
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await host.waitForSelector('[data-share-open]', { timeout: 20000 })
await host.click('[data-share-open]')
await host.waitForSelector('[data-share-send]')
await axe(host, 'share dialog')

log('5. the administrator')
const boss = await newPage('admin')
await grownUp(boss)
await boss.goto(BASE + '#/admin/library', { waitUntil: 'load' })
await signIn(boss, bossEmail, '[data-review-view]')
await sleep(1000)
await axe(boss, 'admin quiz review')
await boss.goto(BASE + '#/admin/live', { waitUntil: 'load' })
await boss.reload({ waitUntil: 'load' })
await sleep(1500)
await axe(boss, 'admin live')

writeFileSync(OUT + '/report.json', JSON.stringify(found, null, 2))
const bad = found.filter((f) => f.impact === 'serious' || f.impact === 'critical')
console.log(`\n${found.length} problems in all, ${bad.length} serious or critical (tests/a11y/out/report.json)`)
for (const f of bad) console.log(`  [${f.impact}] ${f.screen} @${f.width}: ${f.id}: ${f.help}\n      ${f.nodes.map((n) => n.target + (n.summary ? ' :: ' + n.summary : '')).join('\n      ')}`)
console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await browser.close()
if (bad.length || errors.length) process.exit(1)
console.log('ACCESSIBILITY AUDIT PASSED')
