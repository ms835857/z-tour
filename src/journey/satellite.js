import imagery from './imagery.json'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

// The signed-in developer supplies a public browser token. Never read a secret token.
export function satellite(
  node,
  token,
  route,
  labels,
  pause,
  ready,
  failed,
  notify,
  hosted = false,
) {
  const { points, at, stationary, box } = route
  const stops = route.markers || route.stops
  const zoom = Math.min(
    15.5,
    Math.log2(350 / Math.max(0.002, box[2] * route.span)),
  )
  const hunza = ['lake', 'karimabad', 'gojal'].includes(route.region)
  let vector = !hosted
  let switching = false
  const map = new mapboxgl.Map({
    container: node,
    accessToken: token,
    style: vector
      ? 'mapbox://styles/mapbox/outdoors-v12'
      : 'mapbox://styles/mapbox/satellite-v9',
    center: at(stops[0].p),
    refreshExpiredTiles: false,
    renderWorldCopies: false,
    projection: 'mercator',
    zoom,
    pitch: 45,
    maxPitch: 68,
    maxZoom: 17,
    fadeDuration: 0,
    attributionControl: true,
    collectResourceTiming: false,
  })
  let disposed = false,
    loaded = false,
    lastFrame = 0,
    progress = 0
  let timeout = setTimeout(() => {
    if (!loaded) failed()
  }, 30000)
  function stop(e) {
    if (e.originalEvent) pause()
  }
  map.on('movestart', stop)
  map.on('error', (event) => {
    if (disposed || switching) return
    const code = event.error?.status
    if (code === 429 && !vector) {
      switching = true
      vector = true
      loaded = false
      notify(
        hunza
          ? 'Mapbox Satellite limited (429). Using Sentinel-2.'
          : 'Mapbox Satellite limited (429). Using Outdoors.',
      )
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        if (!loaded) failed(429)
      }, 30000)
      queueMicrotask(() => {
        if (disposed) return
        map.once('style.load', () => {
          switching = false
          drawRoute()
        })
        map.setStyle('mapbox://styles/mapbox/outdoors-v12', { diff: false })
      })
      return
    }
    if (code === 401 || code === 403 || code === 429 || !loaded)
      queueMicrotask(() => {
        if (!disposed) failed(code)
      })
  })
  function positions() {
    const bounds = node.getBoundingClientRect()
    const used = []
    const active = stops.findLastIndex((s) => s.p <= progress)
    const indices = stops
      .map((_, i) => i)
      .sort(
        (a, b) =>
          Number(labels[b]?.dataset.priority === 'yes') -
            Number(labels[a]?.dataset.priority === 'yes') ||
          Number(!!stops[b].sight) - Number(!!stops[a].sight) ||
          Math.abs(a - active) - Math.abs(b - active),
      )
    indices.forEach((i) => {
      const el = labels[i]
      if (!el || !stops[i]) return
      const { x, y } = map.project(at(stops[i].p))
      el.hidden =
        el.dataset.filtered === 'yes' ||
        x < 40 ||
        x > bounds.width - 45 ||
        y < 42 ||
        y > bounds.height - 44 ||
        used.some((pt) => Math.abs(pt.x - x) < 118 && Math.abs(pt.y - y) < 44)
      if (!el.hidden) used.push({ x, y })
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    })
  }
  const vehicle = new mapboxgl.Marker({ color: '#ed872b', scale: 0.8 })
    .setLngLat(points[0])
    .addTo(map)
  const bounds = points.reduce(
    (b, p) => b.extend(p),
    new mapboxgl.LngLatBounds(),
  )
  map.on('render', positions)
  map.once('load', () => {
    if (!switching && !loaded) drawRoute()
  })
  function drawRoute() {
    if (disposed) return
    try {
      if (vector && hunza) {
        const root = new URL(import.meta.env.BASE_URL + 'hunza/', location.href)
          .href
        const symbols = map
          .getStyle()
          .layers.find((layer) => layer.type === 'symbol')?.id
        for (const tile of imagery.tiles) {
          map.addSource(tile.name, {
            type: 'image',
            url: root + tile.name,
            coordinates: tile.coordinates,
          })
          map.addLayer(
            {
              id: tile.name,
              type: 'raster',
              source: tile.name,
              paint: { 'raster-fade-duration': 0 },
            },
            symbols,
          )
        }
        map.addSource('relief', {
          type: 'raster-dem',
          tiles: [root + 'heights/{z}/{x}/{y}.png'],
          bounds: imagery.bounds,
          tileSize: 512,
          minzoom: 8,
          maxzoom: 11,
          encoding: 'mapbox',
        })
        map.setTerrain({ source: 'relief', exaggeration: 1 })
      } else if (!vector) {
        map.addSource('relief', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14,
        })
        map.setTerrain({ source: 'relief', exaggeration: 1 })
      }
      if (!stationary) {
        map.addSource('journey', {
          type: 'geojson',
          lineMetrics: true,
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: points },
          },
        })
        map.addLayer({
          id: 'journey',
          source: 'journey',
          type: 'line',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#fff', 'line-width': 5 },
        })
      }
      clearTimeout(timeout)
      progress = -1
      loaded = true
      ready(
        !vector
          ? 'Mapbox Satellite'
          : hunza
            ? 'Mapbox Outdoors · Sentinel-2, September 2025 · 10 m imagery'
            : 'Mapbox Outdoors',
      )
    } catch {
      failed()
    }
  }
  return {
    refreshLabels: positions,
    show(p, wide, animate) {
      if (!loaded || disposed) return
      const now = performance.now()
      if (animate && now - lastFrame < 50 && p < 1) return
      lastFrame = now
      if (!stationary && p !== progress)
        map.setPaintProperty('journey', 'line-gradient', [
          'step',
          ['line-progress'],
          '#ff942a',
          Math.max(0.00001, p),
          '#fff',
        ])
      progress = p
      vehicle.setLngLat(at(p))
      if (wide === 1 && !animate && !stationary) {
        map.fitBounds(bounds, { padding: 60, duration: 0 })
      } else {
        const center = at(p)
        map.jumpTo({
          center,
          zoom: Math.min(14, zoom + (route.detail ? 2.75 : 1.7) * (1 - wide)),
          pitch: 55 - 25 * wide,
          bearing: stationary ? p * 360 : 12 * Math.sin(p * 3.14),
        })
      }
    },
    zoom(factor) {
      pause()
      map.zoomTo(map.getZoom() - Math.log2(factor))
    },
    dispose() {
      disposed = true
      clearTimeout(timeout)
      vehicle.remove()
      map.remove()
    },
  }
}
