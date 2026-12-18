// End-to-end test of a series (tournament) of live games, against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:series
// Three one-question games with student IDs: two hosted into a new series, one added afterwards from the series
// page. Players are matched across games by student ID; standings, bonus marks, the Excel download and the
// full-screen view are checked.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/series'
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
const email = `series${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Dr Series', returnSecureToken: true }),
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

const FS = 'http://127.0.0.1:8080/v1/projects/kids-learning-academy-efd6e/databases/(default)/documents'
function fromValue(v) {
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('nullValue' in v) return null
  if ('timestampValue' in v) return Date.parse(v.timestampValue)
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(fromValue)
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromValue(x)]))
  return undefined
}
async function getDocAdmin(path) {
  const r = await fetch(`${FS}/${path}`, { headers: { Authorization: 'Bearer owner' } })
  if (!r.ok) return null
  return fromValue({ mapValue: { fields: (await r.json()).fields ?? {} } })
}
async function listAdmin(path) {
  const r = await fetch(`${FS}/${path}?pageSize=1000`, { headers: { Authorization: 'Bearer owner' } })
  return ((await r.json()).documents ?? []).map((d) => fromValue({ mapValue: { fields: d.fields ?? {} } }))
}

const ExcelJS = createRequire(ROOT + '/package.json')('exceljs')

log('1. sign in and make a one-question quiz')
const host = await newPage('host')
await host.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /ইমেইল দিয়ে|With email/)
await setValue(host, 'input[type=email]', email)
await setValue(host, 'input[type=password]', 'secret123')
await clickText(host, /^\s*(সাইন ইন|Sign in)\s*$/)
await waitText(host, /নতুন কুইজ|New quiz/)
await host.evaluate(async () => {
  const api = await import('/src/play/firebase/api.ts')
  const qs = await import('/src/play/engine/questions.ts')
  const types = await import('/src/play/engine/types.ts')
  await api.saveQuiz({
    id: api.newQuizId(),
    ownerUid: '',
    ownerName: '',
    title: 'Logic gates',
    description: '',
    folder: '',
    status: 'published',
    lang: 'en',
    settings: { ...types.defaultSettings, scoring: 'accuracy' },
    questions: [{ ...qs.blankQuestion('quiz', 30), prompt: 'NOT 1 = ?', options: [{ text: '0' }, { text: '1' }], correct: [0] }],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    version: 0,
  })
})

/** Hosts the quiz with student IDs, into `series` (a new title, an existing id, or nothing), and plays it. */
async function playGame(series, people) {
  await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
  await waitText(host, /Logic gates/)
  await clickText(host, /খেলান বা বাড়ির কাজ দিন|Host or set as homework/)
  await host.waitForSelector('[data-series]')
  await host.$eval('[role=dialog] select', (s) => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'studentId')
    s.dispatchEvent(new Event('change', { bubbles: true }))
  })
  // The list of series loads a moment after the dialog opens.
  if (series?.id) await host.waitForFunction((id) => !!document.querySelector(`[data-series] option[value="${id}"]`), { timeout: 10000 }, series.id)
  await setValue(host, '[data-series]', series === null ? '' : (series.id ?? '__new'))
  if (series?.title) await setValue(host, '[data-series-title]', series.title)
  await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
  await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
  const gameId = await host.evaluate(() => location.hash.split('/').pop())
  await host.waitForSelector('[data-qr]')
  const link = await attr(host, '[data-qr]', 'data-qr')
  const pages = []
  for (const [name, id] of people) {
    const p = await newPage(name, 390, 844)
    await p.goto(link, { waitUntil: 'load' })
    await waitText(p, /তোমার নাম|Your name/)
    const inputs = await p.$$('form input:not([inputmode])')
    for (const [el, v] of [
      [inputs[0], name],
      [inputs[1], id],
    ])
      await el.evaluate((e, v) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v)
        e.dispatchEvent(new Event('input', { bubbles: true }))
      }, v)
    await clickText(p, /^\s*(যোগ দাও|Join)\s*$/)
    await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
    pages.push(p)
  }
  const keys = await host.evaluate(async (id) => (await import('/src/play/firebase/api.ts')).getKeys(id), gameId)
  await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
  const k = keys[0].correct[0]
  await Promise.all(pages.map((p, i) => p.waitForSelector('[data-option]', { timeout: 20000 }).then(() => p.$eval(`[data-option="${people[i][2] ? k : 1 - k}"]`, (b) => b.click()))))
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
  await clickText(host, /ফলাফল|Final results/)
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'ended', 20000, 'ended')
  for (const p of pages) await p.browserContext().close()
  return gameId
}

log('2. game 1 starts a new series')
const g1 = await playGame({ title: 'DLD Lab, Spring 2027' }, [
  ['Rafi', '2101', true],
  ['Mitu', '2102', false],
])
// This run's series: owned by this run's teacher (the emulator may keep series from earlier runs).
const seriesDoc = (await (await fetch(`${FS}/series?pageSize=300`, { headers: { Authorization: 'Bearer owner' } })).json()).documents.find(
  (d) => d.fields.ownerUid.stringValue === su.localId && d.fields.title.stringValue === 'DLD Lab, Spring 2027',
)
const seriesId = seriesDoc?.name.split('/').pop()
const series = seriesId ? await getDocAdmin(`series/${seriesId}`) : null
await check(series && series.gameIds.length === 1 && series.gameIds[0] === g1, 'hosting with "New series..." made the series with this game in it')
await check((await getDocAdmin(`games/${g1}`)).seriesId === seriesId, 'the game remembers its series')

log('3. game 2 joins the same series; game 3 is not in a series')
const g2 = await playGame({ id: seriesId }, [
  ['rafi k', '2101', true],
  ['Asha', '2103', true],
])
const g3 = await playGame(null, [['Mitu', '2102', true]])
await check((await getDocAdmin(`series/${seriesId}`)).gameIds.length === 2, 'game 2 was added to the series, game 3 was not')

log('4. the series page: add game 3, standings, bonus marks')
await host.goto(BASE + `#/play/reports/${g1}`, { waitUntil: 'load' })
await host.waitForSelector('[data-series-link]', { timeout: 20000 }).catch(() => fail('the report has no link to its series'))
await check(true, 'the report of a game in a series links to the series')
await host.click('[data-series-link]')
await host.waitForSelector('[data-series-view]', { timeout: 20000 })
await waitAttr(host, '[data-series-view]', 'data-games', (v) => v === '2', 15000, '2 games')
await host.click('[data-add-games]')
await host.waitForSelector(`[data-pick="${g3}"]`, { timeout: 15000 })
await check(!(await host.$(`[data-pick="${g1}"]`)), 'games already in the series are not offered again')
await host.click(`[data-pick="${g3}"]`)
await host.click('[data-add-picked]')
await waitAttr(host, '[data-series-view]', 'data-games', (v) => v === '3', 15000, '3 games')
await waitAttr(host, '[data-series-view]', 'data-players', (v) => v === '3', 15000, '3 players')
await check(true, 'a past game was added; three players across three games (matched by student ID)')
// The page shows Bangla digits in Bangla: compare in Latin digits.
const latin = (t) => t.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
const rows = (await host.$$eval('[data-standings] tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())))).map((r) => r.map(latin))
const rafi = rows.find((r) => r[1] === 'rafi k')
await check(
  rafi && rafi[0] === '1' && rafi[2] === '2101' && rafi[3] === '1000' && rafi[4] === '1000' && rafi[5] === '-',
  `Rafi is matched by ID across games under the newest name, first, missed game shown as - (${rafi})`,
)
const mitu = rows.find((r) => r[1] === 'Mitu')
await check(mitu && mitu[3] === '0' && mitu[5] === '1000', `Mitu's two games are joined up (${mitu})`)
await host.focus('[data-bonus]')
await setValue(host, '[data-bonus]', '5')
await host.$eval('[data-bonus]', (e) => e.blur())
await host.waitForSelector('[data-bonus-cell]', { timeout: 10000 })
const bonusRaw = await host.$$eval('[data-standings] tbody tr', (trs) =>
  Object.fromEntries(trs.map((tr) => [tr.children[1].textContent.trim(), tr.querySelector('[data-bonus-cell]').textContent.trim()])),
)
const bonus = Object.fromEntries(Object.entries(bonusRaw).map(([k, v]) => [k, latin(v)]))
await check(bonus['rafi k'] === '3.33' && bonus.Mitu === '1.67' && bonus.Asha === '1.67', `bonus marks out of 5 follow the share of the series maximum (${JSON.stringify(bonus)})`)
for (let i = 0; i < 40 && (await getDocAdmin(`series/${seriesId}`)).bonusOutOf !== 5; i++) await sleep(200)
await check((await getDocAdmin(`series/${seriesId}`)).bonusOutOf === 5, 'the bonus setting is saved with the series')
await host.screenshot({ path: OUT + '/series-1280-en.png', fullPage: true })

log('5. downloads and full screen')
const cdp = await browser.target().createCDPSession()
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, browserContextId: host.browserContext().id })
await host.click('[data-xlsx]')
let xlsx
for (let i = 0; i < 60 && !(xlsx = readdirSync(OUT).find((f) => f.endsWith('.xlsx'))); i++) await sleep(250)
await check(xlsx, `downloaded ${xlsx}`)
const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile(`${OUT}/${xlsx}`)
const ws = wb.getWorksheet('Series Standings')
const header = ws.getRow(1).values.slice(1)
await check(header.filter((h) => /^G\d /.test(h)).length === 3 && header.includes('Bonus (out of 5)'), `the Excel file has a column per game and the bonus (${header.join(' | ')})`)
const first = ws.getRow(2).values.slice(1)
await check(first[1] === 'rafi k' && first[header.indexOf('Bonus (out of 5)')] === 3.33, `the first row is Rafi with 3.33 bonus marks (${first.join(' | ')})`)
await host.click('[data-present]')
await host.waitForSelector('[data-present-view]')
await waitText(host, /After 3 games|৩টি খেলার পর/)
await sleep(1500)
await host.screenshot({ path: OUT + '/present-1280.png' })
await host.keyboard.press('Escape')
await check(!(await host.$('[data-present-view]')), 'the full-screen standings show and close with Escape')

// Best 2 of 3: each player's weakest game (a missed one first) is struck through and left out.
await host.select('[data-best-of]', '2')
await host.waitForFunction(() => document.querySelectorAll('[data-dropped]').length === 3, { timeout: 10000 }).catch(() => fail('best 2 of 3 does not strike one game per player'))
await check(true, 'best 2 of 3: one game per player is struck through')
for (let i = 0; i < 40 && (await getDocAdmin(`series/${seriesId}`)).bestOf !== 2; i++) await sleep(200)
await check((await getDocAdmin(`series/${seriesId}`)).bestOf === 2, 'the best-of choice is saved with the series')
const rafiDropped = await host.$$eval('[data-standings] tbody tr', (trs) =>
  trs
    .find((tr) => tr.children[1].textContent.trim() === 'rafi k')
    ?.querySelector('[data-dropped]')
    ?.textContent.trim(),
)
await check(rafiDropped === '-', `Rafi's missed game is the one left out (${rafiDropped})`)
await host.screenshot({ path: OUT + '/series-best-of.png', fullPage: true })

log('6. phone and Bangla')
const phone = host
await phone.setViewport({ width: 390, height: 844 })
await clickText(phone, /^\s*(EN|বাং)\s*$/)
await sleep(600)
await phone.screenshot({ path: OUT + '/series-390-other.png', fullPage: true })
const sideways = await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
await check(!sideways, 'no sideways scrolling of the page at 390 px (the standings table scrolls inside its card)')
await phone.goto(BASE + '#/play/series', { waitUntil: 'load' })
await phone.waitForSelector('[data-series-item]')
await phone.screenshot({ path: OUT + '/series-list-390.png', fullPage: true })

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
