import { chapters, previewRoute } from '../discovery/experience.js'
import { sightsFor } from './data.js'

export function highlights(offer) {
  const seen = new Set()
  return chapters(offer).flatMap((leg, legIndex) => {
    if (leg.place) return []
    const route = previewRoute(leg)
    return sightsFor(route).flatMap((x) => {
      if (seen.has(x.id)) return []
      seen.add(x.id)
      return [{ ...x, legIndex, day: leg.number, anchor: route.at(x.p) }]
    })
  })
}
const listed = {
  'skd-1': ['lower-kachura', 'upper-kachura'],
  'swt-2': ['fizagat', 'malam-jabba'],
  'hnz-1': ['boating', 'baltit', 'altit', 'duikar'],
  'hnz-2': ['cones', 'hussaini', 'borith'],
  'hnz-3': ['rakaposhi'],
}
export function mention(offer, sight) {
  return listed[offer.id]?.includes(sight.id)
    ? 'Named in sample highlights · Check charges'
    : 'Nearby suggestion · Confirm with operator'
}
export function shareJourney(offer, leg, sight) {
  const params = new URLSearchParams({ offer: offer.id, view: 'terrain', leg })
  if (sight) params.set('sight', sight)
  return '#explore?' + params
}
