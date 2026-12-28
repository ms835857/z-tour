import test from 'node:test'
import assert from 'node:assert/strict'
import { library, tripPoints, recommend, shortlist } from './catalog.js'
test('all original offers have distinct links and geographic previews', () => {
  const all = library([])
  assert.equal(all.length, 307)
  assert.equal(new Set(all.map((x) => x.id)).size, 307)
  assert.equal(new Set(all.map((x) => x.destinationId)).size, 101)
  for (const offer of all) {
    const points = tripPoints(offer)
    assert.ok(points.length > 0)
    for (const p of points)
      assert.ok(p.lat > 23 && p.lat < 38 && p.lon > 60 && p.lon < 78, p.name)
  }
})
test('draft route order survives and comparison cap is three', () => {
  const all = library([
    {
      id: 'local-test',
      destinationId: 'hunza',
      stops: ['lahore', 'islamabad', 'hunza'],
    },
  ])
  assert.deepEqual(
    tripPoints(all.find((x) => x.id === 'local-test')).map((x) => x.id),
    ['lahore', 'islamabad', 'hunza'],
  )
  assert.deepEqual(shortlist(['a', 'b', 'c'], 'd'), ['a', 'b', 'c'])
  assert.deepEqual(shortlist(['a', 'b', 'c'], 'b'), ['a', 'c'])
})
test('personalization uses the selected place and budget together', () => {
  const matches = recommend(library([]), { search: 'Hunza Valley', max: 70000 })
  assert.ok(matches.some((x) => x.id === 'hnz-2'))
  assert.ok(!matches.some((x) => x.id === 'hnz-1'))
})
