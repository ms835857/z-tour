import { extraChapter, extraRoute } from '../roads/routes.js'
import { tripPoints } from '../catalog/catalog.js'
import { itineraryRoute, pathFor } from '../journey/geography.js'
import { splits } from '../itinerary/lines.js'

// Editorial sequences for the fictional offers. Day assignments are proposals,
// not agency commitments. Only mapped road sections get a vehicle or distance.
const drives = {
  lake: { name: 'Attabad to Gulmit', day: 0 },
  forts: { name: 'Baltit & Altit forts', day: 4 },
  passu: { name: 'North to Passu', day: 5, end: 4 },
  view: { name: 'Rakaposhi to Karimabad', day: 3, start: 2 },
  base: { name: 'Karimabad', day: 6 },
  highway: { name: 'Hunza approach', day: 3 },
  south: { name: 'Return to Chilas', day: 7 },
  north: { name: 'Kaghan Valley', day: 1 },
  crossing: { name: 'Babusar Pass', day: 2 },
}
const sequences = {
  'hnz-1': [
    ['lake', 4],
    ['forts', 3],
    ['highway', 2],
    ['base', 5],
    ['south', 6],
  ],
  'hnz-2': [
    ['passu', 3],
    ['north', 1],
    ['crossing', 2],
    ['lake', 4],
  ],
  'hnz-3': [
    ['view', 2],
    ['base', 3],
    ['forts', 4],
    ['lake', 5],
    ['south', 7],
  ],
}
// Reuse sampled roads only where they illustrate the destination or approach.
// These are geographic previews, independent of the operator's actual schedule.
const approaches = {
  passu: drives.passu,
  gojal: drives.passu,
  gulmit: drives.lake,
  rakaposhi_basecamp: {
    name: 'Road to Rakaposhi viewpoint',
    day: 3,
    start: 1,
    end: 2,
  },
  baltit_fort: drives.forts,
  altit_fort: drives.forts,
  babusar_top: { name: 'Naran to Babusar Pass', day: 2, end: 1 },
  naran_kaghan: { name: 'Balakot to Naran', day: 1, start: 2 },
}

export function chapters(offer) {
  const extra = !offer.stops && extraChapter(offer.destinationId)
  if (extra) return [extra]
  const approach = !offer.stops && approaches[offer.destinationId]
  if (approach) return [{ ...approach, key: offer.destinationId }]
  const mapped = sequences[offer.id]
  if (mapped)
    return mapped.map(([key, number]) => ({ ...drives[key], key, number }))
  return tripPoints(offer).map((place, index) => ({
    name: place.name,
    place,
    key: place.id + '-' + index,
  }))
}
export function placeBox(place) {
  const { lon, lat } = place || { lon: 69, lat: 30.5 }
  const span = place?.id ? 0.64 : 17
  return [lon, lat, span / Math.cos((lat * Math.PI) / 180), span]
}
export function previewRoute(chapter) {
  if (chapter.extra) return extraRoute(chapter)
  const { place, day, start = 0, end } = chapter
  if (place) {
    const box = placeBox(place)
    const points = [[place.lon, place.lat]]
    const region = 'places/' + place.id
    return {
      ...pathFor(points, box),
      points,
      box,
      region,
      span: 0,
      info: { name: place.name, stops: [] },
      stops: [{ name: place.name, p: 0, note: place.description }],
      detail: false,
      stationary: true,
      modeled: true,
      anchor: true,
    }
  }
  const base = itineraryRoute(day)
  if (!start && end === undefined) return base
  const indices = splits[day - 1].slice(
    start,
    end === undefined ? undefined : end + 1,
  )
  const points = base.points.slice(indices[0], indices.at(-1) + 1)
  const geo = pathFor(points, base.box)
  const stops = base.stops
    .slice(start, start + indices.length)
    .map((s, i) => ({ ...s, p: geo.fractions[indices[i] - indices[0]] }))
  return { ...base, ...geo, points, stops }
}

// The comparison focuses on the Hunza valley. Long transfers are deliberately
// excluded to keep the local detours legible at one consistent scale.
const focus = {
  'hnz-1': ['forts', 'lake'],
  'hnz-2': ['passu'],
  'hnz-3': ['view'],
}
export function overlay(offers) {
  const place = offers[0].place
  const paths = offers.map((item) => {
    const legs = focus[item.id]
    if (!legs) return { item, points: tripPoints(item), segments: [] }
    const routes = legs.map((key) => previewRoute(drives[key]))
    const points = routes.flatMap((r) =>
      r.stops.map((s) => {
        const [lon, lat] = r.at(s.p)
        return { name: s.name, lat, lon }
      }),
    )
    return { item, points, segments: routes.map((r) => r.points) }
  })
  const local = placeBox(place)
  const wide = paths.some((path) =>
    path.points.some(
      (p) =>
        Math.abs(p.lon - local[0]) > local[2] * 0.45 ||
        Math.abs(p.lat - local[1]) > local[3] * 0.45,
    ),
  )
  const box = wide ? placeBox() : local
  const region = 'places/' + (wide ? 'overview' : place.id)
  const project = ([x, y]) => [
    (x - box[0]) / box[2] + 0.5,
    0.5 - (y - box[1]) / box[3],
  ]
  return { box, region, paths, project }
}

export function readScene(hash, items) {
  const params = new URLSearchParams(hash.split('?')[1])
  const active = items.find((x) => x.id === params.get('offer'))
  if (!active) return { view: 'galaxy', offers: [] }
  const filter = params.get('set')?.split(',')
  const offers = items.filter(
    (x) =>
      x.id === active.id ||
      (x.destinationId === active.destinationId &&
        (!filter || filter.includes(x.id))),
  )
  const view = params.get('view')
  const shortlist = [...new Set(params.get('compare')?.split(','))]
    .map((id) => items.find((x) => x.id === id))
    .filter(Boolean)
    .slice(0, 3)
  return {
    active,
    offers,
    comparison:
      shortlist.length > 1 && shortlist.includes(active) ? shortlist : offers,
    index: offers.indexOf(active),
    view: ['compare', 'details', 'flight', 'terrain', 'return'].includes(view)
      ? view
      : 'orbit',
  }
}

export function flightTarget(chapter, progress = 0) {
  if (chapter.place) return chapter.place
  const [lon, lat] = previewRoute(chapter).at(progress)
  return { name: chapter.name, lon, lat }
}
