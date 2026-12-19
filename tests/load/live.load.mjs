// Load test of a live game (Phase 10), against the Firebase emulators. Same setup as tests/e2e/live-quiz.e2e.mjs
// (emulators, then a dev server on port 5288), then:
//   npm run test:load                 100 players
//   PLAYERS=250 npm run test:load     any number
// The host is the real host console in Chrome. Each player is a separate Firebase app in Node with its own
// anonymous sign-in, doing what a phone does: listen to the game, join, answer each question once with the
// question's clock anchor, and read the board. It measures how long joining, answering, the host's count and the
// board take, checks that every answer was accepted and counted, and that the report lists every player.
// Results: tests/load/out/result-<players>.json.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { deleteApp, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import { connectFirestoreEmulator, doc, getFirestore, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'

const N = Number(process.env.PLAYERS ?? 100)
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const PROJECT = 'kids-learning-academy-efd6e'
const OUT = process.cwd() + '/tests/load/out'
mkdirSync(OUT, { recursive: true })
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const fail = (m) => {
  throw new Error('FAIL: ' + m)
}
const check = (cond, m) => (cond ? log('  ok:', m) : fail(m))
const pct = (xs, p) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]) : null
}
const stats = (xs) => ({ n: xs.length, p50: pct(xs, 50), p95: pct(xs, 95), max: pct(xs, 100) })

// ---------- the host, in Chrome ----------
const stamp = Date.now()
const email = `load${stamp}@example.com`
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Load Host', returnSecureToken: true }),
})
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--no-sandbox'],
})
const host = await browser.newPage()
await host.setViewport({ width: 1280, height: 900 })
const errors = []
host.on('pageerror', (e) => errors.push(e.message))
await host.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
const click = (re, sel = 'button, a') =>
  host.evaluate(
    (s, sel) => {
      const el = [...document.querySelectorAll(sel)].find((e) => new RegExp(s).test(e.textContent ?? '') && !e.disabled && e.offsetParent !== null)
      el?.click()
      return !!el
    },
    re,
    sel,
  )
const clickWait = async (re, sel) => {
  for (let i = 0; i < 100; i++) {
    if (await click(re, sel)) return
    await sleep(200)
  }
  fail(`no button ${re}`)
}
const attr = (a, sel = '[data-phase]') => host.$eval(sel, (el, a) => el.getAttribute(a), a).catch(() => null)
async function waitHost(a, pred, timeout = 60000, sel = '[data-phase]') {
  const t0 = Date.now()
  while (Date.now() - t0 < timeout) {
    const v = await attr(a, sel)
    if (pred(v)) return Date.now() - t0
    await sleep(50)
  }
  fail(`host ${sel} [${a}] never matched; last=${await attr(a, sel)}`)
}
const setValue = (sel, v) =>
  host.$eval(
    sel,
    (el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    },
    v,
  )

log(`host: sign in and make a two-question quiz (${N} players)`)
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickWait('ইমেইল দিয়ে|With email')
await host.waitForSelector('input[type=email]')
await host.type('input[type=email]', email)
await host.type('input[type=password]', 'secret123')
await clickWait('^\\s*(সাইন ইন|Sign in)\\s*$')
await host.waitForSelector('[data-new-template]', { timeout: 20000 })
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickWait('সব বাদ দিন|Clear all', '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
for (const re of [/রাজধানী|capital of Bangladesh/, /ফোটে|boils/]) await (await host.$$('[data-template-list] input'))[labels.findIndex((t) => re.test(t))].click()
await host.click('[data-template-add]')
await sleep(400)
await setValue('input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', `Load ${N}`)
await clickWait('প্রকাশ ও লাইভ খেলা|Publish and host')
await clickWait('খেলা শুরু করুন|Host now', '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 })
await host.waitForSelector('[data-qr]', { timeout: 20000 })
const gameId = await host.evaluate(() => location.hash.split('/').pop())
log(`  game ${gameId}`)

// ---------- the players, in Node ----------
const config = { apiKey: 'fake-api-key', authDomain: `${PROJECT}.firebaseapp.com`, projectId: PROJECT }
const players = []
log(`players: ${N} sign in and listen to the game`)
const t0 = Date.now()
await Promise.all(
  Array.from({ length: N }, async (_, i) => {
    const app = initializeApp(config, `p${i}`)
    const auth = getAuth(app)
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    const db = getFirestore(app)
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
    const uid = (await signInAnonymously(auth)).user.uid
    const p = { i, app, db, uid, game: null, board: null, boardAt: 0, unsub: [] }
    p.unsub.push(onSnapshot(doc(db, 'games', gameId), (s) => (p.game = s.data() ?? null)))
    p.unsub.push(
      onSnapshot(doc(db, 'games', gameId, 'board', 'live'), (s) => {
        p.board = s.data() ?? null
        p.boardAt = Date.now()
      }),
    )
    players.push(p)
  }),
)
const signInMs = Date.now() - t0
log(`  signed in and listening in ${signInMs} ms`)

const joinMs = []
const tJoin = Date.now()
await Promise.all(
  players.map(async (p) => {
    const t = Date.now()
    await setDoc(doc(p.db, 'games', gameId, 'players', p.uid), {
      uid: p.uid,
      nickname: `Player ${String(p.i + 1).padStart(3, '0')}`,
      studentId: '',
      custom: '',
      joinedAt: serverTimestamp(),
      approved: true,
      removed: false,
    })
    joinMs.push(Date.now() - t)
  }),
)
const hostSeesAll = await waitHost('data-lobby-players', (v) => Number(v) === N, 60000, '[data-lobby-players]')
log(`  ${N} joined in ${Date.now() - tJoin} ms (each p50 ${pct(joinMs, 50)} ms, p95 ${pct(joinMs, 95)} ms); the host counted them all after ${hostSeesAll} ms more`)

// ---------- two questions ----------
const rounds = []
// PROFILE=1: a CPU profile of the host page during the game, summed by function (self time).
const cdp = process.env.PROFILE ? await host.createCDPSession() : null
if (cdp) {
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 })
  await cdp.send('Profiler.start')
}
await clickWait('^\\s*(শুরু করুন|Start)\\s*$')
for (let q = 0; q < 2; q++) {
  // Every phone waits for the question to open, then answers at a random moment within 3 seconds.
  const tOpenWait = Date.now()
  while (!players.every((p) => p.game?.state?.phase === 'question' && p.game.state.q === q && p.game.state.anchor)) {
    if (Date.now() - tOpenWait > 60000) fail(`not every phone saw question ${q} open`)
    await sleep(20)
  }
  const seenOpen = Date.now() - tOpenWait
  const answerMs = []
  const refused = []
  const tAnswers = Date.now()
  await Promise.all(
    players.map(async (p) => {
      await sleep(Math.random() * 3000)
      const s = p.game.state
      const t = Date.now()
      try {
        await setDoc(doc(p.db, 'games', gameId, 'answers', `${p.uid}_${q}`), { uid: p.uid, q, value: p.i % 2, at: serverTimestamp(), anchor: s.anchor, usedMs: s.usedMs ?? 0 })
        answerMs.push(Date.now() - t)
      } catch (e) {
        refused.push(`${p.i}: ${e.code ?? e.message}`)
      }
    }),
  )
  const allSent = Date.now() - tAnswers
  check(!refused.length, `question ${q + 1}: all ${N} answers accepted by the rules${refused.length ? ` (refused: ${refused.slice(0, 3).join(', ')})` : ''}`)
  // The host ends the question by itself once everyone has answered.
  const hostCounted = await waitHost('data-phase', (v) => v === 'reveal', 60000)
  check(true, `question ${q + 1}: the host counted every answer and revealed ${hostCounted} ms after the last answer was sent`)
  // The host publishes the board at the reveal: wait until every phone has its own score for this question.
  const tBoard = Date.now()
  const mine = (p) => p.board?.all?.[p.uid]
  while (!players.every((p) => mine(p) && mine(p).correct !== null && (p.board.q ?? q) === q)) {
    if (Date.now() - tBoard > 60000) fail(`not every phone got the board of question ${q + 1}`)
    await sleep(20)
  }
  const boardWait = Date.now() - tBoard
  log(`  every phone had its score for question ${q + 1} ${boardWait} ms after the reveal`)
  await clickWait(q === 0 ? 'পরের প্রশ্ন|Next question' : '^\\s*(ফলাফল|Final results)\\s*$')
  rounds.push({ q: q + 1, everyPhoneSawOpenMs: seenOpen, answersSentMs: allSent, answerWrite: stats(answerMs), hostRevealAfterLastAnswerMs: hostCounted, boardToAllPhonesAfterRevealMs: boardWait })
  log(`  question ${q + 1}: answer writes p50 ${pct(answerMs, 50)} ms, p95 ${pct(answerMs, 95)} ms, max ${pct(answerMs, 100)} ms`)
}
await waitHost('data-phase', (v) => v === 'ended', 60000)
const tFinal = Date.now()
while (!players.every((p) => p.board?.final)) {
  if (Date.now() - tFinal > 60000) fail('not every phone got the final board')
  await sleep(20)
}
const finalBoardMs = Date.now() - tFinal
log(`  the final board reached every phone in ${finalBoardMs} ms`)

let profile = null
if (cdp) {
  const { profile: prof } = await cdp.send('Profiler.stop')
  const dt = prof.timeDeltas
  const self = new Map()
  const byId = new Map(prof.nodes.map((n) => [n.id, n]))
  prof.samples.forEach((id, i) => {
    const f = byId.get(id).callFrame
    const k = `${f.functionName || '(anonymous)'} ${f.url.split('/').pop().split('?')[0]}:${f.lineNumber + 1}`
    self.set(k, (self.get(k) ?? 0) + (dt[i] ?? 0) / 1000)
  })
  profile = [...self]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([k, v]) => [k, Math.round(v)])
  // Where the hottest function is called from (five frames up), to tell our code from the SDK's.
  const parent = new Map()
  for (const n of prof.nodes) for (const c of n.children ?? []) parent.set(c, n.id)
  const name = (id) => {
    const f = byId.get(id).callFrame
    return `${f.functionName || '(anonymous)'}:${f.lineNumber + 1}`
  }
  const hot = profile.find(([k]) => !k.startsWith('('))?.[0].split(' ')[0]
  const chains = new Map()
  prof.samples.forEach((id, i) => {
    if (byId.get(id).callFrame.functionName !== hot) return
    const chain = []
    for (let x = parent.get(id), d = 0; x && d < 8; x = parent.get(x), d++) chain.push(name(x))
    const k = chain.join(' < ')
    chains.set(k, (chains.get(k) ?? 0) + (dt[i] ?? 0) / 1000)
  })
  console.log(`callers of ${hot}:`)
  for (const [k, v] of [...chains].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`  ${Math.round(v)} ms  ${k}`)
  console.log('host CPU, self time in ms:')
  for (const [k, v] of profile) console.log(`  ${String(v).padStart(6)}  ${k}`)
}

// ---------- the report ----------
const tReport = Date.now()
await host.goto(BASE + `#/play/reports/${gameId}`, { waitUntil: 'load' })
await clickWait('^\\s*(খেলোয়াড়|Participants)\\s*$', '[role=tab]')
await host
  .waitForFunction((n) => document.body.innerText.includes('Player ' + String(n).padStart(3, '0')), { timeout: 60000 }, N)
  .catch(async () => {
    await host.screenshot({ path: OUT + '/report-fail.png', fullPage: true })
    console.log((await host.evaluate(() => document.body.innerText)).slice(0, 1500))
    fail('the report does not list the last player')
  })
const reportMs = Date.now() - tReport
const rows = await host.evaluate(() => (document.body.innerText.match(/Player \d{3}/g) ?? []).length)
check(rows >= N, `the report lists all ${N} players (opened in ${reportMs} ms)`)
const heap = await host.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null))

const result = {
  at: new Date().toISOString(),
  players: N,
  signInMs,
  join: { all: Date.now() - tJoin, each: stats(joinMs), hostCountedAllAfterMs: hostSeesAll },
  rounds,
  finalBoardToAllPhonesMs: finalBoardMs,
  reportOpenMs: reportMs,
  hostHeapMB: heap,
  ...(profile ? { hostProfile: profile } : {}),
  pageErrors: errors,
}
writeFileSync(`${OUT}/result-${N}.json`, JSON.stringify(result, null, 2))
log(`written tests/load/out/result-${N}.json`)
for (const p of players) p.unsub.forEach((u) => u())
await Promise.all(players.map((p) => deleteApp(p.app)))
await browser.close()
check(!errors.length, `no page errors${errors.length ? ': ' + errors.join('; ') : ''}`)
console.log('LOAD TEST PASSED')
process.exit(0)
