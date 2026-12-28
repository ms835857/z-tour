import assert from 'node:assert/strict'
import test from 'node:test'
import { itineraryRoute } from '../journey/geography.js'
import { days } from './data.js'

test('Nine days, eight stays, continuous daily stops and a rest day', () => {
  assert.equal(days.length, 9)
  assert.equal(days.filter((day) => day.hotel).length, 8)
  for (let day = 1; day <= 9; day++) {
    const r = itineraryRoute(day)
    assert.equal(r.stationary, day === 6)
    assert.ok(r.modeled)
    assert.equal(Math.round(r.km), r.info.km)
    assert.equal(r.stops[0].p, 0)
    assert.equal(r.stops.at(-1).p, day === 6 ? 0 : 1)
    if (day > 1) assert.equal(r.stops[0].name, days[day - 2].stops.at(-1).name)
    for (const [i, s] of r.stops.entries()) {
      if (i) assert.ok(s.p > r.stops[i - 1].p)
      const [x, y] = r.at(s.p)
      assert.ok(
        Math.hypot((x - s.lon) * 90000, (y - s.lat) * 111000) < 200,
        s.name,
      )
    }
    assert.ok(r.path.flat().every((x) => x >= 0 && x <= 1))
  }
})
test('Lake cutaway follows the same stops as the day five itinerary', () => {
  const r = itineraryRoute()
  assert.equal(r.km.toFixed(1), '9.1')
  assert.deepEqual(
    r.stops.map((s) => s.name),
    days[4].stops.slice(1, 4).map((s) => s.name),
  )
})
