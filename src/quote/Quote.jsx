import { useRef, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Copy,
  Download,
  MessageCircle,
  Minus,
  Plus,
  X,
} from 'lucide-react'
import { Header, Credits } from '../journey/Shell'
import {
  calculate,
  defaults,
  draft,
  extras,
  format,
  quoteHash,
  readSelection,
  spaces,
  terms,
  trip,
} from './pricing'
import twin from './twin.webp'
import './quote.css'

function Counter({ name, n, min, max, onChange, hint }) {
  return (
    <div className="qCounter">
      <div>
        <b>{name}</b>
        <small>{hint}</small>
      </div>
      <div>
        <button
          aria-label={'Decrease ' + name}
          disabled={n === min}
          onClick={() => onChange(n - 1)}
        >
          <Minus size={16} />
        </button>
        <output aria-label={name}>{n}</output>
        <button
          aria-label={'Increase ' + name}
          disabled={n === max}
          onClick={() => onChange(n + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  )
}

function Preferences({ q, update }) {
  const s = q.selection
  const select = (name, label, choices) => (
    <label>
      {label}
      <select value={s[name]} onChange={(e) => update(name, e.target.value)}>
        {choices.map(([value, title]) => (
          <option key={value} value={value}>
            {title}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <>
      <section>
        <h2>Who's traveling?</h2>
        <Counter
          name="Adults"
          hint="Age 12+"
          n={s.adults}
          min={1}
          max={6}
          onChange={(n) => update('adults', n)}
        />
        <Counter
          name="Children"
          hint="Ages 2–11 · under 2 by inquiry"
          n={s.children}
          min={0}
          max={4}
          onChange={(n) => update('children', n)}
        />
        <div className="qFields">
          {select('origin', 'Departure city', [
            ['Islamabad', 'Islamabad'],
            ['Lahore', 'Lahore'],
          ])}
          {select('mode', 'Tour type', [
            ['private', 'Private tour'],
            ['group', 'Group tour'],
          ])}
        </div>
        <p>
          Travel by {q.transport}. Every traveler gets a seat.{' '}
          {s.origin === 'Lahore' &&
            'Return coach tickets to Islamabad are included. Travel on 3 and 13 Sep. Any extra nights are outside the estimate.'}
        </p>
      </section>
      <section>
        <h2>Where you'll stay</h2>
        <div className="qFields">
          {select('tier', 'Accommodation', [
            ['standard', 'Standard'],
            ['premium', 'Premium'],
          ])}
          {select('room', 'Room sharing', [
            ['single', 'Single · 1 guest'],
            ['twin', 'Twin · 2 guests'],
            ['family', 'Family · 3 guests'],
          ])}
        </div>
        <p>
          {q.rooms} room{q.rooms === 1 ? '' : 's'} for 8 nights · up to{' '}
          {spaces[s.room]} per room. Every person gets a bed. Partly occupied
          rooms cost the full rate.{' '}
          {s.tier === 'premium' &&
            'Premium requests larger rooms with a view. Subject to confirmation.'}
        </p>
        <details>
          <summary>
            Hotels & twin layout example <ChevronDown size={16} />
          </summary>
          <p>{terms[1][1]}</p>
          <figure>
            <img
              src={twin}
              alt="Illustration of two separate beds in one room"
              loading="lazy"
              width="640"
              height="426"
            />
            <figcaption>
              Layout example only. No Hunza property is pictured.{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Hotel_bedroom_-_30337208361_-_2012-11-27.jpg">
                Cabo Girao / TChapman9
              </a>{' '}
              ·{' '}
              <a href="https://creativecommons.org/licenses/by/2.0/">
                CC BY 2.0
              </a>{' '}
              · resized WebP.
            </figcaption>
          </figure>
        </details>
      </section>
      <section>
        <h2>Optional extras</h2>
        {extras.map(([key, label, note]) => (
          <label className="qExtra" key={key}>
            <input
              type="checkbox"
              checked={s[key]}
              onChange={(e) => update(key, e.target.checked)}
            />
            <span>
              {label}
              <small>{note}</small>
            </span>
          </label>
        ))}
      </section>
    </>
  )
}

export default function Quote() {
  const [state, setState] = useState(() => readSelection(location.hash))
  const [panel, setPanel] = useState('')
  const [result, setResult] = useState('')
  const dialog = useRef(null)
  const q = calculate(state.selection)
  const link = location.origin + location.pathname + quoteHash(q.selection)
  const msg = draft(q, link)
  function change(selection) {
    history.replaceState(history.state, '', quoteHash(selection))
    setState({ selection, warning: '' })
    setResult('')
  }
  function update(key, value) {
    change({ ...state.selection, [key]: value })
  }
  async function download() {
    try {
      const [{ quotationPDF }, { days }] = await Promise.all([
        import('./pdf'),
        import('../itinerary/data'),
      ])
      const a = document.createElement('a')
      const url = URL.createObjectURL(quotationPDF(q, days))
      a.href = url
      a.download = 'Z-Tour-' + trip.reference + '.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      setResult('Sample quote prepared. Check your downloads.')
    } catch {
      setResult(
        'Could not prepare the PDF. Check your connection and try again.',
      )
    }
  }
  function open(title) {
    setPanel(title)
    setResult('')
    dialog.current.showModal()
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      setResult(
        text === link ? 'Quote link copied.' : 'Draft copied. Nothing sent.',
      )
    } catch {
      if (!dialog.current.open) open('Copy manually')
      setResult('Select the text below and copy it manually.')
    }
  }
  return (
    <>
      <Header view="quote" />
      <main className="quotation">
        <div className="qIntro">
          <p className="eyebrow">Sample quote · {trip.reference}</p>
          <h1>{trip.name}</h1>
          <p>
            <CalendarDays size={17} />
            {trip.dates} · 9 days / 8 nights
          </p>
          <a href="#itinerary">
            See the itinerary <ArrowRight size={16} />
          </a>
        </div>
        {state.warning && <p role="alert">{state.warning}</p>}
        <div className="qGrid">
          <div className="qSettings">
            <Preferences q={q} update={update} />
            <section>
              <h2>Trip terms</h2>
              <p>Sample terms · Last updated {trip.revised}</p>
              {terms.map(([label, body], i) =>
                i === 1 ? null : (
                  <details key={label}>
                    <summary>
                      {label}
                      <ChevronDown size={16} />
                    </summary>
                    <p>{body}</p>
                  </details>
                ),
              )}
            </section>
            <footer>
              <a href="#agency">{trip.agency}</a> · Fictional demo · <Credits />
            </footer>
          </div>
          <section className="qReceipt" aria-label="Cost breakdown">
            <div className="qTop">
              <p>
                {q.partyText} from {q.selection.origin}
              </p>
              <strong aria-live="polite" aria-atomic="true">
                PKR {format(q.total)}
              </strong>
              <p>Estimated total · ≈ PKR {format(q.average)} each</p>
              <p>
                {q.expired
                  ? 'Expired · request a revised quote'
                  : 'Valid through ' + trip.validity + ' PKT'}
              </p>
            </div>
            <div className="qContents">
              <div className="qLabel">
                <b>Cost breakdown · PKR</b>
                <button onClick={() => change(defaults)}>Reset</button>
              </div>
              <dl>
                {q.rows.map((row) => (
                  <div key={row.title}>
                    <dt>
                      {row.title}
                      <small>
                        {row.quantity} {row.basis} ×{' '}
                        {format(Math.abs(row.unit))}
                      </small>
                    </dt>
                    <dd>{format(row.amount)}</dd>
                  </div>
                ))}
              </dl>
              <p className="qPending">
                <b>Outside the estimate</b>
                {q.unknown}
              </p>
              <button
                className="qPrimary"
                onClick={() => open('Request availability')}
              >
                Request availability <ArrowRight size={18} />
              </button>
              <p className="qHint">
                Preview only · No real booking or messages
              </p>
              <div className="qActions">
                <button onClick={() => copy(link)}>
                  <Copy />
                  Copy link
                </button>
                <button onClick={() => open('WhatsApp preview')}>
                  <MessageCircle />
                  WhatsApp
                </button>
                <button onClick={download}>
                  <Download />
                  Quote PDF
                </button>
              </div>
              <p className="qResult" role="status">
                {result}
              </p>
            </div>
          </section>
        </div>
        <dialog
          className="qDialog"
          ref={dialog}
          aria-labelledby="draftTitle"
          onClose={() => setPanel('')}
        >
          <button
            aria-label="Close preview"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <h2 id="draftTitle">{panel}</h2>
          <p>
            Fictional demo. Nothing is sent. This link opens on devices that can
            reach this site.
          </p>
          <textarea
            aria-label="Inquiry draft"
            readOnly
            rows={10}
            value={panel === 'Copy manually' ? link : msg}
            onFocus={(e) => e.target.select()}
          />
          <p role="status">{result}</p>
          <button
            className="qPrimary"
            onClick={() => copy(panel === 'Copy manually' ? link : msg)}
          >
            <Copy size={17} />
            Copy {panel === 'Copy manually' ? 'link' : 'draft'}
          </button>
        </dialog>
      </main>
    </>
  )
}
