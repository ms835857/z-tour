import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowLeft, Pause, Play } from 'lucide-react'
import './globe.css'

const fallback = { name: 'Hunza Valley', lat: 36.32, lon: 74.66 }
const source =
  'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/'

async function loadImage(name) {
  const image = new Image()
  image.src = import.meta.env.BASE_URL + 'globe/' + name
  await image.decode()
  return image
}

function coordinate(value, positive, negative) {
  return Math.abs(value).toFixed(2) + '° ' + (value < 0 ? negative : positive)
}

// The keyed inner flight keeps pause, loaded state and callbacks scoped to one trip.
export default function Globe({
  points = [],
  onArrive,
  reverse = false,
  origin,
}) {
  const destination = points.at(-1) ?? fallback
  return (
    <Flight
      key={[destination.lat, destination.lon, reverse].join('/')}
      destination={destination}
      origin={origin}
      reverse={reverse}
      onArrive={onArrive}
    />
  )
}

function Flight({ destination, origin, reverse, onArrive }) {
  const { name, lat, lon } = destination
  const canvas = useRef(null)
  const pin = useRef(null)
  const progress = useRef(null)
  const finished = useRef(false)
  const callback = useRef(onArrive)
  const paused = useRef(false)
  const [isPaused, setIsPaused] = useState(false)
  const originLat = origin?.lat
  const originLon = origin?.lon

  useEffect(() => {
    callback.current = onArrive
  }, [onArrive])
  function finish() {
    if (finished.current) return
    finished.current = true
    callback.current?.()
  }

  useEffect(() => {
    const surface = canvas.current
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let released = false,
      scene,
      frame,
      previous,
      elapsed = 0
    function stop() {
      if (released) return
      cancelAnimationFrame(frame)
      finish()
    }
    function tick(now) {
      if (released || finished.current) return
      const delta = previous == null ? 0 : Math.max(0, now - previous)
      previous = now
      if (!paused.current && !document.hidden) {
        elapsed += Math.min(delta, 250)
        const t = Math.min(elapsed / (reverse ? 3200 : 5000), 1)
        scene.render(t)
        progress.current.style.transform = 'scaleX(' + t + ')'
        if (t === 1) return stop()
      }
      frame = requestAnimationFrame(tick)
    }
    function visibility() {
      previous = undefined
    }
    const limit = setTimeout(stop, 6500)
    async function prepare() {
      await Promise.resolve()
      if (released || finished.current) return
      if (
        preference.matches ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180
      )
        return stop()
      if (!surface.getContext('webgl2', { alpha: true, antialias: true }))
        return stop()
      const [{ createGlobe }, ...images] = await Promise.all([
        import('./earth'),
        loadImage('earth.webp'),
        loadImage('borders.png'),
      ])
      if (released || finished.current) return
      scene = createGlobe(surface, pin.current, images, lat, lon, {
        reverse,
        origin: { lat: originLat, lon: originLon },
      })
      surface.dataset.ready = 'true'
      clearTimeout(limit)
      frame = requestAnimationFrame(tick)
    }
    prepare().catch(stop)
    surface.addEventListener('webglcontextlost', stop)
    preference.addEventListener('change', stop)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      released = true
      clearTimeout(limit)
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', visibility)
      preference.removeEventListener('change', stop)
      surface.removeEventListener('webglcontextlost', stop)
      scene?.dispose()
    }
  }, [lat, lon, reverse, originLat, originLon])

  return (
    <section
      className="earth-flight"
      aria-label="Globe flyover"
      data-paused={isPaused}
    >
      <canvas aria-hidden="true" ref={canvas} />
      <div className="earth-pin" aria-hidden="true" ref={pin}>
        <span>{name}</span>
      </div>
      <div className="earth-caption">
        <span>{reverse ? 'Leaving' : 'Approaching'}</span>
        <h1>{name}</h1>
        {Number.isFinite(lat) && Number.isFinite(lon) && (
          <p>
            {coordinate(lat, 'N', 'S')} · {coordinate(lon, 'E', 'W')}
          </p>
        )}
        <div className="earth-progress">
          <i ref={progress} />
        </div>
      </div>
      <div className="earth-actions">
        <button
          type="button"
          aria-label={isPaused ? 'Resume flight' : 'Pause flight'}
          onClick={() => {
            paused.current = !paused.current
            setIsPaused(paused.current)
          }}
        >
          {isPaused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button type="button" onClick={finish}>
          {reverse ? (
            <>
              <ArrowLeft size={17} /> Skip flight
            </>
          ) : (
            <>
              Skip flight <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>
      <div className="earth-credit">
        <a href={source} target="_blank" rel="noreferrer">
          NASA · Blue Marble 2004
        </a>
        <span aria-hidden="true"> / </span>
        <a
          href="https://www.naturalearthdata.com/"
          target="_blank"
          rel="noreferrer"
        >
          Natural Earth
        </a>
      </div>
    </section>
  )
}
