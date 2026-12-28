// One cache entry per catalog anchor. Do not accept user coordinates or URLs.
import places from '../src/catalog/places.json' with { type: 'json' }
const cache = new Map()
async function forecast(id, old) {
  const [lat, lon] = places[id]
  const headers = {
    'User-Agent': 'Z-Tour/1.0 (https://github.com/ms835857/z-tour)',
  }
  if (old?.modified) headers['If-Modified-Since'] = old.modified
  const response = await fetch(
    'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' +
      lat.toFixed(4) +
      '&lon=' +
      lon.toFixed(4),
    { headers, signal: AbortSignal.timeout(10000) },
  )
  const expires = Math.max(
    Date.now() + 10800000,
    Date.parse(response.headers.get('expires')) || 0,
  )
  if (response.status === 304 && old?.data) return { ...old, expires }
  if (!response.ok) throw Error('Weather unavailable')
  const { properties } = await response.json()
  const rows = properties.timeseries
    .slice(0, 48)
    .map(({ time, data }) => ({
      time,
      temp: data.instant.details.air_temperature,
      rain: data.next_1_hours?.details.precipitation_amount,
    }))
  return {
    expires,
    modified: response.headers.get('last-modified'),
    data: { updated: properties.meta.updated_at, rows },
  }
}
export function forecasts(server) {
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!['/forecast.json', '/z-tour/forecast.json'].includes(url.pathname))
      return next()
    const id = url.searchParams.get('place')
    if (req.method !== 'GET' || !Object.hasOwn(places, id)) {
      res.writeHead(400)
      res.end()
      return
    }
    let entry = cache.get(id)
    if (!entry || entry.expires <= Date.now()) {
      const task = forecast(id, entry)
        .catch(() => ({ expires: Date.now() + 60000 }))
        .then((result) => {
          cache.set(id, result)
          return result
        })
      entry = { task, expires: Infinity }
      cache.set(id, entry)
    }
    const result = entry.task ? await entry.task : entry
    res.writeHead(result.data ? 200 : 503, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    })
    res.end(JSON.stringify(result.data || {}))
  })
}
