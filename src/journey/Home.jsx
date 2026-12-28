import { createElement, lazy, Suspense, useEffect, useState } from 'react'
import {
  CalendarDays,
  MapPin,
  Play,
  Users,
  ArrowRight,
  MountainSnow,
  Route,
  ClipboardList,
  FileText,
  X,
  MessageCircle,
} from 'lucide-react'
import { calculate, defaults, format, trip } from '../quote/pricing'
import { Header, Credits } from './Shell'
import './tour.css'
import './front.css'

const Catalog = lazy(() => import('../catalog/Catalog'))
const Studio = lazy(() => import('../studio/Studio'))
const Globe = lazy(() => import('../globe/Globe'))
const Discovery = lazy(() => import('../App'))
const Journey = lazy(() => import('./Journey'))
const Itinerary = lazy(() => import('../itinerary/Itinerary'))
const Quote = lazy(() => import('../quote/Quote'))

function Estimate() {
  const { total, expired } = calculate(defaults)
  return (
    <div className="front-estimate">
      <a href="#quote">
        <strong>PKR {format(total)}</strong> for two adults{' '}
        <ArrowRight size={16} />
      </a>
      <p>
        Sample total · Twin room ·{' '}
        {expired ? 'Expired' : 'Valid through ' + trip.validity}
      </p>
      <p>Lunches, dinners, fort tickets and boating extra.</p>
    </div>
  )
}

function TourFacts() {
  return (
    <div className="facts">
      <span>
        <CalendarDays />
        {trip.nights + 1} days · {trip.nights} nights
      </span>
      <span>
        <MapPin />
        From {defaults.origin}
      </span>
      <span>
        <Users />
        Private tour
      </span>
    </div>
  )
}

function DemoActions() {
  return (
    <div className="actions">
      <a className="launch" href="#journey">
        <Play fill="currentColor" size={17} />
        Experience Your Journey
      </a>
      <a href="#itinerary">
        View itinerary <ArrowRight size={18} />
      </a>
    </div>
  )
}

function Inquiry({ partner = false }) {
  const [open, setOpen] = useState(false)
  const topics = partner
    ? [
        [
          'Branded tour page',
          'Could you show us how to turn one of our current itineraries into a branded, shareable tour page?',
        ],
        [
          'Route animation',
          'Could we preview a route our drivers use and see how to update it if a pass closes?',
        ],
        [
          'Customer quotes',
          'Could you demonstrate how to produce a dated quote for a family with different room requirements?',
        ],
      ]
    : [
        [
          'Availability',
          'Can you confirm the departure, exact hotels and full cost for two adults sharing a twin room?',
        ],
        [
          'Room access',
          'Is there step-free access from the vehicle to the bedroom and bathroom at each proposed hotel?',
        ],
        [
          'Seasonal changes',
          'What happens to the overnight stops, price and refund if Babusar Pass is closed?',
        ],
      ]
  const [topic, setTopic] = useState(0)
  return (
    <>
      <button className="front-inquiry" onClick={() => setOpen(true)}>
        <MessageCircle size={18} />
        {partner ? 'Preview partnership inquiry' : 'Ask the agency'}
      </button>
      {open && (
        <dialog
          className="sources front-message"
          aria-labelledby="front-dialog-title"
          ref={(el) => {
            if (el && !el.open) el.showModal()
          }}
          onCancel={() => setOpen(false)}
        >
          <button aria-label="Close preview" onClick={() => setOpen(false)}>
            <X />
          </button>
          <h2 id="front-dialog-title">
            {partner ? 'Partner with Z-Tour' : 'Ask the agency'}
          </h2>
          <p>Demo preview only. Nothing is sent or saved.</p>
          <label>
            Choose a topic
            <select
              value={topic}
              onChange={(event) => setTopic(Number(event.target.value))}
            >
              {topics.map(([name], index) => (
                <option value={index} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <p className="front-draft" aria-live="polite">
            {partner
              ? 'Hello Z-Tour, we run private tours in Pakistan.'
              : 'Hello ' +
                trip.agency +
                ', I’m interested in your ' +
                trip.name +
                ' trip on ' +
                trip.dates +
                '.'}{' '}
            {topics[topic][1]}
          </p>
          {!partner && <a href="#quote">Personalize a sample quote →</a>}
        </dialog>
      )}
    </>
  )
}

function Overview() {
  const steps = [
    [
      '#journey',
      Route,
      'Follow the road',
      'Fly over Attabad Lake, pause at Shishkat and trace the bends before Gulmit.',
    ],
    [
      '#itinerary',
      ClipboardList,
      'Check the pace',
      'Compare each day’s driving time, overnight town and seasonal alternatives.',
    ],
    [
      '#quote',
      FileText,
      'Price your trip',
      'Choose rooms and transport, see what still needs a price and share a dated quote.',
    ],
  ]
  return (
    <main>
      <div className="cover front-hero">
        <Header view="home" />
        <section className="heroCopy">
          <p className="eyebrow">
            <span /> Gilgit-Baltistan, Pakistan
          </p>
          <h1>
            Hunza <em>Valley</em>
          </h1>
          <TourFacts />
          <Estimate />
          <DemoActions />
        </section>
        <div className="film">
          <a href="#journey" className="feature">
            <MountainSnow size={32} strokeWidth={1.35} />
            <div>
              <small>Day 05 &nbsp; / &nbsp; 3D route preview</small>
              <strong>
                Attabad Lake <ArrowRight size={18} /> Gulmit
              </strong>
            </div>
            <span>9.1 km</span>
          </a>
          <div className="agency">
            <a href="#agency">
              {trip.agency} <ArrowRight size={15} />
            </a>
            <span>
              Demo tour · {trip.dates} · <Credits />
            </span>
          </div>
        </div>
      </div>
      <nav className="discoveryBar" aria-label="Discover Pakistan">
        <a href="#globe">Fly to Hunza on Earth ↗</a>
        <a href="#packages">Compare packages ↗</a>
        <a href="#studio">Agency Studio ↗</a>
      </nav>
      <section className="front-steps">
        <div>
          <p className="eyebrow">How Z-Tour works</p>
          <h2>
            See the journey
            <br /> before you <em>book.</em>
          </h2>
          <p>
            Open a tour link from your agency and explore it with the people
            you’re traveling with. No app or sign-in required.
          </p>
        </div>
        <div>
          {steps.map(([target, Icon, title, description]) => (
            <a key={target} href={target}>
              {createElement(Icon, { size: 24, strokeWidth: 1.5 })}
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <ArrowRight size={20} />
            </a>
          ))}
        </div>
      </section>
      <section className="front-partner">
        <img
          loading="lazy"
          src={import.meta.env.BASE_URL + 'stops/passu.webp'}
          alt="The Passu Cones above the river in Upper Hunza"
        />
        <div>
          <p className="eyebrow">For travel agencies</p>
          <h2>A tour link your customers can take home.</h2>
          <p>
            Show your itinerary, room options and costs in one place. A family
            can forward the same quote and come back with specific questions
            about their trip.
          </p>
          <Inquiry partner />
          <a href="#studio">Open Agency Studio ↗</a>
          <a href="#agency">
            Visit the sample storefront <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <footer className="front-foot">
        <span>Z-Tour · Pakistan</span>
        <Credits />
      </footer>
    </main>
  )
}

function Storefront() {
  return (
    <>
      <Header view="agency" />
      <main className="front-store">
        <section className="front-operator">
          <div>
            <p className="eyebrow">
              <MountainSnow size={25} />
              Fictional travel agency
            </p>
            <h1>{trip.agency}</h1>
          </div>
          <div>
            <p>
              We plan and operate private journeys through northern Pakistan.
              Our Hunza itinerary gives families a flexible day in Karimabad
              between the mountain drives.
            </p>
            <Inquiry />
            <a href="#studio">Open Agency Studio ↗</a>
          </div>
        </section>
        <article className="front-package">
          <figure>
            <img
              src={import.meta.env.BASE_URL + 'stops/passu.webp'}
              alt="Jagged peaks of Passu above the Hunza River"
            />
            <figcaption>
              <MapPin size={16} /> Passu, Upper Hunza
            </figcaption>
          </figure>
          <div>
            <p className="eyebrow">Featured departure · {trip.dates}</p>
            <h2>{trip.name}</h2>
            <TourFacts />
            <p>
              Follow the Kaghan Valley to the seasonal Babusar crossing, explore
              the forts of Hunza and trace the shoreline of Attabad Lake.
            </p>
            <Estimate />
            <a href="#quote" className="launch">
              Customize your quote <ArrowRight size={16} />
            </a>
            <div className="front-pair">
              <a href="#journey">
                <Play size={14} />
                Play 3D route
              </a>
              <a href="#itinerary">
                View itinerary <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </article>
        <section className="front-terms">
          <h2>Before you travel</h2>
          <div>
            <h3>What’s included?</h3>
            <p>
              Eight nights in proposed hotels, breakfast each morning after
              check-in, a private car with driver, fuel and tolls for the
              two-adult example.
            </p>
            <h3>What needs confirmation?</h3>
            <p>
              Ask about room access, final hotels, activity fees and the
              seasonal crossing. Any substitution or price change requires your
              agreement.
            </p>
            <a href="#quote">
              Read sample cancellation and refund terms <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <footer className="front-foot">
          <span>Sample operator · No live availability or bookings</span>
          <Credits />
        </footer>
      </main>
    </>
  )
}

function destination(hash) {
  const [page, search] = hash.slice(1).split('?')
  const params = new URLSearchParams(search)
  const day = /^[1-9]$/.test(params.get('day'))
    ? Number(params.get('day'))
    : undefined
  const stop = /^\d{1,2}$/.test(params.get('stop'))
    ? Number(params.get('stop'))
    : undefined
  switch (page) {
    case 'studio':
      return <Studio key={hash} />
    case 'packages':
    case 'package':
      return (
        <Catalog key={hash} id={page === 'package' ? params.get('id') : null} />
      )
    case 'globe':
      return <Globe onArrive={() => location.replace('#journey')} />
    case 'journey':
      return (
        <Journey key={hash} day={day} stop={stop} sight={params.get('sight')} />
      )
    case 'itinerary':
      return <Itinerary key={hash} day={day} stop={stop} />
    case 'quote':
      return <Quote key={hash} />
    case 'agency':
      return <Storefront />
    default:
      return <Overview />
  }
}

export default function Home() {
  const [hash, set] = useState(location.hash)
  useEffect(() => {
    function change() {
      set(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return (
    <Suspense
      fallback={
        <p role="status" className="wait">
          Opening Z-Tour…
        </p>
      }
    >
      {['#explore', '#galaxy'].includes(hash.split('?')[0]) ? (
        <Discovery key={hash.split('?')[0]} hash={hash} />
      ) : (
        <div className="zt">{destination(hash)}</div>
      )}
    </Suspense>
  )
}
