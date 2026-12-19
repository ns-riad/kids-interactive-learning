// End-to-end test of the template quiz and maths in questions, against the Firebase emulators. Same setup as
// live-quiz.e2e.mjs (emulators, then a dev server on port 5288), then:
//   npm run test:e2e:template
// "New quiz from the template" opens one complete example of every question type; the template panel adds
// chosen types to a quiz; LaTeX between dollar signs shows as formulas in the editor, the preview, on the
// host console and on a player's phone, and the player can answer the maths question; a Maths answer is marked
// by meaning; truth tables are filled in (marked row by row) or answered with an expression; a point is placed on
// a number line; code questions are answered with the output or the missing line.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const ROOT = process.cwd()
const BASE = process.env.BASE_URL ?? 'http://localhost:5288/'
const OUT = ROOT + '/tests/e2e/out/template'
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
const email = `template${Date.now()}@example.com`
const su = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: 'secret123', displayName: 'Dr Template', returnSecureToken: true }),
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

log('1. a new quiz from the template')
await host.click('[data-new-template]')
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await sleep(500)
const items = await host.$$eval('aside ol li', (l) => l.map((x) => ({ text: x.textContent, bad: !!x.querySelector('.bg-berry-deep') })))
await check(items.length === 23 && items.every((x) => !x.bad), `the template has 23 items (a slide and 22 questions), one of every type, all complete (${items.length})`)
await host.screenshot({ path: OUT + '/template-editor.png', fullPage: true })

log('2. maths in the question text')
const numberAt = items.findIndex((x) => /2x \+ 3 = 11/.test(x.text))
await check(numberAt >= 0, 'the number example is written with maths ($2x + 3 = 11$)')
await host.evaluate((i) => document.querySelectorAll('aside ol li')[i].querySelector('button')?.click(), numberAt)
await host.waitForSelector('[data-math-preview] .katex', { timeout: 15000 }).catch(() => fail('no formula in the editor preview'))
await check(true, 'the editor shows the formula under the question box')
await clickText(host, /দেখে নিন|Preview/)
await host.waitForSelector('[role=dialog] .katex', { timeout: 10000 }).catch(() => fail('no formula in the phone preview'))
await clickText(host, /বড় পর্দা|Big screen/, '[role=dialog] button')
await host.waitForSelector('[role=dialog] .katex', { timeout: 10000 }).catch(() => fail('no formula in the big screen preview'))
await check(true, 'the preview shows the formula on the phone and the big screen')
await host.screenshot({ path: OUT + '/preview-math.png' })
await host.keyboard.press('Escape')
await host.evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find((b) => /বন্ধ|Close/.test(b.getAttribute('aria-label') ?? ''))?.click())

log('3. the template panel adds chosen types to a new quiz, and the quiz is played')
await host.goto(BASE + '#/play/create', { waitUntil: 'load' })
await host.waitForSelector('[data-template-open]', { timeout: 20000 })
await host.click('[data-template-open]')
await host.waitForSelector('[data-template-list]')
await clickText(host, /সব বাদ দিন|Clear all/, '[role=dialog] button')
const labels = await host.$$eval('[data-template-list] li', (l) => l.map((x) => x.textContent))
const numIdx = labels.findIndex((t) => /2x \+ 3 = 11/.test(t))
const exprIdx = labels.findIndex((t) => /exactly one of A and B|ঠিক একটি 1/.test(t))
const truthIdx = labels.findIndex((t) => /output column|আউটপুট কলাম/.test(t))
const lineIdx = labels.findIndex((t) => /number line|সংখ্যারেখায়/.test(t))
const codeIdx = labels.findIndex((t) => /program print|প্রোগ্রামটি কী ছাপবে/.test(t))
await check(
  [numIdx, exprIdx, truthIdx, lineIdx, codeIdx].every((i) => i >= 0),
  'the template panel lists the number line and code examples',
)
for (const i of [numIdx, exprIdx, truthIdx, lineIdx, codeIdx]) await (await host.$$('[data-template-list] input'))[i].click()
await host.click('[data-template-add]')
await sleep(400)
const after = await host.$$eval('aside ol li', (l) => l.map((x) => x.textContent))
await check(after.length === 5, `the untouched blank question was replaced by the five chosen examples (${after.join(' / ')})`)
// The truth table editor: the table is built from the expression; a copy is switched to "write an expression".
await host.evaluate(() => document.querySelectorAll('aside ol li')[2].querySelector('button')?.click())
await host.waitForSelector('[data-truth-editor-table] [data-truth-grid]', { timeout: 10000 }).catch(() => fail('the truth table editor shows no table'))
const editorOut = await host.$$eval('[data-truth-editor-table] [data-truth-row]', (l) => l.map((x) => x.textContent).join(''))
await check(editorOut === '01010111', `the editor builds the table of AB + C (${editorOut})`)
await host.click('button[aria-label="কপি"], button[aria-label="Duplicate"]')
await sleep(300)
await host.evaluate(() => document.querySelectorAll('aside ol li')[3].querySelector('button')?.click())
await setValue(host, '[data-truth-mode]', 'write')
await setValue(host, '[data-truth-expr-input]', "A'B + AB'")
await host
  .waitForFunction(() => [...document.querySelectorAll('[data-truth-editor-table] [data-truth-row]')].map((x) => x.textContent).join('') === '0110', { timeout: 5000 })
  .catch(() => fail('the edited expression did not rebuild the table'))
await check(true, "a copy is switched to writing an expression, and its table follows the new expression A'B + AB'")
await host.screenshot({ path: OUT + '/truth-editor.png', fullPage: true })
await host.evaluate(() => document.querySelectorAll('aside ol li')[1].querySelector('button')?.click())
// The maths answer editor: the right expression as a formula, and trying other answers.
await host.evaluate(() => document.querySelectorAll('aside ol li')[1].querySelector('button')?.click())
await host.waitForSelector('[data-expr-editor] .katex', { timeout: 10000 }).catch(() => fail('the right expression is not shown as a formula'))
await setValue(host, '[data-expr-trial]', "(A+B)(AB)'")
await waitAttr(host, '[data-expr-verdict]', 'class', (v) => /text-leaf/.test(v ?? ''), 5000, 'right verdict')
await setValue(host, '[data-expr-trial]', 'A + B')
await waitAttr(host, '[data-expr-verdict]', 'class', (v) => /text-berry/.test(v ?? ''), 5000, 'wrong verdict')
await check(true, "the editor says (A+B)(AB)' would be marked right and A + B wrong")
await host.screenshot({ path: OUT + '/expr-editor.png', fullPage: true })
// The number line editor: a preview with the right value; a value off the marks is refused.
await host.evaluate(() => document.querySelectorAll('aside ol li')[4].querySelector('button')?.click())
await host.waitForSelector('[data-numline-editor] [data-numline-answer]', { timeout: 10000 }).catch(() => fail('the number line editor shows no preview'))
await check((await host.$$eval('[data-numline-editor] [data-numline-track] .font-bold', (l) => l.length)) >= 5, 'the number line preview labels its marks (fractions)')
await setValue(host, '[data-numline-field="answer"]', '0.8')
await waitText(host, /Put the right value on a mark/)
await setValue(host, '[data-numline-field="answer"]', '3/4')
await host.waitForFunction(() => !/Put the right value on a mark/.test(document.body.innerText), { timeout: 5000 }).catch(() => fail('3/4 was not accepted as the right value'))
await check(true, 'the number line editor refuses 0.8 (not on a mark) and accepts 3/4 typed as a fraction')
await host.screenshot({ path: OUT + '/numline-editor.png', fullPage: true })
// The code editor: trying answers; a copy becomes a missing-line question.
await host.evaluate(() => document.querySelectorAll('aside ol li')[5].querySelector('button')?.click())
await host.waitForSelector('[data-code-editor] [data-code-block] .font-bold', { timeout: 10000 }).catch(() => fail('the code editor shows no highlighted program'))
await setValue(host, '[data-code-trial]', '6\n')
await waitAttr(host, '[data-code-verdict]', 'data-code-verdict', (v) => v === 'right', 5000, 'right')
await setValue(host, '[data-code-trial]', '6.0')
await waitAttr(host, '[data-code-verdict]', 'data-code-verdict', (v) => v === 'wrong', 5000, 'wrong')
await check(true, 'the code editor highlights the program and says 6 would be right and 6.0 wrong')
await host.click('button[aria-label="কপি"], button[aria-label="Duplicate"]')
await sleep(300)
await host.evaluate(() => document.querySelectorAll('aside ol li')[6].querySelector('button')?.click())
await setValue(host, '[data-code-mode]', 'line')
await host.waitForSelector('[data-code-pick="2"]', { timeout: 5000 })
await host.click('[data-code-pick="2"]')
await setValue(host, '[data-code-also]', 'total = total + i')
await setValue(host, '[data-code-trial]', 'total+=i')
await waitAttr(host, '[data-code-verdict]', 'data-code-verdict', (v) => v === 'right', 5000, 'right')
await check((await host.$eval('[data-code-pick="2"] [data-code-answer]', (e) => e.textContent)) === 'total += i', 'a copy leaves out line 3 (total += i); "total+=i" would be right')
await host.screenshot({ path: OUT + '/code-editor.png', fullPage: true })
await setValue(host, 'input[placeholder*="ফল ও সবজি"], input[placeholder*="Fruits"]', 'Maths check')
await clickText(host, /প্রকাশ ও লাইভ খেলা|Publish and host/)
await clickText(host, /খেলা শুরু করুন|Host now/, '[role=dialog] button')
await host.waitForFunction(() => location.hash.startsWith('#/play/host/'), { timeout: 20000 }).catch(() => fail('hosting did not start'))
await host.waitForSelector('[data-qr]')
const link = await attr(host, '[data-qr]', 'data-qr')
const p = await newPage('Asha', 390, 844)
await p.goto(link, { waitUntil: 'load' })
await waitText(p, /তোমার নাম|Your name/)
await clickText(p, /^\s*(যোগ দাও|Join)\s*$/)
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'lobby', 20000, 'lobby')
await clickText(host, /^\s*(শুরু করুন|Start)\s*$/)
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-phase] h1 .katex', { timeout: 10000 }).catch(() => fail('the phone shows no formula'))
await host.waitForSelector('.katex', { timeout: 10000 }).catch(() => fail('the host shows no formula'))
await check(true, 'the host console and the phone show the question as a formula')
await p.screenshot({ path: OUT + '/phone-math.png' })
await setValue(p, 'input[inputmode=decimal]', '4')
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('the right answer to the maths question was not marked right'))
await check(true, 'answering 4 to $2x + 3 = 11$ is marked right')

log('4. a maths answer (Boolean expression) is marked by meaning, not by text')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '1', 20000, 'q=1')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-expr-pad="boolean"]', { timeout: 10000 }).catch(() => fail('no expression pad on the phone'))
await setValue(p, '[data-expr-input]', 'A +')
await p.waitForSelector('[data-expr-preview] .text-berry-deep', { timeout: 5000 }).catch(() => fail('an unfinished expression shows no hint'))
await check(await p.$eval('[data-submit]', (b) => b.disabled), 'an unfinished expression cannot be sent and says why')
await setValue(p, '[data-expr-input]', 'A xor B')
await p.waitForSelector('[data-expr-preview] .katex', { timeout: 10000 }).catch(() => fail('the typed expression is not previewed as a formula'))
await p.screenshot({ path: OUT + '/phone-expr.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail("A xor B was not accepted for A'B + AB'"))
await host.waitForSelector('[data-expr-answer-shown] .katex', { timeout: 10000 }).catch(() => fail('the host does not show the right expression as a formula'))
await check(true, "A xor B is marked right for A'B + AB', and the reveal shows the answer as a formula")
await host.screenshot({ path: OUT + '/host-expr-reveal.png' })

log('5. a truth table: players fill in the output column, marked row by row')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '2', 20000, 'q=2')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-truth-pad="fill"] [data-truth-expr] .katex', { timeout: 10000 }).catch(() => fail('the phone shows no table to fill in'))
await host.waitForSelector('[data-truth-view="fill"] [data-truth-grid]', { timeout: 10000 }).catch(() => fail('the host shows no truth table'))
await check(await p.$eval('[data-submit]', (b) => b.disabled), 'Submit waits until every row is filled')
// One wrong row (row 0 should be 0).
for (const [r, bit] of [...'11010111'].entries()) await p.click(`[data-truth-pick="${r}:${bit}"]`)
await p.screenshot({ path: OUT + '/phone-truth.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await host
  .waitForFunction(() => [...document.querySelectorAll('[data-truth-view] [data-truth-row]')].map((x) => x.textContent).join('') === '01010111', { timeout: 10000 })
  .catch(() => fail('the reveal does not show the right outputs'))
const rowPcts = await host.$$eval('[data-truth-view] tbody tr td:last-child', (l) => l.map((x) => x.textContent))
await check(/^[0০]/.test(rowPcts[0]) && /100|১০০/.test(rowPcts[1]), `the reveal shows the right outputs and how many got each row (${rowPcts.join(' ')})`)
await check(!/সঠিক!|Correct!/.test(await p.evaluate(() => document.body.innerText)), 'one wrong row is not fully right')
await host.screenshot({ path: OUT + '/host-truth-reveal.png' })

log('6. a truth table: players write an expression for the table')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '3', 20000, 'q=3')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-truth-grid]', { timeout: 10000 }).catch(() => fail('the phone does not show the table'))
await setValue(p, '[data-expr-input]', 'A + C')
await p.waitForSelector('[data-expr-preview] .text-berry-deep', { timeout: 5000 }).catch(() => fail('a letter outside the table is not flagged'))
await check(await p.$eval('[data-submit]', (b) => b.disabled), 'an expression using a letter outside the table cannot be sent')
await setValue(p, '[data-expr-input]', 'A xor B')
await p.waitForSelector('[data-expr-preview] .katex', { timeout: 10000 })
await p.screenshot({ path: OUT + '/phone-truth-write.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('A xor B was not accepted for the XOR table'))
await host.waitForSelector('[data-expr-answer-shown] .katex', { timeout: 10000 }).catch(() => fail('the reveal does not show an expression for the table'))
await check(true, 'A xor B is marked right for the table 0110, and the reveal shows an expression for it')

log('7. a number line: the point is placed with the keyboard and snaps to the marks')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '4', 20000, 'q=4')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-numline-pad] [data-numline-track]', { timeout: 10000 }).catch(() => fail('the phone shows no number line'))
await host.waitForSelector('[data-numline-view] [data-numline-track]', { timeout: 10000 }).catch(() => fail('the host shows no number line'))
await check(await p.$eval('[data-submit]', (b) => b.disabled), 'Submit waits until a point is placed')
await p.focus('[data-numline-track]')
await p.keyboard.press('Home')
for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight')
await check((await attr(p, '[data-numline-track]', 'aria-valuenow')) === '0.75', 'Home and three steps right place the point on 3/4')
await p.screenshot({ path: OUT + '/phone-numline.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('3/4 was not marked right'))
await host.waitForSelector('[data-numline-view] [data-numline-answer]', { timeout: 10000 }).catch(() => fail('the reveal does not mark the right value'))
await check((await host.$$('[data-numline-view] [data-numline-placed]')).length === 1, "the reveal shows the right value and the player's point")
await host.screenshot({ path: OUT + '/host-numline-reveal.png' })

log('8. code: what does this program print?')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '5', 20000, 'q=5')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-code-pad="output"] [data-code-block] .font-bold', { timeout: 10000 }).catch(() => fail('the phone shows no highlighted program'))
await host.waitForSelector('[data-code-view] [data-code-block]', { timeout: 10000 }).catch(() => fail('the host shows no program'))
await setValue(p, '[data-code-input]', '6\n')
await p.screenshot({ path: OUT + '/phone-code.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('the output 6 was not marked right'))
await host.waitForSelector('[data-code-view] [data-code-output]', { timeout: 10000 }).catch(() => fail('the reveal does not show the output'))
await check(true, 'the output 6 (with a trailing new line) is marked right, and the reveal shows the output')

log('9. code: write the missing line')
await clickText(host, /পরের প্রশ্ন|Next question/)
await waitAttr(p, '[data-phase]', 'data-q', (v) => v === '6', 20000, 'q=6')
await waitAttr(p, '[data-phase]', 'data-phase', (v) => v === 'question', 30000, 'question')
await p.waitForSelector('[data-code-pad="line"] [data-code-line="2"] [data-code-input]', { timeout: 10000 }).catch(() => fail('the phone shows no box in the missing line'))
await check(!(await p.evaluate(() => document.body.innerText.includes('total += i'))), 'the phone does not show the missing line')
await setValue(p, '[data-code-input]', 'total=total+i')
await p.screenshot({ path: OUT + '/phone-code-line.png' })
await p.$eval('[data-submit]', (b) => b.click())
await waitAttr(host, '[data-phase]', 'data-phase', (v) => v === 'reveal', 30000, 'reveal')
await p.waitForFunction(() => /সঠিক!|Correct!/.test(document.body.innerText), { timeout: 10000 }).catch(() => fail('the other accepted line was not marked right'))
await check((await host.$eval('[data-code-view] [data-code-answer]', (e) => e.textContent)) === 'total += i', 'total=total+i is marked right, and the reveal fills in total += i')
await host.screenshot({ path: OUT + '/host-code-reveal.png' })

console.log('\nPAGE ERRORS:', errors.length ? errors : 'none')
await check(!errors.length, 'no page errors')
await browser.close()
console.log('ALL STEPS PASSED')
