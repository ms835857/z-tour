import test from 'node:test'
import assert from 'node:assert/strict'
import { library } from '../catalog/catalog.js'
import { chapters, previewRoute, overlay, readScene } from './experience.js'
const all = library([])
const hunza = all.filter((item) => item.destinationId === 'hunza')
test('each Hunza package opens its own modeled highlights', () => {
  const routes = hunza.map((offer) => previewRoute(chapters(offer)[0]))
  assert.equal(routes[0].detail, true)
  assert.equal(routes[0].km.toFixed(1), '9.1')
  assert.deepEqual(
    routes.slice(1).map((r) => r.stops.at(-1).name),
    ['Passu', 'Karimabad'],
  )
  assert.equal(routes[2].stops[0].name, 'Rakaposhi viewpoint')
  assert.ok(routes.every((r) => r.points.length > 60 && r.stops.at(-1).p === 1))
})
test('deep links restore the selected package and preserve filter membership', () => {
  const scene = readScene(
    '#explore?offer=hnz-2&set=hnz-1,hnz-2,lhr-2&view=terrain',
    all,
  )
  assert.equal(scene.view, 'terrain')
  assert.deepEqual(
    scene.offers.map((o) => o.id),
    ['hnz-1', 'hnz-2'],
  )
  assert.equal(scene.offers[scene.index].packageName, 'KKH Road Trip')
  assert.equal(readScene('#explore?offer=unknown', all).view, 'galaxy')
})
test('geographic comparison includes the valley detours and no invented intercity lines', () => {
  const valley = overlay(hunza)
  assert.equal(valley.region, 'places/hunza')
  assert.ok(valley.paths[0].points.find((p) => p.name === 'Baltit Fort'))
  assert.ok(valley.paths[1].points.find((p) => p.name === 'Passu'))
  for (const path of valley.paths)
    for (const point of path.segments.flat())
      assert.ok(valley.project(point).every((v) => v > 0 && v < 1))
  const cities = overlay([
    all[0],
    all.find((x) => x.destinationId === 'karachi'),
  ])
  assert.equal(cities.region, 'places/overview')
  assert.ok(cities.paths.every((path) => path.segments.length === 0))
})
test('all original offers include at least one offline relief scene with real assets', async () => {
  const fs = await import('node:fs')
  for (const item of all) {
    const route = previewRoute(chapters(item)[0])
    assert.ok(route.stops.length)
    if (route.anchor) {
      const root = new URL(
        '../../public/regions/' + route.region,
        import.meta.url,
      )
      assert.equal(
        fs.statSync(root.pathname.replaceAll('%20', ' ') + '.bin').size,
        20402,
      )
      assert.ok(
        fs.statSync(root.pathname.replaceAll('%20', ' ') + '.webp').size > 100,
      )
    }
  }
})
test('shortlist accepts distinct valid offers without mixing the destination carousel', () => {
  const s = readScene(
    '#explore?offer=hnz-2&view=compare&compare=lhr-1,lhr-1,bad,hnz-2',
    all,
  )
  assert.deepEqual(
    s.comparison.map((x) => x.id),
    ['lhr-1', 'hnz-2'],
  )
  assert.equal(s.offers.length, 3)
})
test('departure and return use coordinates from the active route', async () => {
  const { flightTarget } = await import('./experience.js')
  const lake = chapters(hunza[0])[0]
  for (const p of [0, 0.44, 1]) {
    const { lon, lat } = flightTarget(lake, p)
    assert.deepEqual([lon, lat], previewRoute(lake).at(p))
  }
})
