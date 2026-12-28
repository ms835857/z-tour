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
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    await p.goto(base)
    await p.locator('.launch').first().tap()
    await p.waitForSelector('[title=Pause]')
    const stats = await p.evaluate(async () => {
      const tick = () => new Promise(requestAnimationFrame)
      let last = await tick(),
        samples = []
      for (let i = 0; i < 38; i++) {
        let t = await tick()
        samples.push(t - last)
        last = t
      }
      let s = samples.slice(8).sort((a, b) => a - b)
      return {
        median: s[15],
        p95: s[28],
        fps: 30000 / s.reduce((a, b) => a + b, 0),
      }
    })
    console.log('390x844 DPR 2 simulated', stats)
    const canvas = p.locator('.stage canvas')
    await canvas.tap({ position: { x: 150, y: 200 } })
    await p.waitForSelector('[title=Play]')
    await p.locator('button[title="Next stop"]').tap()
    await p.locator('button[title="Zoom in"]').tap()
    await p.locator('button[title="Zoom out"]').tap()
    await p.locator('button[title="Route overview"]').tap()
    await p.locator('button[title="Change playback speed"]').tap()
    await p.getByText('2D', { exact: true }).tap()
    await p.locator('.atlasPin').last().tap()
    await p.waitForSelector('[title=Replay]')
    await p.getByText('Read stop details').tap()
    await p.waitForSelector('.schedule')
    assert.match(p.url(), /day=5&stop=3/)
    await p.route('**/terrain.bin', (r) => r.abort())
    await p.goto(base + '#journey')
    await p.waitForSelector('.mapNotice')
    assert.equal(
      await p.locator('.mapModes [aria-pressed=true]').innerText(),
      '2D',
    )
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'connection', {
        value: { saveData: true },
      }),
    )
    await p.reload()
    await p.waitForSelector('.atlas')
    assert.equal(await p.locator('.stage canvas').count(), 0)
    for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
      await p.setViewportSize({ width, height: 844 })
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
    }
    assert.deepEqual(errors, [])
    console.log('Touch, failure recovery, saving data, layout passed')
  } finally {
    await browser.close()
  }
})()
