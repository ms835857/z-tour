const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4173/z-tour/'
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400)
        errors.push(r.status() + ' ' + new URL(r.url()).pathname)
    })
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    await p.route('**/map-config.json', (r) =>
      r.fulfill({ json: { token: '' } }),
    )
    const shot = (name) =>
      p.screenshot({
        path: 'docs/prototype/demo/' + name + '.jpg',
        quality: 88,
      })
    for (const [hash, selector] of [
      ['quote', '.qReceipt'],
      ['home', 'main'],
      ['agency', 'main'],
      ['itinerary?day=5&stop=1', '.schedule'],
    ]) {
      await p.goto(base + '#' + hash)
      await p.waitForSelector(selector)
      await p.evaluate(() => document.fonts.ready)
      for (const width of [320, 375, 390, 430, 768, 1024, 1920, 1440]) {
        await p.setViewportSize({ width, height: 900 })
        const size = await p.evaluate(() => document.body.scrollWidth)
        if (size > width) errors.push([hash, width, size])
        if (width === 390 || width === 1440) {
          await p.waitForLoadState('networkidle')
          await p.waitForTimeout(500)
          await shot(hash.split('?')[0] + width)
        }
      }
      console.log(hash, await p.title())
      if (hash === 'quote') {
        assert.equal(
          await p.evaluate(
            () =>
              performance
                .getEntriesByType('resource')
                .filter((e) => /terrain-|Legacy-|satellite-/.test(e.name))
                .length,
          ),
          0,
        )
        await p.locator('[aria-label="Increase Children"]').click()
        const total = await p.locator('.qTop strong').textContent()
        await p.reload()
        assert.equal(await p.locator('.qTop strong').textContent(), total)
        for (const label of ['WhatsApp', 'Request availability']) {
          await p.getByText(label, { exact: true }).first().click()
          assert.ok(
            (await p.locator('textarea').inputValue()).includes(
              total.replace('PKR ', ''),
            ),
          )
          await p.keyboard.press('Escape')
        }
        const pdf = p.waitForEvent('download')
        await p.getByText('Quote PDF', { exact: true }).click()
        await (await pdf).saveAs('docs/prototype/demo/sample.pdf')
        console.log(total)
      }
    }
    for (const day of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      await p.goto(base + '#journey' + (day ? '?day=' + day + '&stop=0' : ''))
      await p.waitForTimeout(200)
      await p.waitForSelector('.deck')
      console.log(
        day,
        await p.locator('.mapModes [aria-pressed=true]').innerText(),
        errors,
      )
      await p.waitForSelector('.tools select', { timeout: 10000 })
      if (day !== 6) await p.locator('[title="Next stop"]').click()
      if ([0, 1, 4, 5, 6].includes(day)) {
        await p.waitForTimeout(350)
        await shot('day' + day)
      }
      if (!day) {
        await p.locator('.tools select').selectOption('low')
        await p.getByText('Mapbox', { exact: true }).first().click()
        await p.waitForSelector('.mapNotice')
        await p.locator('.mapNotice').click()
        await p.locator('[title="Play"]').click()
        await p.waitForTimeout(1200)
        await p.locator('[title="Pause"]').click()
        await p.setViewportSize({ width: 390, height: 844 })
        await shot('lake-mobile')
        await p.getByText('2D', { exact: true }).click()
        await p.waitForLoadState('networkidle')
        await p.waitForTimeout(500)
        await shot('flat')
        await p
          .getByText(/All days/)
          .first()
          .click()
        await p.waitForTimeout(850)
        await shot('overview')
        await p.keyboard.press('Escape')
        await p.setViewportSize({ width: 1440, height: 900 })
      }
    }
    await p.goto(base + '#galaxy')
    await p.waitForSelector('.gx-brand')
    await p.waitForTimeout(900)
    await shot('explore')
    await p.waitForSelector('.galaxy-list')
    for (const t of ['< 30K PKR', 'Weekend (2-3 Days)', 'Reset']) {
      await p.getByText(t, { exact: true }).click()
      await p.waitForTimeout(600)
      console.log(
        t,
        (await p.locator('body').innerText()).match(
          /Found .*matching destinations|Explore the 6 Galactic Tourism Hubs/g,
        ),
      )
    }
    await p.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await p.goto(base + '#journey?day=3')
    await p.reload()
    await p.waitForSelector('.mapNotice')
    assert.equal(
      await p.locator('.mapModes [aria-pressed=true]').innerText(),
      '2D',
    )
    assert.deepEqual(errors, [])
    console.log('Passed')
  } finally {
    await browser.close()
  }
})()
