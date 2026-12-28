import { useLang } from '../planning/language'
import Language from '../planning/Language'
import { ArrowLeft, Play, ArrowUpRight, MapPin } from 'lucide-react'
import { SaveOffer } from '../orbit/PackageOrbit'
import { Credits } from '../journey/Shell'
import { Share } from './Guide'
import { highlights, shareJourney } from './guide'
import './picker.css'
const photos = {
  skardu: 'gallery/lower-kachura.jpg',
  swat: 'gallery/malam-jabba.jpg',
  muzaffarabad: 'gallery/red-fort.jpg',
  'hnz-1': 'hunza/attabad.webp',
  'hnz-2': 'stops/passu.webp',
  'hnz-3': 'stops/rakaposhi.webp',
  passu: 'stops/passu.webp',
  baltit_fort: 'stops/baltit.webp',
  naran_kaghan: 'stops/naran.webp',
  babusar_top: 'stops/babusar.webp',
  rakaposhi_basecamp: 'stops/rakaposhi.webp',
}
export default function TripPicker({
  offers,
  index,
  onLaunch,
  onClose,
  onSelect,
  onCompare,
  onDetails,
}) {
  const t = useLang()
  const offer = offers[index],
    place = offer.place
  const photo = photos[offer.id] || photos[place.id]
  const sights = highlights(offer)
  return (
    <main
      className="tp"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.target.closest('dialog')) onClose()
      }}
    >
      <div className="tp-art" key={offer.id}>
        <img
          alt=""
          src={
            import.meta.env.BASE_URL +
            (photo || 'regions/places/' + place.id + '.webp')
          }
        />
        <div>
          <small>
            <MapPin size={14} />{' '}
            {photo
              ? 'Northern Pakistan'
              : 'Regional relief · Approximate location'}
          </small>
          <h1>{place.name}</h1>
          <p>{place.description}</p>
        </div>
      </div>
      <header>
        <button onClick={onClose}>
          <ArrowLeft size={16} /> {t('Destinations')}
        </button>
        <Language />
        <Credits />
      </header>
      <section>
        <nav>
          <span>
            {offers.length} {offers.length === 1 ? 'trip' : 'trips'} in{' '}
            {place.name}
          </span>
          {offers.length > 1 && (
            <button onClick={onCompare}>
              {t('Compare packages')} <ArrowUpRight size={15} />
            </button>
          )}
        </nav>
        <div className="tp-list">
          {offers.map((x, i) => (
            <button
              key={x.id}
              onClick={() => onSelect(i)}
              aria-pressed={index === i}
            >
              <span>{x.packageName}</span>
              <small>
                {x.duration} · PKR {x.priceValue.toLocaleString('en-US')}
              </small>
            </button>
          ))}
        </div>
        <div className="tp-details" key={offer.id}>
          <nav>
            <small>{offer.agentName}</small>
            <SaveOffer offer={offer} />
          </nav>
          <h2>{offer.packageName}</h2>
          <p>
            {offer.duration} · {offer.groupSize} · {offer.difficulty || 'Draft'}
          </p>
          <strong>PKR {offer.priceValue.toLocaleString('en-US')}</strong>{' '}
          <small>
            {offer.stops
              ? 'per traveler · draft'
              : 'sample · confirm price basis'}
          </small>
          <div className="tp-actions">
            <button onClick={onLaunch}>
              <Play size={15} fill="currentColor" />{' '}
              {sights.length ? t('Experience journey') : t('Aerial tour')}
            </button>
            <button onClick={onDetails}>{t('Full details')}</button>
            <Share offer={offer} />
          </div>
          {sights.length > 0 && (
            <>
              <h3>{t('Along the way')}</h3>
              <p>Suggested experiences · Confirm fees with the operator</p>
              <div className="tp-strip">
                {sights.map((x) => (
                  <a key={x.id} href={shareJourney(offer, x.legIndex, x.id)}>
                    {x.photo && (
                      <img
                        src={import.meta.env.BASE_URL + x.photo}
                        alt={x.credit.split(' · ')[0]}
                      />
                    )}
                    <small>{x.status}</small>
                    {t(x.name)}
                  </a>
                ))}
              </div>
            </>
          )}
          <h3>{t('Listed highlights')}</h3>
          {offer.highlights?.map((h) => <p key={h}>• {h}</p>) ||
            offer.description}
          <h3>{t('Included in sample')}</h3>
          <p>{offer.includes?.join(' · ') || 'Check with the operator'}</p>
        </div>
      </section>
    </main>
  )
}
