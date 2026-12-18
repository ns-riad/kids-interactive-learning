// End-to-end test of team mode in a live game, against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:teams
// Four players pick teams (one changes in the lobby), the host balances the teams, two questions are played,
// and the team standings on every screen match the players' scores (team score = average of the members).
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/teams'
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
const email = `teams${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Dr Teams', returnSecureToken: true }),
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

// ---------- 1. the teacher hosts a quiz with three teams ----------
log('1. host a quiz in 3 teams')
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
  const q = (prompt, a, b) => ({ ...qs.blankQuestion('quiz', 30), prompt, options: [{ text: a }, { text: b }], correct: [0] })
  await api.saveQuiz({
    id: api.newQuizId(),
    ownerUid: '',
    ownerName: '',
    title: 'Team test',
    description: '',
    folder: '',
    status: 'published',
    lang: 'en',
    settings: { ...types.defaultSettings, scoring: 'accuracy' },
    questions: [q('2 + 2 = ?', '4', '5'), q('Capital of Bangladesh?', 'Dhaka', 'Delhi')],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    version: 0,
  })
})
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await waitText(host, /Team test/)
await clickText(host, /খেলান বা বাড়ির কাজ দিন|Host or set as homework/)
await host.waitForSelector('[data-teams]')
await host.$eval('[role=dialog] select:not([data-teams])', (s) => {
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'nickname')
  s.dispatchEvent(new Event('change', { bubbles: true }))
})
await setValue(host, '[data-teams]', '3')
await waitText(host, /সদস্যদের গড়|average of its members/)
await host.screenshot({ path: OUT + '/host-setup.png' })
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
const gameId = await host.evaluate(() => location.hash.split('/').pop())
await host.waitForSelector('[data-team-lobby]', { timeout: 15000 }).catch(() => fail('no team lobby'))
const link = await attr(host, '[data-qr]', 'data-qr')
await check((await getDocAdmin(`games/${gameId}`)).game.teams === 3, 'the game is stored with 3 teams')

// ---------- 2. players join and pick teams ----------
log('2. players join and pick teams')
const names = ['Asha', 'Babu', 'Chandni', 'Dipu']
const picks = [0, 0, 0, 1]
const players = []
for (const [i, name] of names.entries()) {
  const p = await newPage(name, 390, 844)
  await p.goto(link, { waitUntil: 'load' })
  await waitText(p, /তোমার নাম|Your name/)
  if (i === 3) await clickText(p, /^\s*EN\s*$/)
  await setValue(p, 'form input:not([inputmode])', name)
  await p.waitForSelector('[data-team]')
  if (i === 0) {
    await clickText(p, /^\s*(যোগ দাও|Join)\s*$/)
    await waitText(p, /একটি দল বেছে নাও|Please pick a team/)
    await check(true, 'joining without a team asks the player to pick one')
    await p.screenshot({ path: OUT + '/player-join-bn.png' })
  }
  await p.$eval(`[data-team="${picks[i]}"]`, (b) => b.click())
  if (i === 3) await p.screenshot({ path: OUT + '/player-join-en.png' })
  await clickText(p, /^\s*(যোগ দাও|Join)\s*$/)
  await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
  players.push(p)
}
await check(true, 'four players joined, each with a team')
// Dipu changes from Blue to Green while waiting.
const dipu = players[3]
await waitAttr(dipu, '[data-my-team]', 'data-my-team', (v) => v === '1', 10000, '1')
await dipu.$eval('[data-team="2"]', (b) => b.click())
await waitAttr(dipu, '[data-my-team]', 'data-my-team', (v) => v === '2', 10000, '2')
await check(true, 'a player can change team in the lobby')
await dipu.screenshot({ path: OUT + '/player-lobby-en.png' })

const sizes = () => host.$$eval('[data-team-column]', (cs) => cs.map((c) => c.querySelectorAll('li').length))
for (let i = 0; i < 50 && (await sizes()).join() !== '3,0,1'; i++) await sleep(200)
await check((await sizes()).join() === '3,0,1', `the host sees the teams as chosen (${(await sizes()).join(', ')})`)
await host.screenshot({ path: OUT + '/host-lobby-before.png', fullPage: true })
await host.$eval('[data-balance]', (b) => b.click())
for (let i = 0; i < 50 && (await sizes()).join() !== '2,1,1'; i++) await sleep(200)
await check((await sizes()).join() === '2,1,1', `"Balance teams" evens them out (${(await sizes()).join(', ')})`)
await host.screenshot({ path: OUT + '/host-lobby-balanced.png', fullPage: true })
const stored = await listAdmin(`games/${gameId}/players`)
const teamOf = Object.fromEntries(stored.map((p) => [p.nickname, p.team]))
await check(teamOf.Chandni === 1 && teamOf.Asha === 0 && teamOf.Dipu === 2, `the latest joiner of the big team moved (${JSON.stringify(teamOf)})`)

// ---------- 3. play ----------
log('3. play two questions')
const keys = await host.evaluate(async (id) => (await import('/src/play/firebase/api.ts')).getKeys(id), gameId)
await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 20000, 'question')
// A player cannot change team once the game has started.
const late = await players[0].evaluate(async (id) => {
  const api = await import('/src/play/firebase/api.ts')
  try {
    await api.changeMyTeam(id, 2)
    return 'accepted'
  } catch (e) {
    return e.code ?? e.message
  }
}, gameId)
await check(late === 'permission-denied', `changing team after the start is refused (${late})`)
const rightOn = [
  { Asha: true, Babu: false, Chandni: true, Dipu: false },
  { Asha: true, Babu: true, Chandni: true, Dipu: true },
]
for (let qi = 0; qi < 2; qi++) {
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 20000, `q${qi}`)
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 20000, 'question')
  const k = keys[qi].correct[0]
  await Promise.all(players.map((p) => p.waitForSelector('[data-option]').then(() => p.$eval(`[data-option="${rightOn[qi][p.name] ? k : 1 - k}"]`, (b) => b.click()))))
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
  for (const p of players) await p.waitForSelector('[data-team-line]', { timeout: 15000 }).catch(() => fail(`${p.name}: no team line after the reveal`))
  if (qi === 0) {
    await check(true, 'every player sees their team and its place after the answer')
    await dipu.screenshot({ path: OUT + '/player-reveal-en.png' })
    await clickText(host, /স্কোর তালিকা|Leaderboard/)
    await host.waitForSelector('[data-team-standings]', { timeout: 10000 })
    await check(true, 'the leaderboard shows team standings')
    await sleep(1200)
    await host.screenshot({ path: OUT + '/host-leaderboard.png', fullPage: true })
    await players[1].waitForSelector('[data-team-standings]', { timeout: 10000 })
    await players[1].screenshot({ path: OUT + '/player-leaderboard-bn.png', fullPage: true })
  }
  // After question 2 the board is a race between the teams.
  if (qi === 1) {
    const r = await fetch(`${FS}/games/${gameId}?updateMask.fieldPaths=game.race`, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { game: { mapValue: { fields: { race: { booleanValue: true } } } } } }),
    })
    await check(r.ok, 'race view switched on')
    await clickText(host, /স্কোর তালিকা|Leaderboard/)
    for (const pg of [host, ...players]) await pg.waitForSelector('[data-race]', { timeout: 10000 }).catch(() => fail(`${pg.name}: no race track`))
    const lanes = await host.$$eval('[data-race-lane]', (ls) => ls.map((l) => l.getAttribute('data-race-lane')))
    await check(lanes.length === 3 && lanes.every((l) => l.startsWith('team-')), `the race has a lane for each team (${lanes.join(', ')})`)
    const mine = await dipu.$eval('[data-race-lane].ring-4', (l) => l.getAttribute('data-race-lane')).catch(() => null)
    await check(mine?.startsWith('team-'), `a player's own team lane stands out (${mine})`)
    await sleep(1800)
    await host.screenshot({ path: OUT + '/host-race-teams.png', fullPage: true })
    await dipu.screenshot({ path: OUT + '/player-race-teams.png', fullPage: true })
  }
  await clickText(host, /পরের প্রশ্ন|Next question|ফলাফল|Final results/)
}

// ---------- 4. the end: winning team and standings that match the scores ----------
log('4. the end')
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'ended', 20000, 'ended')
await host.waitForSelector('[data-team-winner]', { timeout: 10000 })
for (const p of players) await p.waitForSelector('[data-team-winner]', { timeout: 15000 }).catch(() => fail(`${p.name}: no winning team`))
await check(true, 'the host and every player see the winning team')
await sleep(1500)
await host.screenshot({ path: OUT + '/host-end.png', fullPage: true })
await players[2].screenshot({ path: OUT + '/player-end-bn.png', fullPage: true })
const board = await getDocAdmin(`games/${gameId}/board/live`)
const all = Object.values(board.all)
const expected = [0, 1, 2].map((t) => {
  const m = all.filter((e) => e.team === t)
  return { team: t, score: m.length ? Math.round(m.reduce((a, e) => a + e.score, 0) / m.length) : 0, members: m.length }
})
for (const e of expected) {
  const got = board.teams.find((t) => t.team === e.team)
  await check(got && got.score === e.score && got.members === e.members, `team ${e.team}: average ${got?.score} of ${got?.members} = ${e.score} of ${e.members}`)
}
await check(
  board.teams[0].rank === 1 && board.teams.every((t, i) => i === 0 || t.score <= board.teams[i - 1].score),
  `teams ranked by average (${board.teams.map((t) => `${t.team}:${t.score}`).join(', ')})`,
)

// ---------- 5. report ----------
log('5. report')
await clickText(host, /পুরো ফলাফল ও ডাউনলোড|Full report and downloads/)
await host.waitForSelector('[data-report-teams]', { timeout: 20000 }).catch(() => fail('report has no team standings'))
await sleep(1000)
await host.screenshot({ path: OUT + '/report.png', fullPage: true })
const tables = await host.evaluate(async (id) => {
  const api = await import('/src/play/firebase/api.ts')
  const t = await import('/src/play/export/tables.ts')
  const d = await api.loadGameData(id)
  return t.reportTables(d.game, d.report).map((x) => ({ id: x.id, cols: x.columns.map((c) => c.header), rows: x.rows }))
}, gameId)
const teamSheet = tables.find((t) => t.id === 'teams')
await check(teamSheet && teamSheet.rows.length === 3 && tables.find((t) => t.id === 'participants').cols.includes('Team'), 'the exports have a Team column and a Teams sheet')

const overflow = await Promise.all([host, ...players].map((p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)))
await check(
  overflow.every((o) => !o),
  'no sideways scrolling on any screen',
)
console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
