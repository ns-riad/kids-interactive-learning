// End-to-end test of presentations and audience interactions (Phase 8), against the Firebase emulators. Same setup
// as live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:presentation
// The editor drafts questions with an assistant (copy the request, paste the CSV answer back); a quiz with a worked
// example slide, a question with speaker notes, a rating, an agree-or-disagree statement and a brainstorm is hosted
// with the game's own name and colour; the presenter view shows the notes and moves on with the keyboard; the steps
// of the worked example are uncovered one at a time on the phone and the big screen; the reveals show the average
// and the idea wall.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/presentation'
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
const email = `presenter${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Dr Presenter', returnSecureToken: true }),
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

log('1. drafting questions with an assistant: copy the request, paste the answer back')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-ai-open]', { timeout: 20000 })
await host.click('[data-ai-open]')
await host.waitForSelector('[data-ai-panel]')
await check(await host.$eval('[data-ai-copy]', (b) => b.disabled), 'the request cannot be copied before there is a topic')
await setValue(host, '[data-ai-topic]', 'Logic gates')
await host.click('[data-ai-type="slide"]')
await setValue(host, '[data-ai-level]', 'university')
const prompt = await host.$eval('[data-ai-prompt]', (t) => t.value)
await check(
  /Logic gates/.test(prompt) && /university students/.test(prompt) && /^Type,Question,Option 1/m.test(prompt) && /- slide:/.test(prompt),
  'the request names the topic, the level, the CSV header and the chosen types',
)
const reply = [
  'Here you go:',
  '```csv',
  'Type,Question,Option 1,Option 2,Option 3,Option 4,Correct,Accepted,Answer,Margin,Unit,Text,Explanation,Notes',
  'slide,What a gate does,,,,,,,,,info,"A gate turns its inputs into one output, following a rule.",,Draw an AND gate first.',
  'quiz,Which gate outputs 1 only when both inputs are 1?,AND,OR,XOR,NOT,1,,,,,,AND needs both.,',
  'truefalse,A NOT gate has two inputs.,,,,,false,,,,,,,',
  'number,How many rows has the truth table of a 3-input gate?,,,,,,,8,0,rows,,,',
  '```',
].join('\n')
await setValue(host, '[data-ai-answer]', reply)
await waitText(host, /৪টি প্রশ্ন পাওয়া গেছে, ৪টি তৈরি|Found 4 questions, 4 ready/)
await host.screenshot({ path: OUT + '/ai-panel.png', fullPage: true })
await host.click('[data-ai-add]')
await sleep(400)
const drafted = await host.$$eval('aside ol li', (l) => l.map((x) => ({ text: x.textContent, bad: !!x.querySelector('.bg-berry-deep') })))
await check(drafted.length === 4 && drafted.every((x) => !x.bad), `the four pasted items replace the blank question, all complete (${drafted.length})`)
await check(/What a gate does/.test(drafted[0].text) && /১|1/.test(drafted[1].text), 'the slide comes first and the first question is numbered 1')

log('2. a presentation quiz from the template, with speaker notes on a question')
await host.goto(BASE + '#/play/library', { waitUntil: 'load' })
await host.waitForSelector('[data-new-template]', { timeout: 20000 })
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
const pick = [/ভগ্নাংশ যোগ|adding two fractions/, /রাজধানী|capital of Bangladesh/, /কতটা সহজ|How easy/, /দলে কাজ|work in a group/, /বিদ্যুৎ বাঁচানোর|save electricity/].map((re) =>
  labels.findIndex((t) => re.test(t)),
)
await check(
  pick.every((i) => i >= 0),
  'the slide, quiz, rating, agree-or-disagree and brainstorm examples are in the template',
)
for (const i of pick) await (await host.$$('[data-template-list] input'))[i].click()
await host.click('[data-template-add]')
await sleep(400)
const items = await host.$$eval('aside ol li', (l) => l.map((x) => x.textContent))
await check(items.length === 5, `five items in the quiz (${items.length})`)
await host.evaluate(() => document.querySelectorAll('aside ol li')[0].querySelector('button')?.click())
await host.waitForSelector('[data-slide-editor]', { timeout: 10000 }).catch(() => fail('no slide editor'))
await check((await host.$$('[data-slide-step]')).length === 3, 'the slide editor lists the three steps of the worked example')
await host.screenshot({ path: OUT + '/slide-editor.png', fullPage: true })
await host.evaluate(() => document.querySelectorAll('aside ol li')[1].querySelector('button')?.click())
await setValue(host, '[data-notes]', 'Remind them of the river delta.')
await host.evaluate(() => document.querySelectorAll('aside ol li')[2].querySelector('button')?.click())
await host.waitForSelector('[data-scale-editor]', { timeout: 10000 }).catch(() => fail('no rating editor'))
await setValue(host, '[data-scale-max]', '4')
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Presentation check')

log('3. hosted with the game’s own name and colour')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await host.waitForSelector('[data-brand-on]')
await host.click('[data-brand-on]')
await setValue(host, '[data-brand-name]', 'Digital Logic Lab')
await host.click('[data-brand-color="2"]')
await host.waitForSelector('[role=dialog] [data-brand]', { timeout: 5000 }).catch(() => fail('no brand preview in the setup'))
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
await host.waitForSelector('[data-qr]')
const link = await attr(host, '[data-qr]', 'data-qr')
const gameId = await host.evaluate(() => location.hash.split('/').pop())
await check(/Digital Logic Lab/.test(await host.$eval('[data-brand]', (b) => b.textContent)), 'the host lobby shows the game’s name')

const asha = await newPage('Asha', 390, 844)
await asha.goto(link, { waitUntil: 'load' })
await waitText(asha, /তোমার নাম|Your name/)
await clickText(asha, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
const color = await asha.$eval('[data-brand]', (b) => getComputedStyle(b).backgroundColor)
await check(color === 'rgb(43, 138, 62)', `the phone shows the brand bar in the chosen colour (${color})`)

log('4. the worked example: presenter notes, keyboard and steps one at a time')
await host.waitForSelector('[data-start]:not([disabled])', { timeout: 20000 })
await host.click('[data-presenter-toggle]')
await host.click('[data-start]')
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'question', 20000, 'slide open')
await asha.waitForSelector('[data-player-slide] [data-slide-steps="1"]', { timeout: 15000 }).catch(() => fail('the phone does not show the first step'))
await check(true, 'the slide opens at once, with no countdown, and the phone shows only the first step')
await host.waitForSelector('[data-presenter-notes]', { timeout: 10000 }).catch(() => fail('no presenter notes'))
await check(/what comes next|এরপর কী করব/.test(await host.$eval('[data-presenter-notes]', (n) => n.textContent)), 'the presenter view shows the slide’s notes')
await check(/রাজধানী|capital/.test(await host.$eval('[data-presenter-next]', (n) => n.textContent)), 'the presenter view shows what comes next')
// The big screen in its own browser: the emulator speaks HTTP/1.1, and two console tabs in one browser would use
// up its six connections per host (the real Firestore speaks HTTP/2).
const screen = await newPage('screen', 1280, 800)
await screen.evaluateOnNewDocument(() => sessionStorage.setItem('khelaghor.grownup', '1'))
await screen.goto(BASE + '#/play/library', { waitUntil: 'load' })
await clickText(screen, /ইমেইল দিয়ে|With email/)
await setValue(screen, 'input[type=email]', email)
await setValue(screen, 'input[type=password]', 'secret123')
await clickText(screen, /^\s*(সাইন ইন|Sign in)\s*$/)
await screen.waitForSelector('[data-new-template]', { timeout: 20000 })
await screen.goto(BASE + '#/play/screen/' + gameId, { waitUntil: 'load' })
await screen.waitForSelector('[data-slide="example"] [data-slide-steps="1"]', { timeout: 20000 }).catch(() => fail('the big screen does not show the slide'))
await check(!!(await screen.$('[data-brand]')), 'the big screen shows the slide and the brand bar')
await host.bringToFront()
await host.keyboard.press('ArrowRight')
await asha.waitForSelector('[data-player-slide] [data-slide-steps="2"]', { timeout: 15000 }).catch(() => fail('Right arrow did not uncover the second step'))
await check(true, 'the Right arrow uncovers the second step on the phone')
await host.click('[data-next-step]')
await screen.waitForSelector('[data-slide-steps="3"]', { timeout: 15000 }).catch(() => fail('the big screen did not follow to the third step'))
await check(true, 'the button uncovers the third step, and the big screen follows')
await screen.screenshot({ path: OUT + '/screen-slide.png' })
await host.screenshot({ path: OUT + '/host-presenter.png', fullPage: true })
await asha.screenshot({ path: OUT + '/phone-slide.png' })
await check(!(await host.$('[data-next-step]')), 'with every step shown, only Next is left')
await host.keyboard.press('Space')

log('5. a question with notes, then the audience questions')
await waitAttr(asha, '[data-phase]', 'data-q', (v) => v === '1', 20000, 'q=1')
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await check(/river delta/.test(await host.$eval('[data-presenter-notes]', (n) => n.textContent)), 'the presenter sees the question’s own notes; they are not on the phone')
await check(!/river delta/.test(await asha.evaluate(() => document.body.innerText)), 'the phone never shows the notes')
await asha.$eval('[data-option="0"]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
async function answerAndReveal(qi, act) {
  await host.bringToFront()
  await host.keyboard.press('ArrowRight')
  await waitAttr(asha, '[data-phase]', 'data-q', (v) => v === String(qi), 20000, `q=${qi}`)
  await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
  await act()
  await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
}
await answerAndReveal(2, async () => {
  await check((await asha.$$('[data-rate]')).length === 4, 'the rating pad goes from 1 to 4, as set in the editor')
  await asha.$eval('[data-rate="3"]', (b) => b.click())
})
await host.waitForSelector('[data-scale-average="3"]', { timeout: 15000 }).catch(() => fail('no average after the rating'))
await screen.waitForSelector('[data-scale-average="3"]', { timeout: 15000 }).catch(() => fail('no average on the big screen'))
await check(true, 'the rating reveal shows the average, 3 of 4, on the console and the big screen')
await screen.screenshot({ path: OUT + '/screen-rating.png' })
await answerAndReveal(3, () => asha.$eval('[data-likert="4"]', (b) => b.click()))
await host.waitForSelector('[data-scale-result="1"]', { timeout: 15000 }).catch(() => fail('no agree-or-disagree result'))
await check(true, 'the agree-or-disagree reveal counts the answer')
await answerAndReveal(4, async () => {
  await setValue(asha, '[data-idea="0"]', 'Turn off the lights')
  await asha.click('[data-idea-add]')
  await setValue(asha, '[data-idea="1"]', 'Use daylight')
  await asha.screenshot({ path: OUT + '/phone-brainstorm.png' })
  await asha.$eval('[data-submit]', (b) => b.click())
})
await screen.waitForSelector('[data-idea-wall="2"]', { timeout: 15000 }).catch(() => fail('no idea wall on the big screen'))
await check(true, 'the brainstorm reveal shows both ideas on the idea wall')
await screen.screenshot({ path: OUT + '/screen-ideas.png' })
await asha.waitForFunction(() => /ধন্যবাদ|Thank you/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('the phone does not thank the player'))
await host.keyboard.press('ArrowRight')
await waitAttr(asha, '[data-phase]', 'data-phase', (v) => v === 'ended', 30000, 'ended')
await check(true, 'the last Right arrow ends the game')

log('6. the report leaves the slide out and shows the scale and the ideas')
await host.goto(BASE + '#/play/reports/' + gameId, { waitUntil: 'load' })
await clickText(host, /প্রশ্ন অনুযায়ী|By question|^\s*(প্রশ্ন|Questions)\s*$/, 'button, [role=tab]')
await host.waitForSelector('[data-scale-result]', { timeout: 20000 }).catch(() => fail('the report shows no scale result'))
await host.waitForSelector('[data-idea-wall="2"]', { timeout: 10000 }).catch(() => fail('the report shows no idea wall'))
const reportText = await host.evaluate(() => document.body.innerText)
await check(!/adding two fractions|ভগ্নাংশ যোগ/.test(reportText.split(/প্রশ্ন ১|Question 1/)[1] ?? ''), 'the slide is not listed among the questions')
await host.screenshot({ path: OUT + '/report.png', fullPage: true })

await check(errors.length === 0, `no page errors (${errors.join(' | ')})`)
log('ALL PASSED')
await browser.close()
