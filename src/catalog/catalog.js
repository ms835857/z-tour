import { destinations } from '../data/destinations.js'
import { packages } from '../data/packages.js'
import places from './places.json' with { type: 'json' }

// Approximate OSM place anchors and regional centres. No inferred driving paths.
const byId = new Map(
  destinations.map((d) => {
    const [lat, lon] = places[d.id]
    return [d.id, { ...d, lat, lon }]
  }),
)
const originals = Object.entries(packages).flatMap(([destinationId, offers]) =>
  offers.map((offer) => ({ ...offer, destinationId })),
)
export function library(drafts) {
  return [...drafts, ...originals].map((item) => ({
    ...item,
    place: byId.get(item.destinationId),
  }))
}
const landmarks = {
  'hnz-1': ['hunza', 'baltit_fort', 'altit_fort'],
  'hnz-2': ['islamabad', 'hunza', 'passu'],
}
export function tripPoints(item) {
  return (item.stops || landmarks[item.id] || [item.destinationId]).map((id) =>
    byId.get(id),
  )
}
export function shortlist(ids, id) {
  return ids.includes(id)
    ? ids.filter((x) => x !== id)
    : ids.length < 3
      ? [...ids, id]
      : ids
}
export function recommend(
  items,
  {
    search = '',
    max = '',
    category = '',
    party = '',
    sort = 'featured',
    saved,
  },
) {
  const key = search.toLowerCase().trim()
  const matches = items.filter((item) => {
    const [min, cap = min] = item.groupSize.match(/\d+/g).map(Number)
    return (
      (!party || (+party >= min && +party <= cap)) &&
      (!saved || saved.includes(item.id)) &&
      (!category || category === item.place.category) &&
      (!max || item.priceValue <= Number(max)) &&
      [item.place.name, item.packageName, item.agentName].some((x) =>
        x.toLowerCase().includes(key),
      )
    )
  })
  if (sort === 'price') matches.sort((a, b) => a.priceValue - b.priceValue)
  if (sort === 'duration')
    matches.sort((a, b) => parseInt(a.duration) - parseInt(b.duration))
  return matches
}
