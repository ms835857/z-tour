import Plan from '../planning/Plan'
import { useLang } from '../planning/language'
import Language from '../planning/Language'
import Gallery from './Gallery'
import { createElement } from 'react'
import { useState } from 'react'
import {
  Camera,
  Footprints,
  Landmark,
  Utensils,
  ArrowLeft,
  X,
  Share2,
  Play,
  Compass,
  CalendarDays,
} from 'lucide-react'
import { shareJourney, mention } from './guide'
import './guide.css'
const icons = {
  Scenery: Camera,
  Activity: Footprints,
  Culture: Landmark,
  Food: Utensils,
}
export function SightIcon({ item }) {
  const Icon = icons[item.kind] || Camera
  return <Icon size={16} />
}
export function Share({ offer, leg = 0, sight }) {
  const t = useLang()
  const [result, set] = useState('')
  if (offer?.stops) return null
  const dayParams = new URLSearchParams(location.hash.split('?')[1])
  if (sight) dayParams.set('sight', sight)
  else dayParams.delete('sight')
  const href = offer ? shareJourney(offer, leg, sight) : '#journey?' + dayParams
  const link = new URL(href, location.href).href
  return (
    <>
      <button
        aria-label="Share journey"
        onClick={async () => {
          try {
            if (navigator.share)
              await navigator.share({
                url: link,
                title: offer?.packageName || 'Z-Tour',
              })
            else {
              await navigator.clipboard.writeText(link)
              set('Link copied')
            }
          } catch (e) {
            if (e.name !== 'AbortError') set(link)
          }
        }}
      >
        <Share2 size={15} /> {t('Share')}
      </button>
      {result && (
        <span role="status" className="sg-share">
          {result}
        </span>
      )}
    </>
  )
}
export default function Guide({
  route,
  discovery: d,
  sights,
  selected,
  choose,
  tab,
  change,
  kind,
  filter,
  auto,
  setAuto,
  p,
  resume,
  seek,
  plan,
  update,
  saved,
}) {
  const t = useLang()
  const list = sights.filter((s) => !kind || s.kind === kind)
  const photos = sights.filter(
    (s, i) => s.photo && sights.findIndex((x) => x.photo === s.photo) === i,
  )
  const nearest = sights.find((x) => !plan.stops[x.id]?.skip && x.p >= p - 0.02)
  const [gallery, setGallery] = useState(false)
  const share = (
    <Share offer={d?.offer} leg={d?.legIndex} sight={selected?.id} />
  )
  function close() {
    change('Watch')
    setGallery(false)
  }
  return (
    <>
      <nav className="sg-tabs" aria-label="Journey views">
        {[
          [Play, 'Watch'],
          [Compass, 'Explore'],
          [CalendarDays, 'Plan'],
        ].map(([Icon, label]) => (
          <button
            key={t(label)}
            aria-pressed={tab === label && !selected}
            onClick={() => {
              setGallery(false)
              if (label === 'Watch') resume()
              change(label)
            }}
          >
            {createElement(Icon, { size: 15 })}
            {t(label)}
            {label === 'Explore' && sights.length ? ' · ' + sights.length : ''}
          </button>
        ))}
      </nav>
      {tab === 'Watch' && !selected && sights.length > 0 && (
        <div className="sg-cue">
          {nearest && (
            <button onClick={() => choose(nearest)}>
              <SightIcon item={nearest} />
              {t(nearest.name)}
            </button>
          )}
          <label>
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => setAuto(e.target.checked)}
            />{' '}
            {t('Pause at sights')}
          </label>
        </div>
      )}
      {(selected || tab !== 'Watch') && (
        <section
          className="sg-panel"
          aria-label="Sightseeing guide"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation()
              close()
            }
          }}
        >
          <header>
            <button
              aria-label={selected ? t('All sights') : 'Close guide'}
              onClick={() => {
                setGallery(false)
                if (selected) change('Explore')
                else close()
              }}
            >
              <ArrowLeft size={16} />
              {selected ? t('All sights') : t('Map')}
            </button>
            {share}
            <button aria-label="Dismiss panel" onClick={close}>
              <X size={17} />
            </button>
          </header>
          <div
            className="sg-body"
            lang={t.code}
            dir={t.dir}
            key={selected?.id || tab}
          >
            {selected ? (
              <>
                {selected.photo && (
                  <Gallery selected={selected} route={route} />
                )}
                <small>
                  {t(selected.kind)} · {selected.status} · {selected.time}
                </small>
                <h2 aria-live="polite">{t(selected.name)}</h2>
                {sights
                  .filter((x) => x.id !== selected.id && x.p === selected.p)
                  .map((x) => (
                    <button key={x.id} onClick={() => choose(x)}>
                      <SightIcon item={x} /> Also here · {t(x.name)}
                    </button>
                  ))}
                {d && (
                  <p>
                    <b>{mention(d.offer, selected)}</b>
                  </p>
                )}
                <p>{selected.description}</p>
                <p>
                  <b>{t('Access & costs')}</b> {selected.access}
                </p>
                {selected.status === 'Detour' && (
                  <p>
                    The marker shows the approach on the trip road. The detour
                    itself is outside the modeled drive.
                  </p>
                )}
                <p>Confirm fees, access and availability with the operator.</p>
                <footer>
                  {selected.source && (
                    <a target="_blank" rel="noreferrer" href={selected.source}>
                      Source ↗
                    </a>
                  )}
                </footer>
                {photos.length > 0 && (
                  <button onClick={() => setGallery(!gallery)}>
                    <Camera size={15} /> Route photos ({photos.length})
                  </button>
                )}
                {gallery && (
                  <div className="sg-gallery">
                    {photos.map((s) => (
                      <button key={s.id} onClick={() => choose(s)}>
                        <img
                          src={import.meta.env.BASE_URL + s.photo}
                          alt={s.credit.split(' · ')[0]}
                        />
                        {t(s.name)}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : tab === 'Plan' ? (
              <>
                <Language />
                <Plan
                  {...{
                    route,
                    sights,
                    p,
                    seek,
                    plan,
                    update,
                    offer: d?.offer,
                    saved,
                  }}
                />
                <small>{d?.offer?.agentName || 'Sample itinerary'}</small>
                <h2>{d?.offer.packageName || route.info.name}</h2>
                {d && (
                  <>
                    <b>
                      PKR {d.offer.priceValue.toLocaleString('en-US')} · Sample
                    </b>
                    <p>
                      {d.offer.duration} · {d.offer.groupSize}
                    </p>
                    <p>
                      Listed inclusions ·{' '}
                      {d.offer.includes?.join(', ') || 'Ask the operator'}
                    </p>
                    {d.legs.length > 1 && (
                      <div className="sg-days">
                        {d.legs
                          .map((x, i) => ({ ...x, i }))
                          .sort((a, b) => a.number - b.number)
                          .map((x) => (
                            <button
                              key={x.i}
                              aria-pressed={x.i === d.legIndex}
                              onClick={() => d.change(x.i)}
                            >
                              {x.number ? 'Day ' + x.number + ' · ' : ''}
                              {t(x.name)}
                            </button>
                          ))}
                      </div>
                    )}
                  </>
                )}
                <h3>{d?.chapter.name || route.info.name}</h3>
                {!route.stationary && (
                  <p>{route.km.toFixed(1)} km modeled section</p>
                )}
                {route.stops.map((s, i) => (
                  <p key={i}>
                    <b>
                      {t(s.name)} {s.dwell}
                    </b>{' '}
                    {s.note}
                  </p>
                ))}
                {!d && (
                  <p>
                    {route.info.extra} {route.info.access}
                  </p>
                )}
                <button
                  className="sg-primary"
                  onClick={() => change('Explore')}
                >
                  {t('Explore sights')}
                </button>
              </>
            ) : (
              <>
                <small>{t('Along the way')}</small>
                <h2>{t('Things to see & do')}</h2>
                <p>
                  Markers show viewing or access points on the road. Visits are
                  suggestions. Confirm tickets and activities separately.
                </p>
                <div className="sg-filter">
                  {['', ...new Set(sights.map((x) => x.kind))].map((k) => (
                    <button
                      key={k}
                      aria-pressed={kind === k}
                      onClick={() => filter(k)}
                    >
                      {t(k || 'All')}
                    </button>
                  ))}
                </div>
                {list.map((s) => (
                  <button
                    className="sg-item"
                    key={s.id}
                    onClick={() => choose(s)}
                  >
                    {s.photo ? (
                      <img
                        src={import.meta.env.BASE_URL + s.photo}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <SightIcon item={s} />
                    )}
                    <span>
                      {t(s.name)}
                      <small>
                        {s.status} · {s.time}
                      </small>
                    </span>
                  </button>
                ))}
                {!list.length && (
                  <p>
                    No mapped activities for this section.{' '}
                    {d?.offer.highlights?.join(' · ') || route.info.body}
                  </p>
                )}
              </>
            )}
          </div>
          {selected && (
            <div className="sg-resume">
              <button
                className="sg-primary"
                onClick={() => {
                  close()
                  resume()
                }}
              >
                <Play size={15} fill="currentColor" />
                {p >= 1 ? t('Replay journey') : t('Continue journey')}
              </button>
            </div>
          )}
        </section>
      )}
    </>
  )
}
