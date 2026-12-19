// End-to-end test of the live quiz against the Firebase emulators: the 20-step classroom workflow.
// A host and 3 guest players, each in a separate browser context (no shared cookies or storage).
//
// Run (three terminals, from the project folder):
//   1. npx -y firebase-tools@13.35.1 emulators:start --only auth,firestore --project kids-learning-academy-efd6e
//   2. VITE_FIREBASE_EMULATOR=1 npx vite --port 5288 --strictPort
//   3. npm run test:e2e
// Needs Google Chrome; set CHROME=/path/to/chrome if it is not in the usual macOS place.
// Screenshots, the downloaded CSV/XLSX and the PDF go to tests/e2e/out/.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const require = createRequire(ROOT + '/package.json')
const ExcelJS = require('exceljs')
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const PROJECT = 'kids-learning-academy-efd6e'
const FS = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`
const OUT = ROOT + '/tests/e2e/out'
rmSync(OUT, { recursive: true, force: true })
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

// ---------- emulator helpers ----------
await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })
await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'teacher@example.com', password: 'secret123', displayName: 'Ms Rahman', returnSecureToken: true }),
}).then((r) => r.json())
await check(su.localId, 'teacher account created in the auth emulator')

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
const admin = { Authorization: 'Bearer owner' }
async function getDocAdmin(path) {
  const r = await fetch(`${FS}/${path}`, { headers: admin })
  if (!r.ok) return null
  const j = await r.json()
  return fromValue({ mapValue: { fields: j.fields ?? {} } })
}
async function listAdmin(path) {
  const r = await fetch(`${FS}/${path}?pageSize=1000`, { headers: admin })
  const j = await r.json()
  return (j.documents ?? []).map((d) => ({ id: d.name.split('/').pop(), ...fromValue({ mapValue: { fields: d.fields ?? {} } }) }))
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

// ---------- 1. the instructor signs in ----------
log('1. instructor signs in')
const host = await newPage('host')
await host.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(host, /ইমেইল দিয়ে|With email/)
await setValue(host, 'input[type=email]', 'teacher@example.com')
await setValue(host, 'input[type=password]', 'secret123')
await clickText(host, /^\s*(সাইন ইন|Sign in)\s*$/)
await waitText(host, /নতুন কুইজ|New quiz/)
await check(true, 'signed in and sees the quiz library')

// ---------- 2-4. create a quiz with several question types, import academy content, set timers and scoring ----------
log('2. create a quiz')
await host.goto(BASE + '#/teach', { waitUntil: 'load' })
await waitText(host, /লাইভ কুইজ|Live quiz/)
await host.screenshot({ path: OUT + '/teach-card.png', fullPage: true })
await clickText(host, /নতুন কুইজ|New quiz/)
await check(true, 'the teacher room has a Live quiz card that opens the editor')
await waitText(host, /কুইজের নাম|Quiz title/)
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'ই2ই পরীক্ষা: ফল ও সংখ্যা')
await setValue(host, 'textarea', 'কোনটি ফল?')
const optionInputs = await host.$$('input[aria-label^="উত্তর"], input[aria-label^="Answer"]')
const optTexts = ['আম', 'ইট', 'কলম', 'জুতা']
for (let i = 0; i < 4; i++) {
  await optionInputs[i].evaluate((el, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, optTexts[i])
}
await check(true, 'first question typed (single answer, "আম" right)')

log('   import questions from a CSV file (template: every type, including blanks, number, matching, sorting, pin and listening)')
await clickText(host, /CSV \/ Excel থেকে|From CSV or Excel/)
const tpl = await host.evaluate(async () => (await import('/src/play/engine/importRows.ts')).templateCsv())
const csvPath = OUT + '/questions.csv'
writeFileSync(csvPath, tpl)
const fileInput = await host.waitForSelector('input[type=file]')
await fileInput.uploadFile(csvPath)
await waitText(host, /টি প্রশ্ন পাওয়া গেছে|Found \d+ questions/)
await clickText(host, /যোগ করুন|Add them/, '[role=dialog] button')
await sleep(300)

log('3. import questions from existing academy content (a book lesson)')
await clickText(host, /বইয়ের পাঠ থেকে|From book lessons/)
await host.waitForSelector('[role=dialog] input[type=checkbox]')
await host.$eval('[role=dialog] input[type=checkbox]', (el) => el.click())
await clickText(host, /টি প্রশ্ন যোগ করুন|Add \d+ questions/, '[role=dialog] button')
await sleep(300)
await host.screenshot({ path: OUT + '/editor.png', fullPage: true })
const listed = await host.$$eval('aside ol li', (l) => l.length)
await check(listed >= 15, `quiz has ${listed} questions (1 typed + 13 from CSV + lesson questions)`)

log('4. timers and scoring')
await clickText(host, /স্কোর ও সময়|Scoring and timing/)
await host.$$eval('[role=dialog] label', (ls) => {
  const l = ls.find((x) => /পরপর সঠিক|in a row/.test(x.textContent))
  l.querySelector('input').click()
})
await host.$$eval('[role=dialog] select', (ss) => {
  const s = ss.find((x) => [...x.options].some((o) => o.value === '120'))
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, '20')
  s.dispatchEvent(new Event('change', { bubbles: true }))
})
await clickText(host, /সবগুলোতে লাগান|Apply to all/)
await host.click('[role=dialog] button[aria-label="বন্ধ"], [role=dialog] button[aria-label="Close"]')
await sleep(300)
const badges = await host.$$eval('aside ol li', (l) => l.filter((x) => x.querySelector('.bg-berry-deep')).length)
await check(badges === 0, 'every question is complete (no red marks)')
await waitText(host, /সংরক্ষিত|Saved/, 20000)
await check(true, 'autosaved as a draft')

// ---------- 5-6. publish and host: PIN, QR, link ----------
log('5. publish and host')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await host.waitForSelector('[role=dialog] select')
await host.$eval('[role=dialog] select', (s) => {
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'nickname')
  s.dispatchEvent(new Event('change', { bubbles: true }))
})
await host.$$eval('[role=dialog] label', (ls) => {
  const l = ls.find((x) => /নিজে থেকে এগোবে|Move on automatically/.test(x.textContent))
  if (l.querySelector('input').checked) l.querySelector('input').click()
})
await clickText(host, /খেলা শুরু করুন|Host now/)
await host
  .waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 })
  .catch(async (e) => {
    console.log(errors, (await host.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? document.body.innerText)).slice(0, 1500))
    throw e
  })
const gameId = await host.evaluate(() => location.hash.split('/').pop())
await host.waitForSelector('[data-qr]')
await host.waitForFunction(() => document.querySelector('[data-qr] svg path'), { timeout: 10000 })
const link = await attr(host, '[data-qr]', 'data-qr')
const pin = link.match(/join\/(\d{6})$/)?.[1]
log('6. game', gameId, 'PIN', pin, 'link', link)
await check(/^[1-9]\d{5}$/.test(pin), 'a 6-digit PIN')
await check(link.startsWith(BASE + '#/play/join/'), 'the QR code encodes the real join link of this game')
const pinDoc = await getDocAdmin(`pins/${pin}`)
await check(pinDoc?.gameId === gameId && pinDoc.active, 'the PIN points to the game on the server')
const game0 = await getDocAdmin(`games/${gameId}`)
await check(
  ['"correct"', 'accepted', '"cloze":', '"pairs":', '"target":', '"number":', 'পশ্চিম'].every((x) => !JSON.stringify(game0.questions).includes(x)),
  'the game the players can read holds no right answers (no key, missing words, pairs, pin spot or number)',
)
await host.screenshot({ path: OUT + '/host-lobby.png' })

// big screen
await clickText(host, /বড় পর্দা খুলুন|Open big screen/)
const screenTarget = await browser.waitForTarget((t) => t.url().includes('#/play/screen/'), { timeout: 10000 })
const screenPage = await screenTarget.page()
screenPage.name = 'screen'
screenPage.on('pageerror', (e) => errors.push(`screen: ${e.message}`))
await screenPage.setViewport({ width: 1600, height: 900 })
await waitText(screenPage, new RegExp(pin))
await check(true, 'the projector screen shows the PIN')

// ---------- 7. three guests join in separate browsers, without accounts ----------
log('7. guests join')
const players = []
const names = ['Inaya', 'Rafi', 'Mitu']
for (let i = 0; i < 3; i++) {
  const p = await newPage(names[i], 390, 844)
  if (i === 0)
    await p.goto(link, { waitUntil: 'load' }) // scanned the QR / opened the invite link
  else if (i === 1) {
    await p.goto(BASE + '#/play', { waitUntil: 'load' }) // typed the PIN on /play
    await setValue(p, 'input[inputmode=numeric]', pin)
    await clickText(p, /যোগ দাও|Join/)
  } else {
    await p.goto(BASE + '#/play/join', { waitUntil: 'load' }) // the manual code page
    await setValue(p, 'input[inputmode=numeric]', pin)
    await clickText(p, /খুঁজুন|Find game/)
  }
  await waitText(p, /তোমার নাম|Your name/)
  await setValue(p, 'form input:not([inputmode])', names[i])
  await clickText(p, /যোগ দাও|Join/)
  await p.waitForSelector('[data-phase="lobby"]', { timeout: 20000 })
  players.push(p)
}
await check(true, 'three guests joined with no account (QR link, PIN on /play, join page)')
await waitAttr(host, '[data-players]', 'data-players', (v) => v === '3', 15000, '3')
await check(true, 'the host sees 3 players')
await screenPage.waitForFunction(() => ['Inaya', 'Rafi', 'Mitu'].every((n) => document.body.innerText.includes(n)), { timeout: 10000 })
await check(true, 'the big screen lists the players')

// The answer key, read with emulator admin rights (to play "correctly").
const key = (await getDocAdmin(`games/${gameId}/secret/key`)).keys
const qs = (await getDocAdmin(`games/${gameId}`)).questions
log('   questions:', qs.map((q) => q.type).join(', '))

async function answer(p, q, k, right) {
  await p.waitForFunction(() => document.querySelector('[data-option], [data-submit], input[type=range], [data-rate], [data-likert]'), { timeout: 20000 })
  switch (q.type) {
    case 'rating':
      await p.$eval(`[data-rate="${right ? q.scale.max : 1}"]`, (b) => b.click())
      return
    case 'likert':
      await p.$eval(`[data-likert="${right ? 4 : 0}"]`, (b) => b.click())
      return
    case 'brainstorm':
      await setValue(p, '[data-idea="0"]', right ? 'Turn off fans' : 'Use daylight')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'quiz':
    case 'audio':
    case 'truefalse': {
      const i = right ? k.correct[0] : [0, 1, 2, 3].find((x) => !k.correct.includes(x) && x < (q.type === 'truefalse' ? 2 : q.options.length))
      await p.$eval(`[data-option="${i}"]`, (b) => b.click())
      return
    }
    case 'poll':
      await p.$eval(`[data-option="${right ? 0 : 1}"]`, (b) => b.click())
      return
    case 'multi': {
      const pick = right ? k.correct : [q.options.findIndex((_, i) => !k.correct.includes(i))]
      for (const i of pick) await p.$eval(`[data-option="${i}"]`, (b) => b.click())
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'type':
    case 'wordcloud':
      await setValue(p, 'form input', q.type === 'wordcloud' ? (right ? 'আম' : 'কলা') : right ? k.accepted[0].toUpperCase() + '  ' : 'Delhi')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'slider':
      await setValue(p, 'input[type=range]', String(right ? k.slider.answer : q.slider.max))
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'blanks': {
      const n = k.blanks.length
      for (let i = 0; i < n; i++) await setValue(p, `[data-blank="${i}"]`, right ? ` ${k.blanks[i].a[0]} ` : 'ভুল')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'number': {
      // The right answer is typed in Bangla digits: the pad reads them.
      const bn = (x) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
      await setValue(p, 'input[inputmode=decimal]', right ? bn(k.number.answer) : String(k.number.answer + 100))
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'match': {
      const n = k.correct.length
      for (let i = 0; i < n; i++) {
        await p.$eval(`[data-left="${i}"]`, (b) => b.click())
        await p.$eval(`[data-right="${right ? k.correct[i] : k.correct[(i + 1) % n]}"]`, (b) => b.click())
      }
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'classify': {
      const groups = q.groups.length
      for (let i = 0; i < k.correct.length; i++) await p.$eval(`[data-item="${i}"] [data-group="${right ? k.correct[i] : (k.correct[i] + 1) % groups}"]`, (b) => b.click())
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'pin': {
      const t = k.target
      const board = await p.$('[data-board]')
      const box = await board.boundingBox()
      const x = right ? t.x : t.x > 50 ? 10 : 90
      const y = right ? t.y : t.y > 50 ? 10 : 90
      await board.click({ offset: { x: (box.width * x) / 100, y: (box.height * y) / 100 } })
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'expr':
      await setValue(p, '[data-expr-input]', right ? 'A xor B' : 'A + B')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'truth':
      if (q.table.mode === 'write') await setValue(p, '[data-expr-input]', right ? 'A xor B' : 'A + B')
      // A wrong table has every output flipped.
      else for (const [r, bit] of [...k.table].entries()) await p.click(`[data-truth-pick="${r}:${right ? bit : bit === '1' ? '0' : '1'}"]`)
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'numline': {
      // Tap the line where the value is (a wrong answer goes to the far end).
      const l = q.line
      const v = right ? k.number.answer : k.number.answer - l.min > (l.max - l.min) / 2 ? l.min : l.max
      const track = await p.$('[data-numline-track]')
      const box = await track.boundingBox()
      await track.click({ offset: { x: (box.width * (v - l.min)) / (l.max - l.min), y: 24 } })
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
    case 'code':
      // A missing line is typed with other spacing (still right); an output exactly.
      await setValue(p, '[data-code-input]', right ? (q.code.mode === 'line' ? k.accepted[0].replace(/\s*([=&;])\s*/g, '$1') : k.accepted[0]) : 'nope')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'open':
      await setValue(p, 'textarea', right ? 'গাছ ছায়া দেয়, ফল দেয় আর বাতাস পরিষ্কার রাখে।\nTrees give shade.' : 'জানি না')
      await p.$eval('[data-submit]', (b) => b.click())
      return
    case 'order': {
      if (right) {
        // Bring the right item to each place in turn with the arrow buttons.
        for (let place = 0; place < k.correct.length; place++) {
          for (;;) {
            const items = await p.$$eval('[data-item]', (l) => l.map((x) => Number(x.dataset.item)))
            const at = items.indexOf(k.correct[place])
            if (at === place) break
            await p.$$eval('[data-item]', (l, at) => l[at].querySelector('[data-move="up"]').click(), at)
            await sleep(30)
          }
        }
      }
      await p.$eval('[data-submit]', (b) => b.click())
      return
    }
  }
}

// ---------- 8-13. play ----------
async function dupCheck() {
  // Duplicate submission: a second answer from the same player is refused by the server.
  const dup = await players[0]
    .evaluate(async (id) => {
      const api = await import('/src/play/firebase/api.ts')
      const pa = await import('/src/play/firebase/playApp.ts')
      const g = await new Promise((r) => {
        const off = api.watchGame(pa.playApp().db, id, (x) => {
          off()
          r(x)
        })
      })
      try {
        await api.submitAnswer(g, 1)
        return 'accepted'
      } catch (e) {
        return e.code ?? 'msg:' + e.message
      }
    }, gameId)
    .catch((e) => 'error ' + e.message)
  await check(dup === 'permission-denied', `a second answer to the same question is refused (${dup})`)
}

log('8. the instructor starts the game')
await clickText(host, /শুরু করুন|^\s*Start\s*$/)
const plan = [] // what each player did per question
for (let qi = 0; qi < qs.length; qi++) {
  const q = qs[qi]
  log(`   question ${qi + 1}/${qs.length} (${q.type})`)
  // A slide: no answers; it opens at once and the host moves on.
  if (q.type === 'slide') {
    await waitAttr(host, '[data-phase]', 'data-q', (v) => v === String(qi), 30000, `slide ${qi}`)
    for (const p of players) await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 15000, `q=${qi}`)
    for (const p of players) await p.waitForSelector('[data-player-slide]', { timeout: 15000 }).catch(() => fail(`${p.name}: the slide is not shown`))
    await screenPage.waitForSelector('[data-slide]', { timeout: 15000 }).catch(() => fail('the big screen does not show the slide'))
    plan.push([0, 1, 2].map(() => ({ right: false, skip: true })))
    await host.click('[data-next]')
    continue
  }
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
  // 9. synchronised: everyone sees the same open question.
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-q', (v) => v === String(qi), 15000, `q=${qi}`)
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 15000, 'question')
  const timers = await Promise.all(players.map((p) => p.$eval('[role=timer]', (t) => t.getAttribute('aria-label')).catch(() => null)))
  if (qi === 0)
    check(
      timers.every((t) => /\d+ seconds left/.test(t ?? '')),
      `all players show a running countdown (${timers.join(' | ')})`,
    )

  // 13. Mitu reloads the page in the middle of question 2 and carries on.
  if (qi === 1) {
    await players[2].reload({ waitUntil: 'load' })
    await waitAttr(players[2], '[data-phase]', 'data-phase', (v) => v === 'question', 20000, 'question after reload')
    await check(true, 'a player who reloaded mid-question is back in the same question')
  }
  // Rafi loses the connection during question 3 and comes back.
  if (qi === 2) {
    await players[1].setOfflineMode(true)
    await sleep(1500)
    await players[1].setOfflineMode(false)
  }

  if (qi === 5) {
    // The host pauses, adds 10 seconds and resumes: players follow, and the clock moves on from where it stopped.
    const before = await players[0].$eval('[role=timer]', (t) => Number(t.getAttribute('aria-label').match(/\d+/)[0]))
    await clickText(host, /থামান|Pause/)
    for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'paused', 10000, 'paused')
    await waitText(players[1], /শিক্ষক একটু থামিয়েছেন|The host paused/)
    await sleep(2500)
    await clickText(host, /১০ সেকেন্ড|10 seconds/)
    await sleep(500)
    await clickText(host, /চালু করুন|Resume/)
    for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 10000, 'question again')
    await sleep(300)
    const after = await players[0].$eval('[role=timer]', (t) => Number(t.getAttribute('aria-label').match(/\d+/)[0]))
    await check(after >= before + 8 && after <= before + 11, `pause, +10 s and resume: the timer went from ${before} s to ${after} s, ignoring the paused time`)
  }
  const doing = [
    { right: true, skip: false }, // Inaya: always right
    { right: qi % 2 === 0, skip: false }, // Rafi: right on odd-numbered questions
    { right: false, skip: qi === 3 }, // Mitu: wrong, and misses question 4
  ]
  plan.push(doing)
  if (['blanks', 'number', 'match', 'classify', 'pin', 'audio', 'numline', 'code'].includes(q.type)) await players[1].screenshot({ path: `${OUT}/player-${q.type}.png`, fullPage: true })
  // 10. each answers on their own device.
  if (qi === 0) {
    await answer(players[0], q, key[qi], true)
    await waitAttr(players[0], '[data-phase]', 'data-sent', (v) => v === 'true', 15000, 'answer sent')
    await dupCheck()
  }
  await Promise.all(players.map((p, i) => (doing[i].skip || (qi === 0 && i === 0) ? null : answer(p, q, key[qi], doing[i].right))))
  for (const [i, p] of players.entries()) if (!doing[i].skip) await waitAttr(p, '[data-phase]', 'data-sent', (v) => v === 'true', 15000, 'answer sent')

  // Question 4: Mitu never answers, so the host ends it early.
  if (qi === 3) {
    await sleep(800)
    await clickText(host, /এখনই শেষ|End question now/)
  }
  // 11. results and scores update live.
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
  for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'reveal', 15000, 'reveal')
  if (['blanks', 'number', 'match', 'classify', 'pin', 'audio', 'numline', 'code'].includes(q.type)) {
    await sleep(600)
    await screenPage.screenshot({ path: `${OUT}/screen-reveal-${q.type}.png` })
  }
  if (qi === 3) {
    for (const pg of [host, screenPage, ...players]) await pg.waitForSelector('[data-journey-stops="4"]', { timeout: 10000 }).catch(() => fail(`${pg.name ?? 'screen'}: no journey map with 4 stops`))
    const path = (await getDocAdmin(`games/${gameId}/board/live`)).path
    const stars = path.reduce((a, p) => a + (p < 0 ? 0 : p >= 75 ? 3 : p >= 50 ? 2 : p >= 25 ? 1 : 0), 0)
    await check(Number(await attr(host, '[data-journey]', 'data-journey')) === stars, `the journey map shows 4 stops and ${stars} stars from the class's results (${path.join(', ')} % right)`)
    await sleep(800)
    await screenPage.screenshot({ path: OUT + '/screen-journey.png' })
    await players[0].screenshot({ path: OUT + '/player-journey.png', fullPage: true })
  }
  if (qi === 0) {
    await players[0].waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 })
    await check(true, 'the player who was right sees "Correct!" with points')
    await host.screenshot({ path: OUT + '/host-reveal.png' })
    await players[0].screenshot({ path: OUT + '/player-correct.png' })
    await players[2].screenshot({ path: OUT + '/player-wrong.png' })
  }
  // Long answer: players wait for the teacher, who marks each answer; scores and players follow.
  if (q.type === 'open') {
    for (const p of players) await p.waitForSelector('[data-open-pending]', { timeout: 10000 }).catch(() => fail(`${p.name}: no "teacher will mark it" note`))
    await check(true, 'long answer: every player sees "Sent! Your teacher will read and mark it"')
    await host.waitForSelector('[data-open-marking]', { timeout: 10000 })
    await check((await attr(host, '[data-open-marking]', 'data-to-mark')) === '3', 'the host sees 3 long answers to mark')
    await check(!(await screenPage.evaluate(() => document.body.innerText)).includes('একটি মত'), 'the marking guide stays off the big screen')
    await host.screenshot({ path: OUT + '/host-open-marking.png', fullPage: true })
    const give = (nm, m) =>
      host.$$eval(
        '[data-open-marking] li',
        (ls, nm, m) =>
          ls
            .find((l) => l.querySelector('b')?.textContent === nm)
            .querySelector(`[data-give="${m}"]`)
            .click(),
        nm,
        m,
      )
    await give('Inaya', '1')
    await give('Rafi', '0.5')
    await give('Mitu', '0')
    await waitAttr(host, '[data-open-marking]', 'data-to-mark', (v) => v === '0', 10000, 'all marked')
    await players[0].waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('Inaya does not see her mark'))
    await players[1].waitForFunction(() => /আংশিক ঠিক|Partly right/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('Rafi does not see "partly right"'))
    await players[2].waitForFunction(() => /এবার হয়নি|Not this time/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('Mitu does not see the mark'))
    await check(true, 'each player sees the teacher’s mark as soon as it is given (right, partly, not right)')
    await players[1].screenshot({ path: OUT + '/player-open-partly.png', fullPage: true })
    const marks = (await getDocAdmin(`games/${gameId}/secret/marks`)).m[String(qi)]
    await check(Object.values(marks).sort().join(',') === '0,0.5,1', `the marks are kept in the host-only secret document (${JSON.stringify(marks)})`)
  }
  // 12. the instructor moves on (leaderboard after question 1, then straight on).
  if (qi === 0) {
    await clickText(host, /স্কোর তালিকা|Leaderboard/)
    await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'leaderboard', 10000, 'leaderboard')
    await waitText(host, /Inaya/)
    await check(true, 'the leaderboard shows')
    await screenPage.screenshot({ path: OUT + '/screen-leaderboard.png' })
  }
  // Race view: the host turns it on, and the board after question 3 shows lanes on every screen.
  if (qi === 2) {
    const r = await fetch(`${FS}/games/${gameId}?updateMask.fieldPaths=game.race&updateMask.fieldPaths=game.goal&updateMask.fieldPaths=game.journey`, {
      method: 'PATCH',
      headers: { ...admin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { game: { mapValue: { fields: { race: { booleanValue: true }, goal: { integerValue: '50' }, journey: { booleanValue: true } } } } } }),
    })
    await check(r.ok, 'race view, a 50% class goal and the class journey switched on')
    await clickText(host, /স্কোর তালিকা|Leaderboard/)
    await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'leaderboard', 10000, 'leaderboard')
    for (const pg of [host, screenPage, ...players]) await pg.waitForSelector('[data-race]', { timeout: 10000 }).catch(() => fail(`${pg.name ?? 'screen'}: no race track`))
    for (const pg of [host, screenPage, ...players]) await pg.waitForSelector('[data-class-goal]', { timeout: 10000 }).catch(() => fail(`${pg.name ?? 'screen'}: no class goal`))
    const board3 = await getDocAdmin(`games/${gameId}/board/live`)
    const goalNow = Number(await attr(host, '[data-class-goal]', 'data-class-goal'))
    await check(goalNow > 0 && goalNow <= 100 && board3.q === 2, `the class goal bar shows the class at ${goalNow}% of the best possible score so far`)
    const lanes = await host.$$eval('[data-race-lane]', (ls) => ls.length)
    await check(lanes === 3, `the race has a lane for each of the 3 players (${lanes})`)
    const pos = await host.$$eval('[data-race-token]', (ts) => ts.map((t) => Number(t.getAttribute('data-race-token'))))
    await check(pos[0] > 0 && pos[0] <= 100 && pos.every((p, i) => i === 0 || p <= pos[i - 1]), `tokens stand in score order (${pos.join(', ')} % of the way)`)
    await sleep(1800)
    await screenPage.screenshot({ path: OUT + '/screen-race.png' })
    await players[1].screenshot({ path: OUT + '/player-race.png', fullPage: true })
    await host.screenshot({ path: OUT + '/host-race.png', fullPage: true })
  }
  await clickText(host, /পরের প্রশ্ন|Next question|ফলাফল|Final results/)
}

// ---------- 14. the game ends with final rankings ----------
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'ended', 20000, 'ended')
for (const p of players) await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'ended', 15000, 'ended')
await waitText(players[0], /অবস্থান|Place/)
await check(true, '14. the game ended; players see their final place and the podium')
const stops = qs.filter((q) => q.type !== 'slide').length
await check((await attr(host, '[data-journey]', 'data-journey-stops')) === String(stops), `the journey ends with a stop for each of the ${stops} questions (slides have none)`)
await host.screenshot({ path: OUT + '/host-end-journey.png', fullPage: true })
const endGoal = await attr(host, '[data-class-goal]', 'data-goal-state')
await check(['reached', 'behind'].includes(endGoal) && (await attr(players[0], '[data-class-goal]', 'data-goal-state')) === endGoal, `the class goal ends as "${endGoal}" on the host and the phones`)
await host.waitForFunction(() => ['Inaya', 'Rafi', 'Mitu'].every((n) => document.body.innerText.includes(n)), { timeout: 5000 })
await sleep(1200)
await check(true, 'the podium shows all three places')
await host.screenshot({ path: OUT + '/host-podium.png' })
await players[1].screenshot({ path: OUT + '/player-end.png' })

// ---------- 15. the instructor opens the report ----------
log('15. report')
await clickText(host, /পুরো ফলাফল ও ডাউনলোড|Full report and downloads/)
await host.waitForFunction(() => location.hash.startsWith('#/play/reports/'), { timeout: 10000 })
await waitText(host, /খেলোয়াড়|Participants/)
await host.screenshot({ path: OUT + '/report-summary.png', fullPage: true })
// The teacher changes a long-answer mark afterwards: the report and the players' scores follow.
const openQ = qs.findIndex((q) => q.type === 'open')
if (openQ >= 0) {
  const mituBefore = Object.values((await getDocAdmin(`games/${gameId}/board/live`)).all).find((e) => e.nickname === 'Mitu').score
  await host.$eval('[data-marking]', (d) => (d.open = true))
  await host.$$eval('[data-open-marking] li', (ls) =>
    ls
      .find((l) => l.querySelector('b')?.textContent === 'Mitu')
      .querySelector('[data-give="0.5"]')
      .click(),
  )
  let mituAfter = mituBefore
  for (let t = 0; t < 40 && mituAfter === mituBefore; t++) {
    await sleep(250)
    mituAfter = Object.values((await getDocAdmin(`games/${gameId}/board/live`)).all).find((e) => e.nickname === 'Mitu').score
  }
  await check(mituAfter > mituBefore, `marking later on the report page updates the shared scores (Mitu ${mituBefore} -> ${mituAfter})`)
  await host.screenshot({ path: OUT + '/report-open-marking.png', fullPage: true })
}

// ---------- 16-17. CSV and XLSX downloads ----------
const cdp = await browser.target().createCDPSession()
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT, browserContextId: host.browserContext().id })
await clickText(host, /সব একসাথে \(CSV\)|Everything \(CSV\)/)
await clickText(host, /Excel \(\.xlsx\)/)
const t0 = Date.now()
while (Date.now() - t0 < 20000 && !(readdirSync(OUT).some((f) => f.endsWith('.xlsx')) && readdirSync(OUT).some((f) => f.endsWith('all results.csv')))) await sleep(300)
const files = readdirSync(OUT)
const csvFile = files.find((f) => f.endsWith('all results.csv'))
const xlsxFile = files.find((f) => f.endsWith('.xlsx'))
await check(csvFile && xlsxFile, `downloaded ${csvFile} and ${xlsxFile}`)
const csv = readFileSync(`${OUT}/${csvFile}`, 'utf8')
await check(csv.charCodeAt(0) === 0xfeff && csv.includes('ই2ই পরীক্ষা') && csv.includes('Inaya'), '16. CSV is UTF-8 with BOM and keeps Bangla text')

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile(`${OUT}/${xlsxFile}`)
await check(wb.worksheets.length === 7, `17. the XLSX workbook has 7 sheets: ${wb.worksheets.map((w) => w.name).join(', ')}`)

// Check the exports against the raw stored data, worked out independently here.
const storedPlayers = await listAdmin(`games/${gameId}/players`)
const storedAnswers = await listAdmin(`games/${gameId}/answers`)
const ws = wb.getWorksheet('Participant Results')
const header = ws.getRow(1).values.slice(1)
const col = (h) => header.indexOf(h) + 1
const rowsX = []
ws.eachRow((r, n) => n > 1 && rowsX.push(r))
const scored = qs.map((q) => !['poll', 'wordcloud', 'slide', 'rating', 'likert', 'brainstorm'].includes(q.type))
for (const [i, nm] of names.entries()) {
  const sp = storedPlayers.find((p) => p.nickname === nm)
  const mine = storedAnswers.filter((a) => a.uid === sp.uid)
  const r = rowsX.find((x) => x.getCell(col('Player')).value === nm)
  await check(r, `${nm} is in the workbook`)
  const expectUnanswered = plan.filter((d, qi) => scored[qi] && d[i].skip).length
  const expectAnswered = plan.filter((d, qi) => !d[i].skip).length
  await check(mine.length === expectAnswered, `${nm}: ${mine.length} answers stored (expected ${expectAnswered})`)
  await check(r.getCell(col('Unanswered')).value === expectUnanswered, `${nm}: unanswered ${r.getCell(col('Unanswered')).value} = ${expectUnanswered}`)
  if (i === 0) check(r.getCell(col('Correct')).value === scored.filter(Boolean).length && r.getCell(col('Incorrect')).value === 0, `${nm}: all ${scored.filter(Boolean).length} scored questions right`)
  if (i === 2) check(r.getCell(col('Correct')).value === 0, `${nm}: none right`)
  // Response times in the file match the server timestamps.
  const resp = wb.getWorksheet('Individual Responses')
  let firstTime = null
  resp.eachRow((row, n) => {
    if (n > 1 && row.getCell(1).value === nm && row.getCell(2).value === 1) firstTime = row.getCell(9).value
  })
  const a0 = mine.find((a) => a.q === 0)
  const expectSec = Math.round((a0.usedMs + (a0.at - a0.anchor)) / 100) / 10
  await check(Math.abs(firstTime - expectSec) < 0.11, `${nm}: Q1 time ${firstTime}s matches server times (${expectSec}s)`)
}
const pctCol = header.findIndex((h) => /^Score %|^Percent/.test(String(h))) + 1
const pcts = rowsX.map((r) => Number(r.getCell(pctCol).value))
await check(pctCol > 0 && pcts.every((x) => x >= 0 && x <= 100), `score percentages stay within 0-100 (${pcts.join(', ')})`)
const lb = wb.getWorksheet('Leaderboard')
await check(lb.getRow(2).getCell(2).value === 'Inaya' && lb.getRow(2).getCell(1).value === 1, 'Inaya is first on the leaderboard')
const board = await getDocAdmin(`games/${gameId}/board/live`)
const inayaX = rowsX.find((x) => x.getCell(col('Player')).value === 'Inaya')
await check(board.top[0].score === inayaX.getCell(col('Score')).value, `the live board score (${board.top[0].score}) equals the exported score`)

// ---------- 18. PDF ----------
log('18. PDF')
await clickText(host, /PDF \/ প্রিন্ট|PDF or print/)
const printPage = host
await waitText(printPage, /প্রত্যেকের ফলাফল|Individual reports/)
await sleep(800)
await printPage.pdf({ path: OUT + '/report.pdf', format: 'A4', printBackground: true })
const pdf = readFileSync(OUT + '/report.pdf')
await check(pdf.subarray(0, 4).toString() === '%PDF' && pdf.length > 20000, `18. PDF report made (${Math.round(pdf.length / 1024)} KB)`)

// ---------- 19. Google Sheets: needs real Google credentials ----------
log('19. Google Sheets export needs the site owner to enable the API; not run against the emulator.')

// ---------- 20. history ----------
await clickText(host, /ফলাফলে ফিরুন|Back to the report/)
await waitText(host, /ডাউনলোড ও শেয়ার|Download and share/)
await host.goto(BASE + '#/play/reports', { waitUntil: 'load' })
await waitText(host, /ই2ই পরীক্ষা/)
await check(true, '20. the finished game is listed in the instructor’s past reports')

// late join refused after the end
const late = await newPage('late', 390, 844)
await late.goto(link, { waitUntil: 'load' })
await waitText(late, /শেষ হয়ে গেছে|has ended/)
await check(true, 'a new player cannot join an ended game')

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await browser.close()
console.log('ALL STEPS PASSED')
