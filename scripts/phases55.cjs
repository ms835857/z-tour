const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4174/z-tour/'
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  page.setDefaultTimeout(20000)
  const find = (s) => page.locator(s)
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  await page.route('**/*', (r) =>
    r.request().url().startsWith(base) ? r.continue() : r.abort(),
  )
  await page.route('**/forecast.json*', (r) =>
    r.fulfill({
      json: { rows: [{ time: new Date().toISOString(), temp: 11, rain: 0.5 }] },
    }),
  )
  try {
    await page.goto(base + '#explore')
    await page.getByLabel('Language').selectOption('1')
    await page.getByLabel('Search destinations').fill('سوات')
    await find('.zf-results').waitFor()
    await page.getByText('Malam Jabba Weekend').first().waitFor()
    await page.getByLabel('Language').selectOption('2')
    await page.getByText('Apna safar dhoondein').waitFor()
    await page.getByLabel('Language').selectOption('0')
    console.log('Languages and search passed')
    for (const [id, sight] of [
      ['swt-2', 'fizagat'],
      ['muzaffarabad-1', 'red-fort'],
      ['skd-1', 'lower-kachura'],
      ['hnz-1', 'shoreline'],
    ]) {
      await page.goto(
        base + '#explore?view=terrain&offer=' + id + '&sight=' + sight,
      )
      await find('.stage.local canvas').first().waitFor()
      const image = find('.zt-photo img')
      await image.evaluate((img) => img.decode())
      const src = await image.getAttribute('src')
      await click('Next photo')
      await image.evaluate((img) => img.decode())
      assert.notEqual(src, await image.getAttribute('src'))
      await click('Enlarge photo')
      await click('× Close')
      if (id === 'skd-1' || id === 'hnz-1') {
        await click('360° Terrain')
        await page.getByText(/Drag to look/).waitFor()
        const yaw = () => find('dialog[open] span').innerText()
        const before = await yaw()
        await click('Turn right')
        assert.notEqual(before, await yaw())
        await page.screenshot({ path: '/tmp/pano55-' + id + '.jpg' })
        await click('× Close')
      }
      await click('Plan')
      await page.getByLabel('Elevation position').press('ArrowRight')
      await page.getByText('Stops & budget', { exact: true }).click()
      await page.getByLabel('Group size').fill('3')
      await page.getByLabel('Other costs').fill('500')
      await page.getByLabel('Price', { exact: true }).fill('5000')
      await page.getByLabel('Price basis').selectOption('person')
      await page.getByLabel('Per person', { exact: true }).first().fill('100')
      assert.match(await find('.zt-plan output').first().innerText(), /15,800/)
      await find('.zt-plan fieldset input[type=checkbox]').first().uncheck()
      assert.match(await find('.zt-plan output').first().innerText(), /15,500/)
      await page.getByText('Seasons & weather', { exact: true }).click()
      await page.getByLabel('Season', { exact: true }).selectOption('3')
      await click('Forecast')
      await page.getByText(/11°C/).waitFor()
      await page.reload()
      await click('Plan')
      assert.match(await find('.zt-plan output').first().innerText(), /15,500/)
      await page.screenshot({ path: '/tmp/plan55-' + id + '.jpg' })
      console.log(
        id,
        'gallery, terrain, profile, estimate and persistence passed',
      )
      await page.setViewportSize({ width: 1280, height: 800 })
    }
    assert.deepEqual(errors, [])
  } catch (e) {
    await page.screenshot({ path: '/tmp/fail55.jpg' })
    throw e
  } finally {
    await browser.close()
  }
})()
