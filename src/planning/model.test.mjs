import { test } from 'node:test'
import assert from 'node:assert/strict'
import { budget, profile, planFor, updateStop, minutes } from './model.js'
test('budget includes selected per-person activities and flat extras once', () => {
  const p = planFor({ priceValue: 30000, groupSize: '2–6 people' })
  const edit = updateStop({ ...p, party: 3, extras: 500 }, 'boat', { fee: 400 })
  assert.equal(budget(edit), 31700)
  assert.equal(budget({ ...edit, basis: 'person' }), 91700)
  assert.equal(budget(updateStop(edit, 'boat', { skip: true })), 30500)
  assert.equal(budget({ ...edit, party: 0 }), null)
  assert.equal(budget({ ...edit, extras: -1 }), null)
})
test('profile interpolates raw terrain in metres and trip duration uses the selected pace', () => {
  const tile = Int16Array.from(
    { length: 10201 },
    (_, i) => Math.floor(i / 101) * 10,
  )
  const route = { at: (p) => [0, p], project: (x) => x }
  const result = profile(route, tile)
  assert.equal(result[0], 0)
  assert.equal(result.at(-1), 1000)
  assert.equal(minutes(30, 40), 45)
})
