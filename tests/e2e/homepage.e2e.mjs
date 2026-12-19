// BASE_URL=http://localhost:5276/ node tests/e2e/homepage.e2e.mjs
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, pipe: true })
const base = process.env.BASE_URL ?? 'http://localhost:5276/'
try {
  for (const lang of ['en', 'bn']) {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await page.evaluateOnNewDocument((uiLang) => {
      localStorage.setItem(
        'khelaghor.progress.v2',
        JSON.stringify({
          version: 2,
          profiles: [{ id: 'test', name: 'A very long learner nickname', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: 1 }],
          activeId: 'test',
          kids: { test: { log: Array.from({ length: 3 }, (_, i) => ({ at: Date.now() - i * 1000, lessonId: null, asked: 5, firstTry: 5, xp: 10 })) } },
          settings: { uiLang, breakMinutes: 0 },
        }),
      )
    }, lang)
    for (const [width, height] of [
      [1280, 720],
      [1280, 680],
      [1024, 680],
      [960, 680],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [2560, 1440],
      [390, 844],
      [640, 360],
    ]) {
      await page.setViewport({ width, height })
      await page.goto(base)
      await page.waitForSelector('footer')
      await page.evaluate(() => document.fonts.ready)
      await new Promise((r) => setTimeout(r, 500))
      for (let shelf = 0; shelf < 3; shelf++) {
        await page.$$eval('.home-shelf button', (buttons, index) => buttons[index].click(), shelf)
        await new Promise((r) => setTimeout(r, 150))
        const size = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
          footer: document.querySelector('footer').getBoundingClientRect().bottom,
        }))
        assert.ok(size.width <= width + 1, `Overflow ${lang} ${width} shelf ${shelf}: ${JSON.stringify(size)}`)
        if (width >= 960) assert.ok(size.footer <= height && size.height <= height + 1, `Footer below fold ${lang} ${width} shelf ${shelf}: ${JSON.stringify(size)}`)
        if (width >= 960) assert.ok(height - size.footer <= 24, `Footer must sit at the bottom: ${lang} ${width} shelf ${shelf}`)
        assert.equal((await page.$$('footer a[href="#/whats-new"]')).length, 1)
      }
      await page.locator('footer a[href="#/about"]').click()
      await page.waitForSelector('article a[href="https://ns-riad.github.io/"]')
      assert.ok(await page.$('a[href="mailto:mdnazmus.shakib.cse@gmail.com"]'))
      await page.locator('header > button:first-child').click()
      await page.waitForSelector('footer')
      assert.match(await page.$eval('footer', (f) => f.textContent), /Version|সংস্করণ/)
      await page.locator('footer a[href="#/whats-new"]').click()
      await page.waitForSelector('[data-version] article')
      // What's new: one section per version, newest first, each with a date heading over its notes.
      const versions = await page.$$eval('[data-version]', (l) => l.map((s) => ({ v: s.dataset.version, days: s.querySelectorAll('h3 time').length, notes: s.querySelectorAll('article').length })))
      assert.ok(versions.length >= 2 && versions[0].v > versions.at(-1).v, JSON.stringify(versions))
      assert.ok(
        versions.every((x) => x.days >= 1 && x.notes >= x.days),
        JSON.stringify(versions),
      )
      await page.keyboard.press('Tab')
      assert.ok(await page.evaluate(() => document.activeElement?.tagName === 'A' || document.activeElement?.tagName === 'BUTTON'))
      console.log(`Homepage passed: ${lang} ${width}x${height}, three shelves, completed weekly goal and info pages`)
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
