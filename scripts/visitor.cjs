const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4173/z-tour/'
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/*', (r) =>
    r.request().url().startsWith(base) ? r.continue() : r.abort(),
  )
  try {
    p.setDefaultTimeout(45000)
    const wait = (s) => p.waitForSelector(s)
    const click = (name) => p.getByRole('button', { name, exact: true }).click()
    await p.goto(base + '#explore')
    await p.getByLabel('Search destinations').fill('Hunza Valley')
    await p.getByLabel('Maximum days').fill('5')
    await p.getByLabel('Travelers').fill('4')
    await p.getByLabel('Max listed price').fill('80000')
    assert.equal(await p.locator('.zf-results article').count(), 1)
    assert.match(await p.locator('.zf-results').innerText(), /KKH Road Trip/)
    await click('View package')
    await wait('.tp')
    await click('Experience journey')
    await wait('.sg-tabs')
    assert.ok(await p.getByLabel('Pause at sights').isChecked())
    await wait('.sg-panel')
    console.log('auto pause', await p.locator('.sg-body h2').innerText())
    await p.getByText(/Route photos/).click()
    await wait('.sg-gallery')
    assert.ok((await p.locator('.sg-gallery img').count()) >= 5)
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await click('Share journey')
    await p.getByText('Link copied').waitFor()
    const url = await p.evaluate(() => navigator.clipboard.readText())
    assert.ok(
      url.startsWith(base + '#explore?offer=hnz-2&view=terrain&leg=0&sight='),
    )
    await p.goto(url)
    await p.reload()
    await wait('.sg-panel')
    console.log(
      'shared stop',
      url.split('#')[1],
      await p.locator('.sg-body h2').innerText(),
    )
    await click('Return to destinations')
    await wait('.zf-feature')
    await p.goto(base + '#galaxy')
    await wait('.gx-node')
    await p.getByRole('button', { name: 'Nature', exact: true }).press('Enter')
    await p
      .getByRole('button', { name: 'Hunza Valley', exact: true })
      .press('Enter')
    await wait('.po-launch')
    await click('Experience journey')
    await wait('.earth-flight')
    await click('Skip flight')
    await wait('.expedition .transport')
    await click('Return to galaxy')
    await wait('.gx-node')
    assert.deepEqual(errors, [])
    console.log('VISITOR PASS')
  } catch (e) {
    await p.screenshot({ path: '/tmp/visitor-fail.jpg' })
    throw e
  } finally {
    await b.close()
  }
})()
