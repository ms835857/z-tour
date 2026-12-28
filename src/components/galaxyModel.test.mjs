import assert from 'node:assert/strict'
import test from 'node:test'
import { findPlaces, categories } from './galaxyModel.js'

test('hubs include every original destination once, with Hunza under Nature', () => {
  const all = categories.flatMap((hub) => findPlaces({ hub }))
  assert.equal(new Set(all.map((p) => p.id)).size, 101)
  assert.equal(all.flatMap((p) => p.ids).length, 307)
  assert.equal(findPlaces({ hub: 'Nature' })[0].id, 'hunza')
})
test('search and filters pass only matching offer IDs through to the orbit', () => {
  assert.deepEqual(
    findPlaces({ query: '  HUNZA ', budget: 'premium' })[0].ids,
    ['hnz-1', 'hnz-2'],
  )
  assert.equal(findPlaces({ query: 'hunza', duration: 'weekend' }).length, 0)
  assert.equal(
    findPlaces({ budget: 'budget', duration: 'weekend' }).some(
      (p) => p.id === 'bhurban',
    ),
    false,
  )
})
