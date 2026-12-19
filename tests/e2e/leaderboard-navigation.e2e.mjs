// Run against Vite: BASE_URL=http://localhost:5173/ node tests/e2e/leaderboard-navigation.e2e.mjs
// Board reads are stubbed so these layout checks never contact the production database.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, pipe: true })
try {
  for (const lang of ['en', 'bn'])
    for (const width of [390, 1280]) {
      const context = await browser.createBrowserContext()
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.setViewport({ width, height: 800 })
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
      await page.setRequestInterception(true)
      page.on('request', (request) => {
        if (request.url().includes('/src/lib/analytics/boardsCloud.ts'))
          void request.respond({ status: 200, contentType: 'application/javascript', body: 'export const loadBoard=async()=>null; export const loadMine=async()=>null;' })
        else if (request.url().includes('/src/lib/rating/liveCloud.ts'))
          void request.respond({
            status: 200,
            contentType: 'application/javascript',
            body: 'export const watchBoard=(f,n,cb)=>{setTimeout(()=>cb([]),0);return()=>{}}; export const placeOn=async()=>({place:1,total:1}); export const publishLive=async()=>{}; export const loadDifficulty=async()=>null;',
          })
        else void request.continue()
      })
      await page.evaluateOnNewDocument(
        (uiLang) =>
          localStorage.setItem(
            'khelaghor.progress.v2',
            JSON.stringify({
              version: 2,
              profiles: [{ id: 'test', name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, country: 'BD', district: 'Dhaka', createdAt: 1 }],
              activeId: 'test',
              kids: {},
              settings: { uiLang, breakMinutes: 0 },
            }),
          ),
        lang,
      )
      const base = process.env.BASE_URL ?? 'http://localhost:5173/'
      await page.goto(base)
      await page.waitForSelector('.home-shortcuts a[href="#/leaderboards"]')
      await page.evaluate(() => document.fonts.ready)
      const buttons = await page.$$eval('.home-shortcuts > a', (links) =>
        links.map((e) => {
          const r = e.getBoundingClientRect()
          return { x: r.x, y: r.y, width: r.width, height: r.height }
        }),
      )
      assert.equal(buttons.length, 8)
      if (width >= 960) {
        assert.equal(new Set(buttons.map((b) => Math.round(b.y))).size, 2)
        assert.ok(buttons.every((b) => b.height >= 48))
        assert.ok(buttons.every((b) => Math.abs(b.width - buttons[0].width) < 1))
      }
      await page.locator('a[href="#/leaderboards"]').click()
      // The live board first: class, place and sort menus, two lines on a phone, one on a wide screen.
      await page.waitForSelector('.board-controls select[name="live-sort"]')
      const rows = await page.$$eval('.board-controls select', (els) => els.map((e) => Math.round(e.getBoundingClientRect().y)))
      const lines = new Set(rows.map((y) => Math.round(y / 20))).size
      assert.ok(width >= 640 ? lines === 1 : lines <= 2, `Controls take ${lines} lines at ${width}px`)
      await page.select('select[name="live-class"]', '3')
      await page.waitForFunction(() => location.hash.includes('class=3'))
      await page.select('select[name="live-sort"]', 'streak')
      await page.waitForFunction(() => location.hash.includes('sort=streak') && location.hash.includes('class=3'))
      // The nightly boards keep their own menus.
      await page.locator('label:has(> input[name="board-view"][value="week"])').click()
      await page.waitForSelector('select[name="board-cat"]')
      await page.select('select[name="board-cat"]', 'game-chess')
      await page.waitForFunction(() => location.hash.includes('cat=game-chess'))
      await page.locator('label:has(> input[name="board-view"][value="month"])').click()
      await page.select('select[name="board-scope"]', 'c-BD')
      await page.waitForFunction(() => location.hash.includes('period=month') && location.hash.includes('scope=c-BD'))
      assert.equal(await page.$$eval('input[name="board-view"]:checked', (els) => els.length), 1)
      // Keyboard arrow navigation uses the native radio-group behavior.
      await page.focus('input[name="board-view"][value="month"]')
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(() => location.hash.includes('period=all'))
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(() => !location.hash.includes('period='))
      await page.waitForSelector('select[name="live-sort"]')
      await page.screenshot({ path: `/private/tmp/leaderboard-nav-${lang}-${width}.png` })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal page overflow')
      assert.deepEqual(errors, [])
      console.log(`Leaderboard navigation and home grid passed: ${lang}, ${width}px`)
      await context.close()
    }
} finally {
  await browser.close()
}
