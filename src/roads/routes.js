import lines from './lines.json' with { type: 'json' }
import photos from '../sights/photos.json' with { type: 'json' }
import { pathFor } from '../journey/geography.js'

const routes = {
  skardu: [
    'Skardu',
    [
      'lower-kachura',
      'Lower Kachura Lake',
      'Shangrila and the forested lakeshore are visible in the gallery.',
      'Confirm resort entry and the walk from the access road.',
    ],
    [
      'upper-kachura',
      'Upper Kachura Lake',
      'Compare the two lakes and look for reflections of the rocky slopes.',
      'The modeled drive ends roughly 640 m from the lake in a straight line. Confirm the remaining walk.',
    ],
  ],
  swat: [
    'Mingora',
    [
      'fizagat',
      'Fizagat Park',
      'Break up the climb with a visit beside the Swat River.',
      'Check the entrance, paths and seating with the operator.',
    ],
    [
      'malam-jabba',
      'Malam Jabba',
      'Look across the hillside and ski slopes above the valley.',
      'Confirm resort admission and seasonal activity availability.',
    ],
  ],
  muzaffarabad: [
    'Muzaffarabad',
    [
      'red-fort',
      'Red Fort',
      'See the stone walls of Muzaffarabad Fort before heading uphill.',
      'Ask about current entry restrictions and uneven ground.',
    ],
    [
      'pir-chinasi',
      'Pir Chinasi',
      'Look for the hilltop shrine and views back across the valley.',
      'The marker is a road approach. Confirm the walk and current access.',
    ],
  ],
}
export function extraChapter(key) {
  if (!Object.hasOwn(routes, key)) return null
  const [start, , end] = routes[key]
  return { key, extra: true, name: start + ' → ' + end[1] }
}
export function extraRoute({ key, name }) {
  const { box, points, split } = lines[key]
  const geo = pathFor(points, box)
  const [start, mid, end] = routes[key]
  return {
    ...geo,
    points,
    box,
    extra: key,
    region: 'new55/' + key,
    span: 0.66,
    modeled: true,
    detail: false,
    stationary: false,
    info: { name, stops: [] },
    stops: [
      { name: start, p: 0, note: 'Suggested departure' },
      { name: mid[1], p: geo.fractions[split], note: mid[2] },
      { name: end[1], p: 1, note: end[3] },
    ],
  }
}
export function extraSights(route) {
  return routes[route.extra]
    .slice(1)
    .map(([id, name, description, access], i) => {
      const img = photos[id]
      return {
        id,
        name,
        description,
        access,
        p: route.stops[i + 1].p,
        kind: route.extra === 'muzaffarabad' ? 'Culture' : 'Scenery',
        status: id === 'upper-kachura' ? 'Detour' : 'Visit',
        time: 'Confirm locally',
        photo: 'gallery/' + id + '.jpg',
        credit: [name, img.credit, img.license].join(' · '),
        source: img.source,
      }
    })
}
