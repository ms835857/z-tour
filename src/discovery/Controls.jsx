import { useLang } from '../planning/language'
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  GitCompareArrows,
  Layers,
  BedDouble,
} from 'lucide-react'
import { useState } from 'react'
export default function Controls({
  discovery: d,
  route,
  current,
  seek,
  cinema,
  hide,
  source,
}) {
  const t = useLang()
  const [expanded, expand] = useState(false)
  const { offer, chapter, legs, legIndex } = d
  const timeline = legs
    .map((item, i) => ({ ...item, i }))
    .sort((a, b) => a.number - b.number)
  const stop = route.stops[current]
  return (
    <>
      <button
        className="exp-cinema exp-glass"
        aria-label={cinema ? 'Show controls' : 'Cinematic mode'}
        aria-pressed={cinema}
        onClick={() => hide(!cinema)}
      >
        {cinema ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
      <header className="exp-head">
        <button
          className="exp-glass"
          onClick={d.reverse}
          aria-label={d.legacy ? 'Return to galaxy' : 'Return to destinations'}
        >
          <ArrowLeft size={17} /> {d.legacy ? 'Galaxy' : t('Discover')}
        </button>
        <div>
          <small>
            {offer.agentName} · {offer.duration}
          </small>
          <b>{offer.packageName}</b>
        </div>
        <button
          className="exp-glass"
          aria-label="Back to packages"
          onClick={d.back}
        >
          <Layers size={16} />
          <span>{t('Packages')}</span>
        </button>
        {d.compare && (
          <button
            className="exp-glass"
            aria-label="Compare packages"
            onClick={d.compare}
          >
            <GitCompareArrows size={18} />
          </button>
        )}
      </header>
      <section
        className="exp-readout exp-glass"
        aria-label="Journey highlights"
      >
        <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
          <span>
            <small>
              {route.anchor
                ? 'Aerial tour · No driving route'
                : chapter.number
                  ? 'Suggested day ' + chapter.number + ' · ' + chapter.name
                  : chapter.name}
            </small>
            <strong>{stop.name}</strong>
          </span>
          {expanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </button>
        {expanded && (
          <div className="exp-notes">
            <p>{stop.note}</p>
            {!route.stationary && (
              <div>
                {route.stops.map((item, i) => (
                  <button
                    key={i}
                    aria-pressed={i === current}
                    onClick={() => seek(item.p, false, i)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
            {offer.includes?.length > 0 && (
              <p>
                <BedDouble size={16} /> {offer.includes.join(' · ')}
              </p>
            )}
            <p>
              {source || 'Local relief'} · Approximate locations.{' '}
              {route.anchor
                ? 'No driving route supplied.'
                : 'Modeled road sections only. Day order is illustrative.'}
            </p>
          </div>
        )}
        <div className="exp-rate">
          PKR {offer.priceValue.toLocaleString('en-US')}{' '}
          <span>{offer.stops ? 'Per person · Draft' : 'Sample price'}</span>
        </div>
      </section>
      {legs.length > 1 && (
        <nav className="exp-rail exp-glass" aria-label="Trip highlights">
          {timeline.map((item) => (
            <button
              key={item.key}
              onClick={() => d.change(item.i)}
              aria-current={legIndex === item.i ? 'step' : undefined}
              aria-label={item.name}
              title={item.name}
            >
              {item.number
                ? 'Day ' + item.number
                : String(item.i + 1).padStart(2, '0')}
            </button>
          ))}
        </nav>
      )}
    </>
  )
}
