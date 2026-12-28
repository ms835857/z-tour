import {aliases} from '../planning/language'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Minus,
  Plus,
  Search,
  LocateFixed,
} from 'lucide-react'
import { group, labelLayout, project } from './geography'
import './map.css'

const root = import.meta.env.BASE_URL + 'regions/places/overview'
function Relief({ places, selected, choose, flat, fail, reset }) {
  const canvas = useRef(null),
    layer = useRef(null),
    image = useRef(null)
  const [engine, setEngine] = useState(null)
  useEffect(() => {
    const node = canvas.current,
      img = image.current
    if (flat) return
    const ac = new AbortController()
    let scene
    node.addEventListener('webglcontextlost', fail)
    async function start() {
      const [{ mount }, raw] = await Promise.all([
        import('./landscape'),
        fetch(root + '.bin', { signal: ac.signal }).then((r) =>
          r.arrayBuffer(),
        ),
        img.decode(),
      ])
      if (ac.signal.aborted) return
      scene = mount(node, raw, img)
      setEngine(scene)
    }
    start().catch(() => {
      if (!ac.signal.aborted) fail()
    })
    return () => {
      ac.abort()
      node.removeEventListener('webglcontextlost', fail)
      scene?.dispose()
    }
  }, [flat, fail])
  useEffect(() => {
    const el = layer.current
    const layout = labelLayout(el, places, selected)
    if (!flat && engine) {
      engine.update(layout, selected)
      return
    }
    function orient() {
      const w = el.clientWidth,
        h = el.clientHeight,
        size = Math.min(w, h)
      layout((p) => {
        const [u, v] = project(p)
        return [w / 2 + (u - 0.5) * size, h / 2 + (v - 0.5) * size]
      })
    }
    const observer = new ResizeObserver(orient)
    observer.observe(el)
    orient()
    return () => observer.disconnect()
  }, [flat, places, selected, engine, reset])
  return (
    <div className="za-relief">
      <img ref={image} src={root + '.webp'} alt="" hidden={!!engine} />
      {!flat && (
        <canvas
          ref={canvas}
          aria-label="Pakistan relief. Drag to rotate and scroll to zoom."
        />
      )}
      <div className="za-labels" ref={layer}>
        {places.map((place) => (
          <button
            key={place.id}
            data-place={place.id}
            aria-pressed={place === selected}
            onClick={() => choose(place)}
            tabIndex={-1}
          >
            {place.name}
          </button>
        ))}
      </div>
      <div className="za-tools">
        {engine && (
          <>
            <button aria-label="Zoom in" onClick={() => engine.zoom(0.72)}>
              <Plus size={18} />
            </button>
            <button aria-label="Zoom out" onClick={() => engine.zoom(1.38)}>
              <Minus size={18} />
            </button>
          </>
        )}
        <button aria-label="Reset national view" onClick={reset.action}>
          <LocateFixed size={18} />
        </button>
      </div>
      <div className="za-credit">
        Approximate locations ·{' '}
        <a href="https://www.openstreetmap.org/copyright">© OSM</a> ·{' '}
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
          Mapzen Terrain / USGS
        </a>
      </div>
    </div>
  )
}
export default function MapView({ items, onDestination, onClose }) {
  const [query, search] = useState('')
  const [id, select] = useState(null)
  const [flat, switchView] = useState(
    () => navigator.connection?.saveData === true,
  )
  const [error, notify] = useState(false)
  const [version, refresh] = useState(0)
  const fail = useMemo(
    () => () => {
      notify(true)
      switchView(true)
    },
    [],
  )
  const reset = useMemo(
    () => ({
      version,
      action: () => {
        select(null)
        refresh((v) => v + 1)
      },
    }),
    [version],
  )
  const groups = useMemo(() => group(items), [items])
  const places = useMemo(
    () =>
      groups.filter((p) =>
        (p.name + ' ' + p.region + ' ' + (aliases[p.id]||''))
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [groups, query],
  )
  const selected = places.find((p) => p.id === id)
  const active = selected || places[0]
  const list = useRef(null)
  const back = useRef(null)
  useEffect(() => {
    back.current.focus({ preventScroll: true })
  }, [])
  function choose(place) {
    select(place.id)
    list.current.children[places.indexOf(place)]?.scrollIntoView({
      block: 'nearest',
    })
    if (place === selected) refresh((v) => v + 1)
  }
  return (
    <section
      className="za-map"
      aria-label="Pakistan map"
      role="dialog"
      aria-modal="true"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      <header>
        <button onClick={onClose} ref={back}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2>Pakistan</h2>
        <div className="za-mode">
          <button
            aria-pressed={!flat}
            onClick={() => {
              notify(false)
              switchView(false)
            }}
          >
            3D
          </button>
          <button aria-pressed={flat} onClick={() => switchView(true)}>
            2D
          </button>
        </div>
      </header>
      <Relief
        key={String(flat)}
        places={places}
        selected={selected}
        flat={flat}
        fail={fail}
        choose={choose}
        reset={reset}
      />
      <aside>
        <label>
          <Search size={17} />
          <input
            aria-label="Search map destinations"
            value={query}
            placeholder="Find a place or region"
            type="search"
            onChange={(e) => {
              search(e.target.value)
              select(null)
              list.current.scrollTop = 0
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && active) choose(active)
            }}
          />
        </label>
        <div className="za-status" role="status">
          {error
            ? '3D unavailable · Overhead map'
            : places.length + ' destination' + (places.length === 1 ? '' : 's')}
        </div>
        <div ref={list} className="za-list">
          {places.map((place) => (
            <button
              key={place.id}
              aria-pressed={place === selected}
              onClick={() => choose(place)}
            >
              <MapPin size={16} />
              <span>
                {place.name}
                <small>{place.region}</small>
              </span>
              <em>
                {place.ids.length} trip{place.ids.length > 1 ? 's' : ''}
              </em>
            </button>
          ))}
          {!active && (
            <p>No matches. Try another name or adjust your trip filters.</p>
          )}
        </div>
        {active && (
          <footer>
            <strong>{active.name}</strong>
            <p>Sample from PKR {active.price.toLocaleString('en-US')}</p>
            <button onClick={() => onDestination(active.id, active.ids)}>
              View packages <ArrowUpRight size={17} />
            </button>
          </footer>
        )}
      </aside>
    </section>
  )
}
