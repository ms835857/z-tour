import regions from './regions.json' with { type: 'json' }
import lake from './lake.json' with { type: 'json' }
import { stops as lakeStops } from './route.js'
import { days } from '../itinerary/data.js'
import { lines, splits } from '../itinerary/lines.js'

export const regionKeys = [
  'kaghan',
  'babusar',
  'gilgit',
  'karimabad',
  'gojal',
  'karimabad',
  'gilgit',
  'babusar',
  'kaghan',
]

export function pathFor(points, box) {
  const [cx, cy, w, h] = box
  const project = ([x, y]) => [(x - cx) / w + 0.5, 0.5 - (y - cy) / h]
  const path = points.map(project)
  const d = [0]
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i]
    d.push(d[i - 1] + Math.hypot(x - path[i - 1][0], y - path[i - 1][1]))
  }
  const length = d.at(-1)
  const fractions = d.map((value) => value / (length || 1))
  function at(p) {
    if (p <= 0 || !length) return points[0]
    if (p >= 1) return points.at(-1)
    let lo = 0,
      hi = points.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (fractions[m] < p) lo = m
      else hi = m
    }
    const ratio = (p - fractions[lo]) / (fractions[hi] - fractions[lo])
    return points[lo].map((x, i) => x + (points[hi][i] - x) * ratio)
  }
  return { at, project, path, fractions, length, km: length * h * 111.2 }
}

export function itineraryRoute(day) {
  const detail = !day
  const info = days[(day || 5) - 1]
  const region = detail ? 'lake' : regionKeys[day - 1]
  const waypoints = info.stops.map((s) => [s.lon, s.lat])
  const points = detail
    ? lake
    : lines[day - 1]?.length
      ? lines[day - 1]
      : waypoints
  const geo = pathFor(points, regions[region])
  const stationary = !detail && (day === 6 || !geo.length)
  const modeled = detail || stationary || Boolean(lines[day - 1]?.length)
  const stops = detail
    ? lakeStops
    : info.stops.map((s, i) => ({
        ...s,
        p: stationary ? 0 : geo.fractions[modeled ? splits[day - 1][i] : i],
      }))
  const span = Math.max(
    ...[0, 1].map((i) => {
      const values = geo.path.map((p) => p[i])
      return Math.max(...values) - Math.min(...values)
    }),
  )
  return {
    ...geo,
    span,
    box: regions[region],
    info,
    modeled,
    stationary,
    detail,
    points,
    day,
    region,
    stops,
  }
}
