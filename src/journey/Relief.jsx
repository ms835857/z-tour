import { useMemo } from 'react'
import { days } from '../itinerary/data'
import { lines } from '../itinerary/lines'
import regions from './regions.json'

const root = import.meta.env.BASE_URL + 'regions/'
const coords = ([x, y]) => [1000 * x, 1000 * y].join(',')
export function Relief({ route, p, seek, chooseSight, kind }) {
  const line = useMemo(() => route.path.map(coords).join(' '), [route])
  const [x, y] = route.project(route.at(p))
  return (
    <div className="atlas">
      <svg viewBox="0 0 1000 1000" aria-label="North-up relief map">
        <image
          href={root + route.region + '.webp'}
          width="1000"
          height="1000"
        />
        {!route.stationary && (
          <>
            <polyline
              points={line}
              fill="none"
              stroke="#12373b"
              strokeWidth="9"
              strokeLinejoin="round"
              strokeDasharray={route.modeled ? 'none' : '12 12'}
            />
            {route.modeled && (
              <polyline
                points={line}
                fill="none"
                pathLength="1"
                strokeDasharray={p + ' 1'}
                stroke="#ff9025"
                strokeWidth="8"
                strokeLinejoin="round"
              />
            )}
          </>
        )}
        <circle
          cx={x * 1000}
          cy={y * 1000}
          r="18"
          fill="#f08b25"
          stroke="white"
          strokeWidth="6"
        />
      </svg>
      {route.markers
        ?.filter((x) => x.sight && (!kind || kind === x.kind))
        .map((s, i, list) => {
          const [a, b] = route.project(route.at(s.p))
          if (list.slice(0, i).some((x) => Math.abs(s.p - x.p) < 0.1))
            return null
          return (
            <button
              key={s.id}
              aria-label={s.name}
              title={s.name}
              className="atlasPin sg-flat"
              style={{ left: a * 100 + '%', top: b * 100 + '%' }}
              onClick={() => chooseSight(s)}
            >
              ★
            </button>
          )
        })}
      {route.stops.map((s, i) => {
        const [a, b] = route.project(route.at(s.p))
        const duplicate = route.stops.findIndex((other) => {
          const [u, v] = route.project(route.at(other.p))
          return Math.hypot(a - u, b - v) < 0.042
        })
        if (i !== duplicate) return null
        return (
          <button
            className="atlasPin"
            title={s.name}
            key={i}
            onClick={() => seek(s.p)}
            style={{ left: a * 100 + '%', top: b * 100 + '%' }}
          >
            {i + 1}
          </button>
        )
      })}
    </div>
  )
}

export function TripOverview({ close }) {
  const [cx, cy, w, h] = regions.pakistan
  const xy = ([lon, lat]) => [
    (0.5 + (lon - cx) / w) * 1000,
    (0.5 - (lat - cy) / h) * 1000,
  ]
  return (
    <dialog
      className="whole"
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onCancel={close}
    >
      <button onClick={close}>Close ×</button>
      <h2>Islamabad to Hunza</h2>
      <p>9 days · 8 nights · Sample summer plan</p>
      <div className="allDays">
        <svg viewBox="0 0 1000 1000" aria-label="Trip overview">
          <image href={root + 'pakistan.webp'} width="1000" height="1000" />
          {days.map((day, i) =>
            i === 5 ? null : (
              <polyline
                key={i}
                points={(lines[i] || day.stops.map((s) => [s.lon, s.lat]))
                  .map((ll) => xy(ll).join(','))
                  .join(' ')}
                fill="none"
                stroke={i < 6 ? '#13383c' : '#fbb556'}
                strokeDasharray={!lines[i] ? '8 14' : i > 5 ? '14 14' : 'none'}
                strokeWidth={i < 6 ? 11 : 5}
              />
            ),
          )}
          {[
            days[0].stops[0],
            ...days.slice(0, 3).map((d) => d.stops.at(-1)),
          ].map((s) => {
            const [x, y] = xy([s.lon, s.lat])
            return (
              <g key={s.name}>
                <circle
                  cx={x}
                  cy={y}
                  r="14"
                  fill="#ffb051"
                  stroke="#fff"
                  strokeWidth={6}
                />
                <text
                  x={x + 25}
                  y={y + 10}
                  fill="white"
                  stroke="#123437"
                  strokeWidth="9"
                  paintOrder="stroke"
                  fontSize="40"
                >
                  {s.name}
                </text>
              </g>
            )
          })}
        </svg>
        <div>
          {days.map((d, i) => (
            <a href={'#journey?day=' + (i + 1)} key={i} onClick={close}>
              <b>0{i + 1}</b>
              {d.name}
            </a>
          ))}
        </div>
      </div>
      <p>
        Approximate itinerary · Return in gold · Seasonal pass subject to
        confirmation
      </p>
    </dialog>
  )
}
