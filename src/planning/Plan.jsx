import { useState, useEffect } from 'react'
import { useLang } from './language'
import {
  budget,
  planFor,
  profile,
  updateStop,
  minutes,
  money,
  formatTime,
} from './model'
import road from '../journey/road.json'
import './plan.css'

const providers = [
  [/Attabad/i, 'Luxus Hunza · Gojal Restaurant', 'https://luxushunza.com/'],
  [
    /Gulmit/i,
    'Gulmit Continental · Restaurant',
    'https://gulmitcontinentalhotel.com/dining/',
  ],
  [
    /Karimabad|^Hunza/i,
    'Hunza Serena · Maraka',
    'https://www.serenahotels.com/hunza',
  ],
  [
    /Muzaffarabad/i,
    'Pearl-Continental · Marco Polo',
    'https://pchotels.com/hotel-and-resort/pearl-continental-hotel-muzaffarabad',
  ],
  [
    /Lower Kachura/i,
    'Shangrila Resort · Pagoda',
    'https://shangrilaresorts.com.pk/dining-services-in-skardu/',
  ],
  [
    /Malam Jabba/i,
    'Pearl-Continental · Dining',
    'https://www.pchotels.com/blogs/best-restaurants-in-malam-jabba',
  ],
  [/^Naran/i, 'Hotel One Naran', 'https://hotelone.com.pk/'],
]
function Profile({ route, p, seek }) {
  const [samples, set] = useState([])
  useEffect(() => {
    if (route.detail) return
    const controller = new AbortController()
    fetch(import.meta.env.BASE_URL + 'regions/' + route.region + '.bin', {
      signal: controller.signal,
    })
      .then((r) => r.arrayBuffer())
      .then((b) => set(profile(route, new Int16Array(b))))
      .catch(() => {
        if (!controller.signal.aborted) set(null)
      })
    return () => controller.abort()
  }, [route])
  const data = route.detail ? road.elevation : samples
  if (!data?.length) return <p>{data ? 'Loading…' : 'Elevation unavailable'}</p>
  const lo = Math.min(...data),
    hi = Math.max(...data)
  const y = (n) => 64 - (58 * (n - lo)) / (hi - lo || 1)
  const index = Math.round(p * (data.length - 1))
  return (
    <div dir="ltr">
      <svg viewBox="0 0 300 70" aria-label="Terrain profile" role="img">
        <polygon
          points={
            '0,70 ' +
            data
              .map((n, i) => (300 * i) / (data.length - 1) + ',' + y(n))
              .join(' ') +
            ' 300,70'
          }
          fill="#428984"
        />
        <path d={'M' + 300 * p + ' 0v70'} stroke="#ffd086" strokeWidth="2" />
        <circle cx={300 * p} cy={y(data[index])} r="4" fill="#fff" />
      </svg>
      <input
        type="range"
        aria-label="Elevation position"
        min="0"
        max="1"
        step=".001"
        value={p}
        onChange={(e) => seek(+e.target.value)}
      />
      <b>
        {(p * route.km).toFixed(1)} km · ~{data[index]} m
      </b>
      <small>
        Terrain range {lo}–{hi} m · Approximate ground height
      </small>
    </div>
  )
}
const seasons = [
  [
    'Spring',
    '#fad8de',
    '#609976',
    'Blossom season • Ask when orchards are flowering.',
  ],
  [
    'Summer',
    '#77b950',
    '#337451',
    'Green hills • Ask about outdoor activities.',
  ],
  ['Autumn', '#f3ad48', '#99572f', 'Autumn colour • Ask about foliage dates.'],
  [
    'Winter',
    '#f8fdff',
    '#91afc7',
    'Snow in the mountains • Confirm road access.',
  ],
]
function Weather({ place }) {
  const t = useLang()
  const [season, choose] = useState(0)
  const [, light, dark, note] = seasons[season]
  const [result, set] = useState(null)
  async function forecast() {
    set('Loading…')
    try {
      const r = await fetch(
        import.meta.env.BASE_URL +
          'forecast.json?place=' +
          encodeURIComponent(place),
        { signal: AbortSignal.timeout(15000) },
      )
      const data = await r.json()
      const rows = data.rows
        .filter((x) => Date.parse(x.time) > Date.now() - 3600000)
        .slice(0, 6)
      if (
        !r.ok ||
        !rows.length ||
        Date.parse(rows[0].time) > Date.now() + 3600000
      )
        throw Error()
      set(rows)
    } catch {
      set('Forecast unavailable. Try again online with the local server.')
    }
  }
  return (
    <>
      <select
        aria-label="Season"
        value={season}
        onChange={(e) => choose(+e.target.value)}
      >
        {seasons.map(([name], i) => (
          <option key={name} value={i}>
            {t(name)}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 300 84"
        aria-label="Illustrated mountain seasons"
        role="img"
      >
        <rect width="300" height="84" fill="#b9dfe3" />
        <circle cx="218" cy="25" r="15" fill="#ffeabc" />
        <path d="M0 70L85 7l27 20 32-23 96 71Z" fill="#537483" />
        <path
          d="M56 29L85 7l27 20 32-23 38 28-38-12-19 12-39-12Z"
          fill="white"
        />
        <path d="M0 34Q180 90 300 26V84H0" fill={dark} />
        <path d="M0 78Q80 28 300 77V84H0" fill={light} />
        {[20, 39, 65, 252, 279].map((x, i) => (
          <g key={x}>
            <path d={'M' + x + ' 72v-27'} stroke="#402e23" strokeWidth="3" />
            <circle cx={x} cy={38 + (i % 2) * 10} r="13" fill={light} />
          </g>
        ))}
      </svg>
      <small>Mountain illustration · {note}</small>
      <p>
        {place.replaceAll('_', ' ')} · Regional forecast · Check road access separately
      </p>
      <button disabled={result === 'Loading…'} onClick={forecast}>
        {t('Forecast')}
      </button>
      <div aria-live="polite">
        {Array.isArray(result)
          ? result.map((r) => (
              <div key={r.time}>
                {new Date(r.time).toLocaleString('en-GB', {
                  timeZone: 'Asia/Karachi',
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                PKT · {r.temp}°C · {r.rain ?? '—'} mm
              </div>
            ))
          : result}
      </div>
      <a href="https://api.met.no/" target="_blank" rel="noreferrer">
        MET Norway
      </a>{' '}
      · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
    </>
  )
}
export default function Plan({
  offer,
  plan,
  update,
  route,
  p,
  seek,
  sights,
  saved,
}) {
  const t = useLang()
  const total = budget(plan)
  const patch = (fields) => update({ ...plan, ...fields })
  const drive = minutes(route.km, plan.speed)
  const dwell = (s) =>
    plan.stops[s.id]?.skip ? 0 : Number(plan.stops[s.id]?.minutes ?? 15)
  const duration = (pos) =>
    sights.reduce(
      (n, s) => n + (s.p <= pos ? dwell(s) : 0),
      Math.round(drive * pos),
    )
  const field = (label, key, type = 'number') => (
    <label>
      {t(label)}
      <input
        type={type}
        min="0"
        value={plan[key]}
        onChange={(e) => patch({ [key]: e.target.value })}
      />
    </label>
  )
  return (
    <section className="zt-plan">
      <output aria-live="polite">
        {t('Estimate')} · {total == null ? 'Check amounts' : money(total)}
      </output>
      {!route.stationary && route.modeled && (
        <details open>
          <summary>{t('Elevation & time')}</summary>
          <Profile route={route} p={p} seek={seek} />
          <p>
            {formatTime(duration(p))} / {formatTime(duration(1))} ·{' '}
            {formatTime(drive)} driving + {duration(1) - drive} min at sights
          </p>
          <label>
            Assumed average · {plan.speed} km/h
            <input
              type="range"
              min="10"
              max="90"
              value={plan.speed}
              onChange={(e) => patch({ speed: +e.target.value })}
            />
          </label>
          <small>
            Section estimate only. Excludes traffic and detour travel.
          </small>
        </details>
      )}
      <details>
        <summary>{t('Stops & budget')}</summary>
        <small>
          Sample amounts in PKR. Choose how the operator charges. Extras apply
          to the whole group.
        </small>
        {field('Group size', 'party')}
        {field('Price', 'base')}
        <select
          aria-label="Price basis"
          value={plan.basis}
          onChange={(e) => patch({ basis: e.target.value })}
        >
          <option value="group">{t('Whole group')}</option>
          <option value="person">{t('Per person')}</option>
        </select>
        {field('Other costs', 'extras')}
        {sights.length > 0 && (
          <p>
            Choose stops for this section. Unchecked sights are skipped during
            playback. Add only fees outside the package.
          </p>
        )}
        {sights.map((s) => {
          const stop = plan.stops[s.id] || {}
          const edit = (change) => update(updateStop(plan, s.id, change))
          return (
            <fieldset key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={!stop.skip}
                  onChange={(e) => edit({ skip: !e.target.checked })}
                />
                {t(s.name)}
              </label>
              {!stop.skip && (
                <>
                  <label>
                    {t('Minutes')}
                    <input
                      type="number"
                      min="0"
                      max="1440"
                      value={stop.minutes ?? 15}
                      onChange={(e) =>
                        edit({
                          minutes:
                            e.target.value === ''
                              ? ''
                              : Math.max(
                                  0,
                                  Math.min(1440, Math.round(+e.target.value)),
                                ),
                        })
                      }
                    />
                  </label>
                  <label>
                    {t('Per person')}
                    <input
                      type="number"
                      min="0"
                      value={stop.fee ?? 0}
                      onChange={(e) => edit({ fee: e.target.value })}
                    />
                  </label>
                </>
              )}
            </fieldset>
          )
        })}
        <output>
          {total == null
            ? 'Enter whole amounts and 1–1000 people'
            : money(total) +
              ' · ' +
              money(Math.round(total / plan.party)) +
              ' / person'}
        </output>
        {field('Date', 'date')}
        {field('Notes', 'notes', 'text')}
        <small>
          {saved === false
            ? 'Changes not saved'
            : 'Stored in this browser only. Sharing sends the route only.'}
        </small>
        <button onClick={() => update(planFor(offer))}>{t('Reset')}</button>
      </details>
      <details>
        <summary>{t('Food & stays')}</summary>
        <p>
          Possible rest stops. Select a town to preview its position. Confirm
          meals, rooms, toilets and step-free access directly.
        </p>
        {route.stops.map((s, i) => {
          const provider = providers.find(([match]) => match.test(s.name))
          return (
            <div key={i}>
              <button onClick={() => seek(s.p)}>{t(s.name)} ↗</button>
              {provider && (
                <p>
                  <a href={provider[2]} target="_blank" rel="noreferrer">
                    {provider[1]} ↗
                  </a>
                </p>
              )}
            </div>
          )
        })}
      </details>
      <details>
        <summary>{t('Seasons & weather')}</summary>
        <Weather
          place={
            route.extra ||
            (route.anchor
              ? offer?.destinationId
              : {
                  kaghan: 'naran_kaghan',
                  babusar: 'babusar_top',
                  gojal: 'gojal',
                  lake: 'gulmit',
                }[route.region]) ||
            'hunza'
          }
        />
      </details>
      <details>
        <summary>{t('Local feedback')}</summary>
        <label>
          What was difficult to find or use?
          <textarea
            value={plan.feedback || ''}
            maxLength="1000"
            onChange={(e) => patch({ feedback: e.target.value })}
          />
        </label>
        <small>
          {saved === false
            ? 'Not saved'
            : 'For in-person tests. Stays in this browser. No contact details please.'}
        </small>
        <button onClick={() => patch({ feedback: '' })}>Clear feedback</button>
      </details>
    </section>
  )
}
