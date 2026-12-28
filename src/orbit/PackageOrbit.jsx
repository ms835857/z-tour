import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Heart,
  MapPin,
  Play,
  Users,
} from 'lucide-react'
import { Credits } from '../journey/Shell'
import { chapters } from '../discovery/experience'
import './orbit.css'

const images = {
  hunza: 'hunza/attabad.webp',
  passu: 'stops/passu.webp',
  baltit_fort: 'stops/baltit.webp',
  karimabad: 'stops/karimabad.webp',
  naran_kaghan: 'stops/naran.webp',
  babusar_top: 'stops/babusar.webp',
  rakaposhi_basecamp: 'stops/rakaposhi.webp',
}
const savings = 'ztour.favorites'
const number = (n) => String(n).padStart(2, '0')
const price = (item) => 'PKR ' + item.priceValue.toLocaleString('en-US')

function favorites() {
  const saved = JSON.parse(localStorage.getItem(savings) || '[]')
  if (!Array.isArray(saved)) throw Error('Invalid favorites')
  return new Set(saved)
}

export function SaveOffer({ offer }) {
  const [saved, setSaved] = useState(() => {
    try {
      return favorites().has(offer.id)
    } catch {
      return false
    }
  })
  const [error, setError] = useState(false)
  function toggle() {
    try {
      const next = favorites()
      if (saved) next.delete(offer.id)
      else next.add(offer.id)
      localStorage.setItem(savings, JSON.stringify([...next]))
      setSaved(!saved)
      setError(false)
    } catch {
      setError(true)
    }
  }
  return (
    <>
      <button
        className="po-icon"
        aria-pressed={saved}
        title={saved ? 'Remove from saved' : 'Save package'}
        aria-label={'Favorite ' + offer.packageName}
        onClick={toggle}
      >
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
      </button>
      {error && <span role="alert">Unable to save to this browser.</span>}
    </>
  )
}

function Planet({ place, count }) {
  const image = images[place.id]
  const file =
    import.meta.env.BASE_URL + (image || 'regions/places/' + place.id + '.webp')
  return (
    <div
      className={'po-planet' + (!image ? ' po-terra' : '')}
      style={{ backgroundImage: 'url("' + file + '")' }}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="49" />
        {[14, 29, 41].map((r) => (
          <ellipse key={r} cx="50" cy="50" rx={r} ry="50" />
        ))}
        {[14, 26, 38, 50, 62, 74, 86].map((y) => (
          <path key={y} d={'M0 ' + y + ' Q50 ' + (y + 12) + ' 100 ' + y} />
        ))}
      </svg>
      <MapPin size={20} />
      <h1>{place.name}</h1>
      <span>
        {count} {count === 1 ? 'package' : 'packages'}
      </span>
    </div>
  )
}

function Satellites({ offers, index, onSelect }) {
  // Three or four offers are typical. Keep large draft collections reachable via the carousel.
  const count = offers.length
  const visible =
    count > 4
      ? [index, (index + 1) % count, (index + count - 1) % count]
      : offers.map((_, i) => i)
  return (
    <div className="po-system" role="group" aria-label="Package satellites">
      <div className="po-track" aria-hidden="true" />
      <Planet place={offers[index].place} count={count} />
      {visible.map((i, position) => {
        const offer = offers[i]
        const angle =
          (360 * (position - (count > 4 ? 0 : index))) / visible.length
        return (
          <div
            className="po-axis"
            key={offer.id}
            style={{ '--angle': angle + 'deg' }}
          >
            <button
              className="po-node"
              aria-pressed={i === index}
              aria-label={'Select ' + offer.packageName + ', ' + price(offer)}
              title={offer.packageName}
              onClick={() => onSelect(i)}
            >
              <span>{number(i + 1)}</span>
              <strong>{price(offer)}</strong>
              <small>{offer.duration.split(' /')[0]}</small>
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default function PackageOrbit({
  offers,
  index,
  onSelect,
  onLaunch,
  onClose,
  onCompare,
  onDetails,
}) {
  const root = useRef(null)
  const swipe = useRef(null)
  const offer = offers[index]
  const many = offers.length > 1
  function move(delta) {
    if (many) onSelect((index + delta + offers.length) % offers.length)
  }

  useEffect(() => {
    root.current?.focus({ preventScroll: true })
  }, [])

  function keyDown(e) {
    if (
      e.defaultPrevented ||
      e.target.closest('dialog') ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowLeft') move(-1)
    else if (e.key === 'ArrowRight') move(1)
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  function swipeEnd(e) {
    const start = swipe.current
    swipe.current = null
    if (!start || e.touches.length) return
    const end = e.changedTouches[0]
    const dx = end.clientX - start.clientX
    const dy = end.clientY - start.clientY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6)
      move(dx < 0 ? 1 : -1)
  }

  return (
    <section
      className="package-orbit"
      ref={root}
      tabIndex={-1}
      onKeyDown={keyDown}
      aria-label="Destination packages"
    >
      <header className="po-top">
        <button onClick={onClose} aria-label="Back to galaxy">
          <ArrowLeft size={18} /> Galaxy
        </button>
        <span>Explore Pakistan</span>
        {many ? (
          <button onClick={onCompare} aria-label="Compare packages">
            <GitCompareArrows size={18} /> Compare
          </button>
        ) : (
          <span />
        )}
      </header>
      {offer ? (
        <div
          className="po-body"
          onTouchStart={(e) => {
            swipe.current = e.touches.length === 1 ? e.touches[0] : null
          }}
          onTouchEnd={swipeEnd}
          onTouchCancel={() => {
            swipe.current = null
          }}
        >
          <div className="po-sky">
            <Satellites offers={offers} index={index} onSelect={onSelect} />
            <div className="po-location">
              {offer.place.lat.toFixed(2)}° N &nbsp; / &nbsp;{' '}
              {offer.place.lon.toFixed(2)}° E
            </div>
          </div>
          <section
            className="po-console"
            aria-label="Package carousel"
            aria-roledescription="carousel"
          >
            <div className="po-controls">
              <span>
                Package {number(index + 1)} <i>/ {number(offers.length)}</i>
              </span>
              <SaveOffer key={offer.id} offer={offer} />
              {many && (
                <>
                  <button
                    className="po-icon"
                    aria-label="Previous package"
                    onClick={() => move(-1)}
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <button
                    className="po-icon"
                    aria-label="Next package"
                    onClick={() => move(1)}
                  >
                    <ChevronRight size={19} />
                  </button>
                </>
              )}
            </div>
            <div
              className="po-copy"
              key={offer.id}
              aria-live="polite"
              aria-atomic="true"
            >
              <p>{offer.agentName}</p>
              <h2>{offer.packageName}</h2>
              <div className="po-facts">
                <span>
                  <CalendarDays size={16} />
                  {offer.duration}
                </span>
                <span>
                  <Users size={16} />
                  {offer.groupSize}
                </span>
              </div>
              <div className="po-price">
                {price(offer)}{' '}
                <small>
                  {offer.stops ? 'per person · draft' : 'sample price'}
                </small>
              </div>
              {offer.highlights?.length ? (
                <ul>
                  {offer.highlights.slice(0, 4).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="po-description">
                  {offer.description || offer.place.description}
                </p>
              )}
            </div>
            <div className="po-actions">
              <button className="po-launch" onClick={onLaunch}>
                <Play size={15} fill="currentColor" />
                {chapters(offer)[0].place ? 'Aerial tour' : 'Experience journey'}
              </button>
              <button onClick={onDetails}>
                Full details <ArrowUpRight size={16} />
              </button>
            </div>
          </section>
        </div>
      ) : (
        <p>
          No packages match this selection. Return to the galaxy to change
          filters.
        </p>
      )}
      <footer className="po-footer">
        <span>Sample trips · No live availability</span>
        <div>
          {!images[offer?.place.id] && (
            <a href="https://registry.opendata.aws/terrain-tiles/">
              Mapzen Terrain Tiles · USGS
            </a>
          )}
          <Credits />
        </div>
      </footer>
    </section>
  )
}
