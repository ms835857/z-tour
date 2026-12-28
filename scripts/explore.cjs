const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4173/z-tour/'
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await b.newPage({ viewport: { width: 1366, height: 850 } })
  try {
    const failures = []
    p.setDefaultTimeout(25000)
    p.on('pageerror', (e) => {
      console.log('Error', e.message)
      failures.push(e.message)
    })
    p.on('response', (r) => {
      if (r.status() >= 400) failures.push(new URL(r.url()).pathname)
    })
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    const click = (name) => p.getByRole('button', { name, exact: true }).click()
    const wait = (s) => p.waitForSelector(s)
    const shot = async (n) => {
      await p.waitForTimeout(550)
      console.log(n, p.url().split('#')[1], failures)
      await p.screenshot({
        path: 'docs/prototype/demo/' + n + '.jpg',
        quality: 90,
      })
    }
    const widths = async (sel) => {
      for (const width of [320, 390, 768, 1024, 1366]) {
        await p.setViewportSize({ width, height: 850 })
        const extra = await p
          .locator(sel)
          .evaluate((n) => n.scrollWidth - n.clientWidth)
        if (extra > 2)
          failures.push(sel + ' overflow ' + width + ' by ' + extra)
      }
    }
    await p.goto(base + '#explore')
    await wait('.zf-feature')
    await shot('discover')
    await widths('.zf')
    await click('3D map')
    await wait('.za-map')
    await p.waitForTimeout(1900)
    await shot('atlas')
    await p.getByLabel('Search map destinations').fill('Hunza')
    await p.locator('.za-list button').first().click()
    await p.locator('.za-map footer button').click()
    await wait('.tp')
    await shot('trip-picker')
    await click('Compare packages')
    await wait('.exp-list select')
    await p.locator('.exp-list select').selectOption('boating')
    await wait('.exp-list a')
    await shot('compare-activities')
    await p.locator('.exp-list a').first().click()
    await wait('.sg-panel')
    assert.match(await p.locator('.sg-body').innerText(), /life jackets/)
    await shot('boating')
    await click('All sights')
    await click('Culture')
    await wait('.sg-item')
    await p.locator('.sg-item').first().click()
    await shot('culture')
    await click('Dismiss panel')
    await click('Plan')
    await shot('plan')
    await click('Dismiss panel')
    await click('Return to destinations')
    await wait('.za-map')
    await click('Back')
    await p.getByLabel('Search destinations').fill('Hunza Valley')
    await wait('.zf-results')
    await shot('filters')
    await widths('.zf')
    await click('Featured')
    await p.setViewportSize({ width: 390, height: 844 })
    await shot('discover-mobile')
    await click('View packages')
    await wait('.tp')
    await shot('trips-mobile')
    await widths('.tp')
    await p.setViewportSize({ width: 390, height: 844 })
    await click('Experience journey')
    await wait('.sg-tabs')
    await shot('watch-mobile')
    await p.locator('.sg-tabs button').nth(1).click()
    await shot('sights-mobile')
    await p.locator('.sg-item').nth(1).click()
    await shot('activity-mobile')
    await click('Continue journey')
    await wait('[title=Pause]')
    await click('Pause')
    await click('2D')
    await wait('.sg-flat')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.goto(base + '#explore?offer=hnz-2&view=terrain&leg=0')
    await wait('.sg-tabs')
    await p.locator('.sg-tabs button').nth(1).click()
    await wait('.sg-item')
    console.log('Passu sights', await p.locator('.sg-item').count())
    await p.goto(base + '#journey')
    await wait('.sg-tabs')
    await p.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (t, ...args) {
        return t.includes('webgl') ? null : orig.call(this, t, ...args)
      }
    })
    await p.reload()
    await wait('.stage.flat')
    await wait('.sg-flat')
    assert.deepEqual(failures, [])
    console.log('EXPLORE PASS')
  } catch (e) {
    await p.screenshot({ path: '/tmp/failed43.jpg' })
    throw e
  } finally {
    await b.close()
  }
})()
