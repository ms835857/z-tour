import { useLang, aliases } from '../planning/language'
import Language from '../planning/Language'
import { useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Map,
  MapPin,
  Mountain,
  Play,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react'
import { Credits } from '../journey/Shell'
import { recommend } from '../catalog/catalog'
import { getProvince } from '../data/helpers'
import './explorer.css'

const features = [
  [
    'hunza',
    'hunza/attabad',
    'Attabad Lake',
    'Follow the Karakoram Highway past turquoise water, mountain villages and centuries-old forts.',
  ],
  [
    'skardu',
    'gallery/lower2',
    'Lower Kachura Lake',
    'Travel from Skardu to the Kachura lakes and see where the drive ends and the walk begins.',
  ],
  [
    'swat',
    'gallery/fizagat',
    'Fizagat Park',
    'Follow the Swat River from Mingora before climbing the switchbacks to Malam Jabba.',
  ],
  [
    'muzaffarabad',
    'gallery/red-fort',
    'Red Fort',
    'Pause at the Red Fort before following the mountain road toward Pir Chinasi.',
  ],
  [
    'passu',
    'stops/passu',
    'Passu Cones',
    'Look up from the Hunza River to the sharp spires of the Passu Cones.',
  ],
  [
    'rakaposhi_basecamp',
    'stops/rakaposhi',
    'Rakaposhi',
    'Trace the approach to the snow-covered face of Rakaposhi in the Nagar Valley.',
  ],
  [
    'babusar_top',
    'stops/babusar',
    'Babusar Pass',
    'Follow the high road out of the Kaghan Valley. Check seasonal access before departure.',
  ],
  [
    'naran_kaghan',
    'stops/naran',
    'Naran',
    'Discover the mountain town of Naran and the river valley that leads into the high passes.',
  ],
  [
    'baltit_fort',
    'stops/baltit',
    'Baltit Fort',
    'Explore the former royal residence above Karimabad and the village lanes below.',
  ],
].map(([id, file, caption, story]) => ({
  id,
  src:
    import.meta.env.BASE_URL +
    file +
    (file.startsWith('gallery/') ? '.jpg' : '.webp'),
  caption,
  story,
}))
const currency = (n) => 'PKR ' + n.toLocaleString('en-US')
const priceFor = (item) =>
  currency(item.priceValue) + (item.stops ? ' / person' : '')
const previewLink = (item, matching) =>
  '#explore?' +
  new URLSearchParams({
    offer: item.id,
    view: 'terrain',
    set: matching.map((x) => x.id).join(','),
  })
const defaults = {
  query: '',
  category: '',
  max: '',
  party: '',
  days: '',
  sort: 'featured',
}
const pageSize = 12

function searchTrips(items, filters) {
  const query = filters.query.trim().toLowerCase()
  return recommend(items, filters).filter(
    (x) =>
      (!filters.days || parseInt(x.duration, 10) <= Number(filters.days)) &&
      (!query ||
        [
          x.place.name,
          aliases[x.destinationId] || '',
          x.packageName,
          x.agentName,
          ...(x.highlights || []),
          ...features
            .filter((f) => f.id === x.destinationId)
            .map((f) => f.caption),
        ].some((t) => t.toLowerCase().includes(query))),
  )
}

function Featured({ items, onDestination, browse }) {
  const t = useLang()
  const [index, select] = useState(0)
  const swipe = useRef()
  const thumbs = useRef([])
  const places = features
    .map((feature) => ({
      ...feature,
      offers: items.filter((x) => x.destinationId === feature.id && !x.stops),
    }))
    .filter((f) => f.offers.length)
  const { offers, src, caption, story } = places[index]
  const place = offers[0].place
  function move(i) {
    const target = (i + places.length) % places.length
    select(target)
    thumbs.current[target]?.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
    })
  }
  return (
    <>
      <div className="zf-scene" aria-hidden="true">
        <img key={src} src={src} alt="" fetchPriority="high" />
      </div>
      <section
        className="zf-feature"
        aria-label="Featured destination"
        onTouchStart={(e) =>
          (swipe.current = e.touches.length === 1 ? e.touches[0] : null)
        }
        onTouchEnd={(e) => {
          const start = swipe.current
          swipe.current = null
          if (!start || e.touches.length) return
          const dx = e.changedTouches[0].clientX - start.clientX
          if (
            Math.abs(dx) > 65 &&
            Math.abs(dx) >
              Math.abs(e.changedTouches[0].clientY - start.clientY) * 1.5
          )
            move(index + (dx < 0 ? 1 : -1))
        }}
      >
        <div className="zf-story" key={place.id} aria-live="polite">
          <span className="zf-kicker">
            <MapPin size={15} />
            {getProvince(place)} · Pakistan
          </span>
          <h1>{place.name}</h1>
          <p>{story}</p>
          <div className="zf-rate">
            {offers.length} sample packages <span /> From{' '}
            {currency(Math.min(...offers.map((x) => x.priceValue)))}
          </div>
          <div className="zf-row">
            <button
              className="zf-btn zf-gold"
              onClick={() =>
                onDestination(
                  place.id,
                  offers.map((x) => x.id),
                )
              }
            >
              {t('View packages')} <ArrowRight size={17} />
            </button>
            <a
              className="zf-btn zf-clear"
              href={previewLink(offers[0], offers)}
            >
              <Play size={15} fill="currentColor" />
              {t('Preview in 3D')}
            </a>
          </div>
        </div>
        <aside className="zf-caption">
          <span>In the frame</span>
          {caption}
        </aside>
      </section>
      <section className="zf-strip" aria-label="Featured destinations">
        <div className="zf-tools">
          <h2>{t('Explore Pakistan')}</h2>
          <button className="zf-text" onClick={browse}>
            {t('All packages')} <ArrowUpRight size={16} />
          </button>
          <button
            className="zf-arrow"
            aria-label="Previous destination"
            onClick={() => move(index - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="zf-arrow"
            aria-label="Next destination"
            onClick={() => move(index + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="zf-thumbs">
          {places.map(({ id, src, offers }, i) => (
            <button
              ref={(el) => {
                thumbs.current[i] = el
              }}
              key={id}
              aria-pressed={index === i}
              onClick={() => move(i)}
            >
              <img loading="lazy" decoding="async" alt="" src={src} />
              <strong>{offers[0].place.name}</strong>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

function Planner({ value, update, clear }) {
  const t = useLang()
  return (
    <section aria-label="Plan a trip" className="zf-plan">
      <label>
        {t('Travelers')}
        <input
          type="number"
          inputMode="numeric"
          min="1"
          placeholder={t('Any group')}
          value={value.party}
          onChange={(e) => update({ party: e.target.value })}
        />
      </label>
      <label>
        {t('Maximum days')}
        <input
          type="number"
          inputMode="numeric"
          min="1"
          placeholder={t('Any length')}
          value={value.days}
          onChange={(e) => update({ days: e.target.value })}
        />
      </label>
      <label>
        {t('Max listed price · PKR')}
        <input
          type="number"
          inputMode="numeric"
          min="1"
          placeholder={t('Any price')}
          value={value.max}
          onChange={(e) => update({ max: e.target.value })}
        />
      </label>
      <label>
        {t('Trip style')}
        <select
          value={value.category}
          onChange={(e) => update({ category: e.target.value })}
        >
          <option value="">{t('All styles')}</option>
          <option value="Nature">{t('Nature')}</option>
          <option value="Heritage">{t('Heritage')}</option>
          <option value="City">{t('City')}</option>
        </select>
      </label>
      <label>
        {t('Sort by')}
        <select
          value={value.sort}
          onChange={(e) => update({ sort: e.target.value })}
        >
          <option value="featured">{t('Featured')}</option>
          <option value="duration">{t('Shortest first')}</option>
          <option value="price">{t('Lowest price')}</option>
        </select>
      </label>
      <button onClick={clear}>{t('Reset')}</button>
    </section>
  )
}

function Packages({ matches, onDestination, count, more }) {
  const t = useLang()
  const destinations = new Set(matches.map((x) => x.destinationId)).size
  return (
    <>
      <h2 role="status" className="zf-count">
        {matches.length} {matches.length === 1 ? 'package' : 'packages'} ·{' '}
        {destinations} {destinations === 1 ? 'destination' : 'destinations'}
      </h2>
      <p className="zf-basis">
        Sample rates only. Confirm whether the listed price covers one traveler
        or the whole group. Draft rates are per person.
      </p>
      {!matches.length && (
        <p>Try a shorter search, a longer trip or a higher price limit.</p>
      )}
      <div className="zf-results">
        {matches.slice(0, count).map((item) => {
          const { place, id } = item
          const photo = features.find(
            (f) =>
              f.id ===
              ({ 'hnz-2': 'passu', 'hnz-3': 'rakaposhi_basecamp' }[item.id] ||
                place.id),
          )
          const group = matches.filter((x) => x.destinationId === place.id)
          return (
            <article key={id}>
              <div className="zf-cover">
                <img
                  loading="lazy"
                  src={
                    photo?.src ||
                    import.meta.env.BASE_URL +
                      'regions/places/' +
                      place.id +
                      '.webp'
                  }
                  alt={photo?.caption || ''}
                />
                <span>
                  <MapPin size={14} />
                  {place.name}
                </span>
                {!photo && <small>Regional relief</small>}
              </div>
              <div className="zf-info">
                <span>{item.agentName}</span>
                <h3>{item.packageName}</h3>
                <div>
                  <CalendarDays size={15} />
                  {item.duration} <Users size={15} />
                  {item.groupSize}
                </div>
                <p>
                  {item.highlights?.slice(0, 2).join(' · ') || item.description}
                </p>
                <strong>{priceFor(item)}</strong>
                <footer>
                  <button
                    className="zf-btn"
                    onClick={() =>
                      onDestination(place.id, [
                        id,
                        ...group.filter((x) => x.id !== id).map((x) => x.id),
                      ])
                    }
                  >
                    {t('View package')} <ArrowRight size={16} />
                  </button>
                  <a href={previewLink(item, group)}>
                    <Play size={14} />
                    3D preview
                  </a>
                </footer>
              </div>
            </article>
          )
        })}
      </div>
      {matches.length > count && (
        <button className="zf-btn zf-more" onClick={more}>
          {t('Show more trips')}
        </button>
      )}
    </>
  )
}

export default function Explorer(props) {
  const t = useLang()
  const { items, onDestination, suspended, MapView } = props
  const [filters, set] = useState(defaults)
  const [count, limit] = useState(pageSize)
  const [browse, list] = useState(false)
  const [map, showMap] = useState(false)
  const scroll = useRef(null)
  const mapButton = useRef(null)
  const filteredOffers = useMemo(
    () => (browse ? searchTrips(items, filters) : items),
    [browse, items, filters],
  )
  function update(change) {
    set({ ...filters, ...change })
    limit(pageSize)
    list(true)
    scroll.current.scrollTop = 0
  }
  function close() {
    list(false)
    set(defaults)
    limit(pageSize)
    scroll.current.scrollTop = 0
  }
  return (
    <>
      <main
        ref={scroll}
        className={'zf ' + (browse ? 'zf-browse' : '')}
        inert={map || suspended}
        aria-hidden={map || suspended}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !e.target.closest('dialog')) close()
        }}
      >
        <div className="zf-page">
          <header className="zf-header">
            <a href="#home" aria-label="Z-Tour home" className="zf-brand">
              <Mountain size={33} />
              Z-Tour
            </a>
            <div className="zf-search">
              <Search size={18} />
              <input
                type="search"
                aria-label="Search destinations"
                placeholder={t('Search trips')}
                dir="auto"
                value={filters.query}
                onChange={(e) => update({ query: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') update({})
                }}
              />
              <Language />
            </div>
            {browse ? (
              <button className="zf-text" onClick={close}>
                <X size={17} />
                {t('Featured')}
              </button>
            ) : (
              <button className="zf-text" onClick={() => update({})}>
                <SlidersHorizontal size={17} />
                {t('Plan a trip')}
              </button>
            )}
            <button
              ref={mapButton}
              className="zf-btn zf-clear"
              onClick={() => showMap(true)}
            >
              <Map size={17} />
              {t('3D map')}
            </button>
          </header>
          {browse ? (
            <section className="zf-list">
              <h1>{t('Find your trip')}</h1>
              <Planner
                value={filters}
                update={update}
                clear={() => update(defaults)}
              />
              <Packages
                matches={filteredOffers}
                onDestination={onDestination}
                count={count}
                more={() => limit(count + pageSize)}
              />
            </section>
          ) : (
            <Featured
              items={items}
              onDestination={onDestination}
              browse={() => update({})}
            />
          )}
          <footer className="zf-foot">
            <a href="#packages">Catalog & saved trips</a>
            <a href="#galaxy">
              <Compass size={13} />
              Classic galaxy
            </a>
            <Credits />
          </footer>
        </div>
      </main>
      {map && (
        <MapView
          items={filteredOffers}
          onDestination={onDestination}
          onClose={() => {
            showMap(false)
            requestAnimationFrame(() => mapButton.current?.focus())
          }}
        />
      )}
    </>
  )
}
