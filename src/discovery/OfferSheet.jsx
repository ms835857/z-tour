import { useState } from 'react'
import { ArrowLeft, Play, Share2 } from 'lucide-react'
import { chapters } from './experience'
export default function OfferSheet({ offer, back, launch }) {
  const [min, max = min] = offer.groupSize.match(/\d+/g).map(Number)
  const [size, resize] = useState(min)
  const [copied, copy] = useState(false)
  const url = location.href
  const valid = Number.isInteger(+size) && size >= min && size <= max
  return (
    <main className="exp-sheet">
      <div className="exp-sheet-inner">
        <button className="exp-button" onClick={back}>
          <ArrowLeft size={16} /> Packages
        </button>
        <div className="exp-copy">
          <small>
            {offer.agentName} · {offer.place.name}
          </small>
          <h1>{offer.packageName}</h1>
          <p>
            {offer.duration} · {offer.groupSize} ·{' '}
            {offer.difficulty || 'Device draft'}
          </p>
          <h2>PKR {offer.priceValue.toLocaleString('en-US')}</h2>
          <p>
            {offer.stops
              ? 'Draft rate per person'
              : 'Sample price. Confirm the price basis and final costs with the agency.'}
          </p>
          <h3>Included</h3>
          <p>{offer.includes?.join(' · ') || offer.description}</p>
          <h3>Geographic previews</h3>
          <p>
            {chapters(offer)
              .map((x) => x.name)
              .join(' · ')}
          </p>
          <ul>
            {offer.highlights?.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <details>
            <summary>Estimate for your party</summary>
            <label>
              Travelers{' '}
              <input
                type="number"
                value={size}
                min={min}
                max={max}
                onChange={(e) => resize(e.target.value)}
              />
            </label>
            <p>
              {valid
                ? 'PKR ' +
                  (size * offer.priceValue).toLocaleString('en-US') +
                  (offer.stops
                    ? ' estimated total'
                    : ' if charged per traveler. This assumption is unconfirmed.')
                : 'Choose a group of ' + min + '–' + max + '.'}
            </p>
          </details>
          <details>
            <summary>Availability inquiry</summary>
            <p>
              Hello {offer.agentName}, can you confirm the dates, overnights,
              group cost and change policy for {offer.packageName}
              {valid ? ' for ' + size + ' travelers' : ''}?
            </p>
            <small>Draft only · Nothing sent</small>
          </details>
          <div className="exp-actions">
            <button className="exp-button exp-gold" onClick={launch}>
              <Play size={15} /> {chapters(offer)[0].place ? 'Aerial tour' : 'Experience journey'}
            </button>
            {!offer.stops && (
              <button
                className="exp-button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url)
                    copy('Link copied')
                  } catch {
                    copy(url)
                  }
                }}
              >
                <Share2 size={15} /> Copy link
              </button>
            )}
          </div>
          {copied && <p role="status">{copied}</p>}
        </div>
      </div>
    </main>
  )
}
