import { useState, useEffect, useRef, useMemo } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Earth,
  Library,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { findPlaces, filters, categories, places } from './galaxyModel'
import './galaxy.css'

const hubs = categories.map((hub) => ({
  id: 'hub-' + hub,
  hub,
  name: hub,
  count: places.filter((p) => p.hub === hub).length,
}))
const featured = findPlaces({ query: 'Hunza Valley' })[0]

function Orbit({ items, suspended, select, fallback }) {
  const surface = useRef(null)
  const buttons = useRef([])
  const [scene, mount] = useState(null)
  useEffect(() => {
    let released = false,
      engine
    const canvas = surface.current
    function lost() {
      if (!released) fallback(true)
    }
    canvas.addEventListener('webglcontextlost', lost)
    import('./galaxyScene')
      .then(({ mountGalaxy }) => {
        if (released) return
        engine = mountGalaxy(canvas)
        mount(engine)
      })
      .catch(lost)
    return () => {
      released = true
      canvas.removeEventListener('webglcontextlost', lost)
      engine?.dispose()
    }
  }, [fallback])
  useEffect(() => {
    scene?.populate(items, buttons.current)
  }, [scene, items])
  useEffect(() => {
    scene?.pause(suspended)
  }, [scene, suspended])
  return (
    <div className="gx-orbit">
      <canvas
        ref={surface}
        aria-label="Holographic Earth. Drag to rotate the globe."
      />
      {!scene && <p role="status">Opening the galaxy…</p>}
      {items.map((item, i) => (
        <button
          key={item.id}
          hidden={!scene}
          className="gx-node"
          ref={(el) => {
            buttons.current[i] = el
          }}
          aria-label={item.name}
          onClick={() => select(item)}
        >
          <span>{item.name}</span>
          <small>
            {item.ids
              ? item.ids.length +
                (item.ids.length === 1 ? ' package' : ' packages')
              : item.count + ' places'}
          </small>
        </button>
      ))}
      <a
        className="gx-credit"
        href={import.meta.env.BASE_URL + 'globe/SOURCE.md'}
        target="_blank"
        rel="noreferrer"
      >
        NASA · Map credits
      </a>
    </div>
  )
}

function FilterPanel({ value, onChange, reset, close }) {
  return (
    <section aria-label="Refine destinations" className="gx-panel">
      <div>
        <h2>Filters</h2>
        <button onClick={reset}>Reset</button>
        <button aria-label="Close filters" onClick={close}>
          <X size={17} />
        </button>
      </div>
      {filters.map(([field, label, options]) => (
        <fieldset key={field}>
          <legend>{label}</legend>
          {options.map(([key, text]) => (
            <button
              key={key}
              aria-pressed={value[field] === key}
              onClick={() => onChange(field, value[field] === key ? '' : key)}
            >
              {text}
            </button>
          ))}
        </fieldset>
      ))}
      <label>
        Travelers
        <input
          min="1"
          max="99"
          type="number"
          value={value.travelers || ''}
          placeholder="Any size"
          onChange={(e) => onChange('travelers', Number(e.target.value))}
        />
      </label>
      <button className="gx-apply" onClick={close}>
        Show results
      </button>
    </section>
  )
}

export default function GraphView({ onDestination, suspended }) {
  const [query, search] = useState('')
  const [hub, focusHub] = useState('')
  const [criteria, apply] = useState({})
  const [page, go] = useState(0)
  const [lost, fallback] = useState(false)
  const [list, toggle] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [panel, expand] = useState(() => list && window.innerWidth > 990)
  const useList = list || lost
  const count = Object.values(criteria).filter(Boolean).length
  const filtering = !!(query.trim() || count)
  const browsing = !!hub || filtering
  const results = useMemo(
    () => findPlaces({ ...criteria, query, hub }),
    [criteria, query, hub],
  )
  const items = useMemo(
    () => (!browsing ? hubs : results.slice(page * 6, page * 6 + 6)),
    [browsing, page, results],
  )
  const pages = Math.ceil(results.length / 6)
  function reset() {
    search('')
    focusHub('')
    apply({})
    go(0)
  }
  function select(item) {
    if (item.ids) {
      onDestination(item.id, item.ids)
    } else {
      focusHub(item.hub)
      go(0)
    }
  }
  function filter(field, next) {
    apply({ ...criteria, [field]: next })
    go(0)
  }
  function changeSearch(text) {
    search(text)
    focusHub('')
    go(0)
  }
  return (
    <section
      className="galaxy-shell"
      aria-label="Explore Pakistan"
      inert={!!suspended}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        if (panel) expand(false)
        else reset()
      }}
    >
      <header className="gx-header">
        <a href="#home" className="gx-brand" aria-label="Z-Tour home">
          <Compass size={25} />
          Z-Tour
        </a>
        <div className="gx-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search destinations"
            placeholder="Search destinations"
            value={query}
            onChange={(e) => changeSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim() && results.length === 1)
                select(results[0])
            }}
          />
        </div>
        <div className="gx-actions">
          <button
            onClick={() => expand(!panel)}
            aria-expanded={panel}
            aria-label="Toggle filters"
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {count > 0 && <b>{count}</b>}
          </button>
          {!lost && (
            <button
              onClick={() => {
                toggle(!list)
                expand(false)
              }}
              aria-label={list ? '3D' : 'List'}
            >
              {list ? <Earth size={17} /> : <List size={17} />}
              <span>{list ? '3D' : 'List'}</span>
            </button>
          )}
          <a
            className="galaxy-catalog"
            href="#packages"
            aria-label="All packages"
          >
            <Library size={17} />
            <span>All packages</span>
          </a>
        </div>
      </header>
      <div className={'gx-area' + (panel ? ' gx-refine' : '')}>
        {panel && (
          <button
            className="gx-shade"
            aria-label="Dismiss filters"
            onClick={() => expand(false)}
          />
        )}
        {panel && (
          <FilterPanel
            value={criteria}
            onChange={filter}
            reset={reset}
            close={() => expand(false)}
          />
        )}
        <div className="gx-world">
          <div className="gx-intro">
            {browsing && (
              <button aria-label="Back to hubs" onClick={reset}>
                <ArrowLeft size={17} /> Hubs
              </button>
            )}
            <div>
              <h1>
                {hub || (filtering ? 'Search results' : 'Explore Pakistan')}
              </h1>
              <p role="status">
                {browsing
                  ? 'Found ' + results.length + ' matching destinations'
                  : lost
                    ? '3D unavailable · Choose a hub below'
                    : 'Choose a hub to discover its destinations'}
              </p>
            </div>
          </div>
          {useList ? (
            <section className="galaxy-list" aria-label="Destination list">
              {!browsing && (
                <div>
                  {hubs.map((item) => (
                    <button
                      className="gx-category"
                      aria-label={item.name}
                      key={item.id}
                      onClick={() => select(item)}
                    >
                      {item.name}
                      <small>{item.count} places</small>
                    </button>
                  ))}
                </div>
              )}
              {results.map((item) => (
                <button
                  className="galaxy-place"
                  key={item.id}
                  aria-label={item.name}
                  onClick={() => select(item)}
                >
                  <span>{item.name}</span>
                  <small>
                    {item.ids.length}{' '}
                    {item.ids.length === 1 ? 'package' : 'packages'}
                  </small>
                  <ChevronRight size={17} />
                </button>
              ))}
            </section>
          ) : (
            <Orbit
              items={items}
              suspended={suspended}
              fallback={fallback}
              select={select}
            />
          )}
          {results.length === 0 && (
            <button className="gx-empty" onClick={reset}>
              No matches · Reset search
            </button>
          )}
          <footer className="gx-foot">
            {browsing && !useList && pages > 1 ? (
              <div className="gx-pages">
                <button
                  aria-label="Previous destinations"
                  onClick={() => go((page + pages - 1) % pages)}
                >
                  <ChevronLeft />
                </button>
                <span>
                  {page + 1} / {pages}
                </span>
                <button
                  aria-label="Next destinations"
                  onClick={() => go((page + 1) % pages)}
                >
                  <ChevronRight />
                </button>
              </div>
            ) : !filtering && (!hub || hub === 'Nature') ? (
              <button className="gx-feature" onClick={() => select(featured)}>
                Explore Hunza Valley <ArrowUpRight size={18} />
              </button>
            ) : (
              <button className="gx-feature" onClick={reset}>
                All destinations <ArrowUpRight size={18} />
              </button>
            )}
            <small>
              {useList
                ? 'Sample packages'
                : 'Drag Earth to rotate · Sample packages'}
            </small>
          </footer>
        </div>
      </div>
    </section>
  )
}
