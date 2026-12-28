import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, previewRoute } from '../discovery/experience.js'
import { library } from '../catalog/catalog.js'
import { sightsFor } from './data.js'
import { highlights, shareJourney } from './guide.js'
test('sightseeing follows the displayed section with usable, labeled road anchors', () => {
  for (const offer of library([]))
    for (const chapter of chapters(offer)) {
      const r = previewRoute(chapter)
      const sights = sightsFor(r)
      if (r.detail) assert.ok(sights.some((x) => /boat/i.test(x.name)))
      if (r.anchor) assert.equal(sights.length, 0)
      for (const x of sights) {
        assert.ok(Number.isFinite(x.p) && x.p >= 0 && x.p <= 1, x.name)
        assert.ok(
          ['Visit', 'Road view', 'Detour', 'Optional', 'Confirm'].includes(
            x.status,
          ),
        )
      }
    }
})
test('a shared preview reopens the specific chapter and attraction independently of local filters', () => {
  const trip = library([]).find((x) => x.id === 'hnz-1')
  const sights = highlights(trip)
  const focus = sights.find((x) => x.legIndex > 0)
  const link = shareJourney(trip, focus.legIndex, focus.id)
  assert.ok(link.startsWith('#explore?'))
  const q = new URLSearchParams(link.split('?')[1])
  assert.equal(q.get('sight'), focus.id)
  assert.equal(q.get('leg'), String(focus.legIndex))
  assert.equal(q.get('offer'), trip.id)
})
test('an activity along the road can be absent from the listed package', async () => {
  const { mention } = await import('./guide.js')
  const trips = library([]).filter((x) => x.destinationId === 'hunza')
  const boat = trips.map((x) => highlights(x).find((y) => y.id === 'boating'))
  assert.match(mention(trips[0], boat[0]), /Named/)
  assert.match(mention(trips[1], boat[1]), /suggestion/)
  assert.ok(boat.every((x) => x.anchor.every(Number.isFinite)))
})

test('featured cards start a moving road preview with a photographed arrival',()=>{
  const places = ['hunza','passu','rakaposhi_basecamp','babusar_top','naran_kaghan','baltit_fort','gulmit','gojal','altit_fort']
  for (const offer of library([]).filter(x=>places.includes(x.destinationId))) {
    const r=previewRoute(chapters(offer)[0])
    assert.ok(!r.stationary && r.km>0 && r.points.length>2,offer.id)
    assert.ok(sightsFor(r).some(x=>x.p>0 && x.photo),offer.id)
  }
})
