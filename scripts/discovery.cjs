const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4173/z-tour/'
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const failures = []
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
    p.setDefaultTimeout(60000)
    p.on('pageerror', (e) => {
      console.log('ERROR', e.message)
      failures.push(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') {
        console.log(m.text().slice(0, 510))
        failures.push(m.text().slice(0, 120))
      }
    })
    p.on('response', (r) => {
      if (r.status() >= 400) failures.push(new URL(r.url()).pathname)
    })
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    const shot = async (n) => {
      await p.waitForTimeout(700)
      console.log(
        n,
        p.url().split('#')[1],
        await p.evaluate(() => document.documentElement.scrollWidth),
      )
      await p.screenshot({
        path: 'docs/prototype/demo/' + n + '.jpg',
        quality: 89,
      })
    }
    const button = (name) => p.getByRole('button', { name, exact: true })
    const click = async (name) => button(name).click()
    const wait = (s) => p.waitForSelector(s)
    await p.goto(base + '#galaxy')
    await wait('.gx-node')
    await p.waitForTimeout(1700)
    await shot('galaxy')
    await button('Nature').press('Enter')
    await wait('[aria-label="Hunza Valley"]')
    await p.waitForTimeout(1300)
    await shot('nature')
    await button('Hunza Valley').press('Enter')
    await wait('.po-launch')
    assert.equal(await p.locator('.po-node').count(), 3)
    await shot('satellites')
    await click('Next package')
    assert.match(await p.locator('.po-copy').innerText(), /KKH Road Trip/)
    await click('Previous package')
    await click('Compare packages')
    await wait('.exp-compare-map canvas:not([hidden])')
    await p.waitForTimeout(2200)
    await shot('comparison')
    await click('2D')
    await click('KKH Road Trip')
    await shot('comparison-flat')
    await click('Packages')
    await click('Full details')
    await wait('.exp-sheet')
    await click('Experience journey')
    await wait('.earth-flight')
    await button('Pause flight').press('Enter')
    await wait('.earth-flight canvas[data-ready]')
    await shot('hologram')
    await click('Resume flight')
    await wait('.expedition .transport')
    await p.waitForTimeout(1300)
    await click('Pause')
    await click('Next stop')
    await shot('immersive')
    const dist = await p.locator('output').innerText()
    await click('Cinematic mode')
    assert.equal(await p.locator('.exp-head').isVisible(), false)
    await click('Show controls')
    await click('Baltit & Altit forts')
    await wait('.expedition .transport')
    await click('Attabad to Gulmit')
    await wait('.expedition .transport')
    assert.equal(await p.locator('output').innerText(), dist)
    await click('Return to galaxy')
    await wait('.earth-flight')
    await wait('.gx-node')
    assert.equal(await p.locator('.gx-intro h1').innerText(), 'Nature')
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForTimeout(900)
    await shot('galaxy-phone')
    await button('Hunza Valley').press('Enter')
    await shot('satellites-phone')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await click('Experience journey')
    await wait('.expedition .deck')
    await shot('immersive-phone')
    await click('Return to galaxy')
    await wait('.gx-node')
    await click('List')
    await p.getByLabel('Search destinations').fill('Lahore')
    await click('Lahore')
    await click('Aerial tour')
    await wait('.expedition .deck')
    await shot('lahore')
    await click('Return to galaxy')
    await wait('.galaxy-list')
    assert.equal(
      await p.getByLabel('Search destinations').inputValue(),
      'Lahore',
    )
    const checkWidths = async () => {
      for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
        await p.setViewportSize({ width, height: 844 })
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          p.url() + ' overflow ' + width,
        )
      }
    }
    await checkWidths()
    await p.goto(base + '#galaxy?offer=lhr-1&view=compare&compare=lhr-1,hnz-2')
    await wait('.exp-check')
    assert.equal(await p.locator('.exp-check').count(), 2)
    await checkWidths()
    await p.getByText('Choose package').last().click()
    await wait('.po-launch')
    await checkWidths()
    assert.match(await p.locator('.po-copy').innerText(), /KKH Road Trip/)
    await p.keyboard.press('Escape')
    await wait('.galaxy-list')
    await p.getByLabel('Search destinations').fill('Hunza')
    await click('Hunza Valley')
    await wait('.po-launch')
    assert.match(await p.locator('.po-copy').innerText(), /KKH Road Trip/)
    assert.deepEqual(failures, [])
    console.log('ROUND TRIP PASS')
  } finally {
    await b.close()
  }
})()
