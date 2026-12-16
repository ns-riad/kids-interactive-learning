// Run against a local dev or preview server: BASE_URL=http://localhost:5276/ node tests/e2e/explore-navigation.e2e.mjs
// Set CHROME if Chrome is installed elsewhere. No Firebase emulators are needed.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'

const base = process.env.BASE_URL ?? 'http://localhost:5276/'
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  pipe: true,
})
try {
  for (const width of [390, 1280]) {
    for (const lang of ['en', 'bn']) {
      const context = await browser.createBrowserContext()
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (error) => { errors.push(error.message); console.error(error.message) })
      await page.setViewport({ width, height: 844 })
      await page.evaluateOnNewDocument((uiLang) => {
        if (!localStorage.getItem('khelaghor.progress.v2')) {
          localStorage.setItem('khelaghor.progress.v2', JSON.stringify({
            version: 2, profiles: [], activeId: null, kids: {}, settings: { uiLang, ageBand: null },
          }))
        }
      }, lang)
      await page.goto(`${base}#/explore`)
      const visible = async (selector) => {
        await page.waitForSelector(selector, { visible: true })
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('main')).opacity) > 0.99)
      }
      const back = async (route) => {
        await page.locator('header > button:first-child').click()
        await page.waitForFunction((hash) => location.hash === hash, {}, `#${route}`)
      }
      await visible('a[href="#/explore/sudoku"]')
      // Opening every ladder and its first level must work without a document refresh or route download.
      const marker = await page.evaluate(() => (window.navigationTestMarker = Math.random()))
      await page.setRequestInterception(true)
      page.on('request', (request) => {
        if (/ThinkingRoutes/.test(request.url())) void request.abort()
        else void request.continue()
      })
      for (const game of ['sudoku', 'chess', 'tangram', 'symmetry', 'mental']) {
        console.log(`Checking ${width}px ${lang}: ${game}`)
        await page.click(`a[href="#/explore/${game}"]`)
        await visible('main section button')
        await page.click('main section button')
        await page.waitForFunction((hash) => location.hash === hash, {}, `#/explore/${game}/0`)
        await visible('.play-fit')
        await back(`/explore/${game}`)
        await visible('main section button')
        await back('/explore')
        await visible(`a[href="#/explore/${game}"]`)
      }
      assert.equal(await page.evaluate(() => window.navigationTestMarker), marker, 'Navigation must not refresh the document')
      await page.setRequestInterception(false)
      page.removeAllListeners('request')
      // Shared activities remember the originating hub, including after a refresh.
      for (const game of ['puzzle', 'patterns', 'odd']) {
        const link = `a[href="#/preschool/math/${game}"]`
        await page.click(link)
        await visible('main button')
        await page.reload()
        await visible('main button')
        await back('/explore')
        await visible(link)
        await page.goto(`${base}#/preschool/math`)
        await visible(link)
        await page.click(link)
        await visible('main button')
        await back('/preschool/math')
        await page.goto(`${base}#/preschool/math/${game}`)
        await visible('main button')
        await back('/preschool/math')
        await page.goto(`${base}#/explore`)
        await visible(link)
      }
      assert.deepEqual(errors, [])
      console.log(`Explore navigation passed: ${width}px, ${lang}`)
      await context.close()
    }
  }
} finally {
  await browser.close()
}
