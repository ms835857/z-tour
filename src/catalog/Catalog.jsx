import { useState, lazy, Suspense } from 'react'
import { Heart, ArrowUpRight, Globe2, Search } from 'lucide-react'
import { Header } from '../journey/Shell'
import { readDrafts, draftHash, fromLink } from '../studio/drafts'
import { library, tripPoints, recommend, shortlist } from './catalog'
import './catalog.css'
const Globe = lazy(() => import('../globe/Globe'))
const money = (n) => 'PKR ' + n.toLocaleString('en-US')
function load(key, fallback) {
  try {
    return (
      JSON.parse(localStorage.getItem('ztour.' + key) ?? 'null') ?? fallback
    )
  } catch {
    return fallback
  }
}
function persist(key, value) {
  try {
    localStorage.setItem('ztour.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
function Schedule({ offer, shared, fly, step, select, size, party }) {
  const points = tripPoints(offer)
  const [message, setMessage] = useState('')
  const here = points[step]
  const [min, cap = min] = offer.groupSize.match(/\d+/g).map(Number)
  const local = !!offer.stops
  const route = points.map((p) => p.name).join(' → ')
  const details =
    offer.packageName +
    ' · ' +
    offer.agentName +
    ' · ' +
    offer.duration +
    ' · ' +
    money(offer.priceValue) +
    (local ? ' per person' : ' listed price') +
    ' · ' +
    route
  async function copy() {
    const text = local
      ? location.href.split('#')[0] + draftHash(offer)
      : location.href
    try {
      await navigator.clipboard.writeText(text)
      setMessage(
        local
          ? 'Preview link copied. Anyone with the link can read this snapshot.'
          : 'Package link copied.',
      )
    } catch {
      setMessage(text)
    }
  }
  return (
    <div className="cat-detail">
      <div>
        <p className="cat-label">
          {offer.agentName} ·{' '}
          {shared
            ? 'Shared sample · unverified'
            : local
              ? 'Device draft'
              : 'Sample offer'}
        </p>
        <h1>{offer.packageName}</h1>
        <p>
          {offer.duration} · {offer.groupSize}{' '}
          {offer.difficulty && ' · ' + offer.difficulty}
        </p>
        <h2>
          {money(offer.priceValue)} {local ? 'per person' : ''}
        </h2>
        {local ? (
          <label>
            Travelers{' '}
            <input
              type="number"
              min={min}
              max={cap}
              value={size}
              onChange={(e) => party(e.target.value)}
            />{' '}
            {+size >= min && +size <= cap && Number.isInteger(+size)
              ? money(offer.priceValue * size) + ' estimated total'
              : 'Choose ' + min + '–' + cap}
          </label>
        ) : (
          <p>Confirm whether this price covers one traveler or a group.</p>
        )}
        <p>{offer.description || offer.place.description}</p>
        {offer.highlights && (
          <>
            <h3>Highlights</h3>
            <ul>
              {offer.highlights.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </>
        )}
        {offer.includes && (
          <>
            <h3>Included in the sample</h3>
            <p>{offer.includes.join(' · ')}</p>
          </>
        )}
        {local && (
          <small>
            Links include the full package description and stops. Only share
            public details.
          </small>
        )}
        <div className="cat-actions">
          <button onClick={copy}>
            {local ? 'Copy preview link' : 'Copy link'}
          </button>
          {local && !shared && (
            <a href={'#studio?id=' + offer.id}>Edit draft</a>
          )}
        </div>
        <p role="status">{message}</p>
        <details>
          <summary>Preview availability inquiry</summary>
          <textarea
            readOnly
            value={
              'Hello, could you confirm dates, the price basis, accommodation, exclusions and cancellation policy for this trip? ' +
              details
            }
          />
        </details>
      </div>
      <section className="cat-map">
        <div className="cat-earth">
          <svg
            viewBox="0 0 400 320"
            role="img"
            aria-label={'Regional overview of ' + route}
          >
            <image
              href={import.meta.env.BASE_URL + 'globe/earth.webp'}
              x="-4800"
              y="-1020"
              width="7200"
              height="3600"
              preserveAspectRatio="none"
            />
            <rect width="400" height="320" fill="#052d3860" />
            <polyline
              points={points
                .map((p) => [(p.lon - 60) * 20, (39 - p.lat) * 20].join(','))
                .join(' ')}
              stroke="#ffd887"
              strokeWidth="2"
              fill="none"
              strokeDasharray="5 4"
            />
            {points.map((p, i) => (
              <circle
                key={i}
                cx={(p.lon - 60) * 20}
                cy={(39 - p.lat) * 20}
                r={step === i ? 7 : 4}
                fill="#ffb043"
                stroke="white"
                strokeWidth="2"
              />
            ))}
          </svg>
          <span>NASA Blue Marble · © OpenStreetMap contributors</span>
        </div>
        <div>
          <p className="cat-label">
            Approximate location · {here.lat.toFixed(2)}° N,{' '}
            {here.lon.toFixed(2)}° E
          </p>
          <h2>{here.name}</h2>
          <p>{here.description}</p>
          {!shared && (
            <a
              className="cat-main"
              href={'#explore?offer=' + encodeURIComponent(offer.id)}
            >
              View trip preview ↗
            </a>
          )}
          <button className="cat-main" onClick={() => fly(here)}>
            <Globe2 size={18} /> Fly to {here.name}
          </button>
          {points.length > 1 && (
            <>
              <p>Stop sequence · Schematic connections</p>
              <div className="cat-actions">
                {points.map((point, i) => (
                  <button
                    key={i}
                    aria-pressed={step === i}
                    onClick={() => select(i)}
                  >
                    {i + 1}. {point.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {[
            'hunza',
            'passu',
            'gulmit',
            'gojal',
            'altit_fort',
            'baltit_fort',
            'naran_kaghan',
            'babusar_top',
          ].includes(offer.destinationId) && (
            <a
              className="cat-related"
              href={
                '#journey' +
                (['naran_kaghan', 'babusar_top'].includes(offer.destinationId)
                  ? '?day=2'
                  : ['baltit_fort', 'altit_fort'].includes(offer.destinationId)
                    ? '?day=4'
                    : offer.destinationId === 'passu'
                      ? '?day=5'
                      : '')
              }
            >
              See a nearby 3D drive in the separate nine-day tour{' '}
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </section>
    </div>
  )
}
export default function Catalog({ id }) {
  const [items] = useState(() => library(readDrafts()))
  const [shared] = useState(() => fromLink(location.hash))
  const active = shared ? library([shared])[0] : items.find((x) => x.id === id)
  const [step, select] = useState(0)
  const [size, party] = useState(() =>
    Number(active?.groupSize.match(/\d+/)?.[0] || 1),
  )
  const [flight, fly] = useState(() =>
    location.hash.includes('&fly=1') ? active?.place : null,
  )
  const [count, show] = useState(12)
  const [warning, warn] = useState('')
  const ids = (key) => {
    const value = load(key, [])
    return Array.isArray(value)
      ? items.filter((x) => value.includes(x.id)).map((x) => x.id)
      : []
  }
  const [favorites, save] = useState(() => ids('favorites'))
  const [compare, pick] = useState(() => ids('compare').slice(0, 3))
  const [only, filter] = useState(false)
  const [filters, change] = useState(() => {
    const prev = load('preferences', {})
    return Object.fromEntries(
      ['search', 'party', 'category', 'max', 'sort'].map((k) => [
        k,
        typeof prev[k] === 'string' ? prev[k] : '',
      ]),
    )
  })
  function update(key, value) {
    const next = { ...filters, [key]: value }
    change(next)
    show(12)
    persist('preferences', next)
  }
  const result = recommend(items, {
    ...filters,
    saved: only ? favorites : null,
  })
  function toggle(key, next, set) {
    set(next)
    warn(
      persist(key, next)
        ? ''
        : 'Browser storage unavailable. Changes last only on this page.',
    )
  }
  function favorite(x) {
    const liked = favorites.includes(x.id)
    return (
      <button
        className="cat-heart"
        aria-label={'Favorite ' + x.packageName}
        aria-pressed={liked}
        onClick={() =>
          toggle(
            'favorites',
            liked ? favorites.filter((v) => v !== x.id) : [...favorites, x.id],
            save,
          )
        }
      >
        <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
      </button>
    )
  }
  const selected = items.filter((x) => compare.includes(x.id))
  const link = (x) => '#package?id=' + encodeURIComponent(x.id)
  if (flight)
    return (
      <Suspense fallback={<p role="status">Preparing flight…</p>}>
        <Globe points={[flight]} onArrive={() => fly(null)} />
      </Suspense>
    )
  return (
    <>
      <Header view="packages" />
      <main className="catalog">
        <nav>
          <a href="#packages">All packages</a>
          <a href="#studio">Agency Studio ↗</a>
          {active && !shared && favorite(active)}
        </nav>
        {warning && <p role="alert">{warning}</p>}
        {id || location.hash.includes('?sample=') ? (
          active ? (
            <Schedule
              offer={active}
              shared={!!shared}
              fly={fly}
              step={step}
              select={select}
              size={size}
              party={party}
            />
          ) : (
            <h2>
              Package unavailable. Check the shared link or open the original
              draft on its device.
            </h2>
          )
        ) : (
          <>
            <p className="cat-label">Discover Pakistan · Sample collection</p>
            <h1>Find your journey</h1>
            <p>
              Browse {items.length} packages across 101 destinations. Prices are
              illustrative and may use different group sizes.
            </p>
            <section className="cat-filters" aria-label="Preferences">
              <label>
                <span>
                  <Search size={15} />
                  Search
                </span>
                <input
                  type="search"
                  placeholder="Place, trip or agency"
                  value={filters.search || ''}
                  onChange={(e) => update('search', e.target.value)}
                />
              </label>
              <label>
                Interest
                <select
                  value={filters.category || ''}
                  onChange={(e) => update('category', e.target.value)}
                >
                  <option value="">All interests</option>
                  {[...new Set(items.map((x) => x.place.category))].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Max price (PKR)
                <input
                  type="number"
                  min="1"
                  placeholder="Any price"
                  value={filters.max || ''}
                  onChange={(e) => update('max', e.target.value)}
                />
              </label>
              <label>
                Travelers
                <input
                  type="number"
                  min="1"
                  max="99"
                  placeholder="Any size"
                  value={filters.party || ''}
                  onChange={(e) => update('party', e.target.value)}
                />
              </label>
              <label>
                Sort by
                <select
                  value={filters.sort || ''}
                  onChange={(e) => update('sort', e.target.value)}
                >
                  <option value="">Featured</option>
                  <option value="price">Lowest price</option>
                  <option value="duration">Shortest first</option>
                </select>
              </label>
            </section>
            <div className="cat-actions">
              <b aria-live="polite">{result.length} matches</b>
              <button aria-pressed={only} onClick={() => filter(!only)}>
                Saved ({favorites.length})
              </button>
              <button
                onClick={() => {
                  change({})
                  filter(false)
                  persist('preferences', {})
                  show(12)
                }}
              >
                Reset filters
              </button>
            </div>
            {selected.length > 0 && (
              <section className="cat-compare">
                <h2>Compare trips · {selected.length}/3</h2>
                {selected.length > 1 && (
                  <a
                    href={
                      '#explore?' +
                      new URLSearchParams({
                        offer: selected[0].id,
                        view: 'compare',
                        compare: selected.map((x) => x.id).join(','),
                      })
                    }
                  >
                    Compare on terrain ↗
                  </a>
                )}
                <div className="cat-grid">
                  {selected.map((x) => (
                    <article key={x.id}>
                      <a href={link(x)}>{x.packageName} ↗</a>
                      <b>
                        {money(x.priceValue)}
                        {x.stops ? ' per person' : ''}
                      </b>
                      <p>
                        {x.duration} · {x.groupSize}
                      </p>
                      <p>
                        {x.agentName} · {x.difficulty || 'Local draft'}
                      </p>
                      <p>{x.includes?.join(', ') || 'Inclusions pending'}</p>
                      <button
                        onClick={() =>
                          toggle('compare', shortlist(compare, x.id), pick)
                        }
                      >
                        Remove
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            )}
            <div className="cat-grid">
              {result.slice(0, count).map((x) => (
                <article key={x.id}>
                  <div className="cat-row">
                    <span className="cat-label">
                      {x.place.name} · {x.place.category}
                    </span>
                    {favorite(x)}
                  </div>
                  <h2>
                    <a href={link(x)}>{x.packageName}</a>
                  </h2>
                  <p>
                    {x.agentName} · {x.duration}
                  </p>
                  <b>
                    {money(x.priceValue)}
                    {x.stops ? ' per person' : ''}
                  </b>
                  <div className="cat-actions">
                    <a href={link(x)} className="cat-main">
                      View trip <ArrowUpRight size={16} />
                    </a>
                    <button
                      disabled={compare.length === 3 && !compare.includes(x.id)}
                      aria-pressed={compare.includes(x.id)}
                      onClick={() =>
                        toggle('compare', shortlist(compare, x.id), pick)
                      }
                    >
                      Compare
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {count < result.length && (
              <button className="cat-main" onClick={() => show(count + 12)}>
                Show more trips
              </button>
            )}
          </>
        )}
        <footer>
          Sample packages · No bookings or live availability. Saved preferences
          stay in this browser.{' '}
          <a href="https://www.openstreetmap.org/copyright">
            Location data © OpenStreetMap contributors
          </a>
        </footer>
      </main>
    </>
  )
}
