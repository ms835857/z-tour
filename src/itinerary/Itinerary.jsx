import { calculate, defaults, format, trip } from '../quote/pricing'
import { Header, Credits } from '../journey/Shell'
import { ArrowRight, Play, BedDouble, MapPin } from 'lucide-react'
import { days } from './data'
import './itinerary.css'

export default function Itinerary({ day = 1, stop = 0 }) {
  const d = days[day - 1]
  const selected = d.stops[stop] ? stop : 0
  const href = '#journey?day=' + day
  return (
    <>
      <Header view="itinerary" />
      <main className="schedule">
        <div className="scheduleIntro">
          <div>
            <p className="eyebrow">Private tour · Sample itinerary</p>
            <h1>Nine days in Hunza</h1>
            <p>{trip.dates} · Islamabad return</p>
          </div>
          <a className="scheduleCta" href="#quote">
            Quote for two · PKR {format(calculate(defaults).total)}{' '}
            <ArrowRight size={16} />
          </a>
        </div>
        <div className="dayGrid">
          <nav aria-label="Select travel day">
            {days.map((item, i) => (
              <a
                href={'#itinerary?day=' + (i + 1)}
                key={i}
                aria-current={day === i + 1 ? 'step' : undefined}
              >
                <b>0{i + 1}</b>
                <span>
                  {item.name}
                  <small>
                    {item.time} · {item.night || 'Return home'}
                  </small>
                </span>
              </a>
            ))}
          </nav>
          <article>
            <div className="dayImage">
              <img
                key={d.photo}
                src={import.meta.env.BASE_URL + 'stops/' + d.photo + '.webp'}
                alt={d.photo + ' in northern Pakistan'}
              />
              <div>
                <span>
                  Day 0{day} · {day + 3} September
                </span>
                <h2>{d.name}</h2>
              </div>
            </div>
            <div className="planBody">
              <div className="dayTimes">
                <div>
                  Departure<b>{d.depart}</b>
                </div>
                <div>
                  Drive estimate<b>{d.time}</b>
                </div>
                <div>
                  Road distance
                  <b>{d.km ? '≈ ' + d.km + ' km' : 'No transfer'}</b>
                </div>
              </div>
              <p>{d.body}</p>
              <div className="dayActions">
                <a href={href} className="scheduleCta">
                  <Play size={15} />
                  {day === 6 ? 'See Karimabad' : 'Experience day ' + day}
                </a>
                {day === 5 && <a href="#journey">Lake close-up →</a>}
              </div>
              <h3>Stops & activities</h3>
              <div className="stopRows">
                {d.stops.map((s, i) => (
                  <details key={day + '-' + i} open={selected === i}>
                    <summary>
                      <MapPin size={16} />
                      {s.name}
                      <small>{s.dwell}</small>
                    </summary>
                    <p>{s.note}</p>
                    <a href={href + '&stop=' + i}>Locate this stop →</a>
                  </details>
                ))}
              </div>
              {d.hotel && (
                <details
                  className="sleep"
                  open={selected === d.stops.length - 1}
                >
                  <summary>
                    <BedDouble /> {d.hotel} · {d.night}
                  </summary>
                  <p>
                    Proposed fictional stay. Twin room for two with an attached
                    bathroom. Confirm step-free access, heating and hot water
                    before accepting a substitution.
                  </p>
                  <a href="#quote">See room options →</a>
                </details>
              )}
              <h3>Included today</h3>
              <p>
                {day === 6
                  ? 'No scheduled vehicle.'
                  : 'Private vehicle, driver and fuel.'}{' '}
                {day > 1 ? 'Breakfast included.' : 'Breakfast excluded.'}{' '}
                {d.hotel ? 'Twin room overnight.' : 'No overnight stay.'}
              </p>
              <h3>Budget separately</h3>
              <p>Lunch and dinner are excluded. {d.extra}</p>
              <h3>Before you travel</h3>
              <p>{d.access}</p>
              {[1, 2, 7, 8, 9].includes(day) && (
                <p>
                  Seasonal route via Babusar. If the pass closes, pause the
                  departure and request a revised plan, cost or cancellation
                  terms. No automatic detour.
                </p>
              )}
              <div className="dayActions">
                <a
                  className="scheduleCta"
                  href={day === 9 ? '#quote' : '#itinerary?day=' + (day + 1)}
                >
                  {day === 9 ? 'Customize quote' : 'Next day'}{' '}
                  <ArrowRight size={16} />
                </a>
                <a href="#quote">Review costs & terms</a>
              </div>
            </div>
          </article>
        </div>
        <footer>
          Fictional demonstration · Northern Adventures Pakistan · <Credits />
        </footer>
      </main>
    </>
  )
}
