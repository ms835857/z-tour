const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4174/z-tour/'
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--disable-webgl'],
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 720 },
      hasTouch: true,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    await page.goto(base + '#explore?offer=swt-2&view=terrain')
    await page.waitForSelector('.stage.flat')
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).click()
    await click('Plan')
    await page.getByText('Stops & budget', { exact: true }).click()
    await page.getByRole('checkbox', { name:'Fizagat Park' }).uncheck()
    await page.getByText('Local feedback', { exact: true }).click()
    await page.locator('.zt-plan textarea').fill('Test only')
    await click('Clear feedback')
    assert.equal(await page.locator('.zt-plan textarea').inputValue(), '')
    await click('Watch')
    await page.waitForSelector('.sg-resume')
    assert.equal(await page.locator('.sg-body h2').innerText(), 'Malam Jabba')
    await click('360° Terrain')
    await page.getByText(/360° terrain unavailable/).waitFor()
    await click('× Close')
    await page.locator('.zt-photo img').evaluate((img) => img.decode())
    for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
    }
    assert.deepEqual(errors, [])
    console.log(
      'Skip, feedback, end stop, photo fallback without WebGL, seven widths passed',
    )
  } finally {
    await browser.close()
  }
})()
