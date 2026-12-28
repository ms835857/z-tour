import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, RotateCcw } from 'lucide-react'
import { highlights, shareJourney, mention } from '../sights/guide'
import { overlay } from './experience'
const inks = ['#57f5fb', '#ffbe47', '#ee96ff', '#94ff82', '#ff8a83']
const root = import.meta.env.BASE_URL + 'regions/'
function paint(sheet, image, map, visible, focus) {
  const ctx = sheet.getContext('2d')
  const size = (sheet.width = sheet.height = 1536)
  ctx.drawImage(image, 0, 0, size, size)
  ctx.fillStyle = 'rgba(2,25,39,.45)'
  ctx.fillRect(0, 0, size, size)
  ctx.lineCap = ctx.lineJoin = 'round'
  const xy = (point) => map.project(point).map((n) => n * size)
  map.paths.forEach(({ segments, points }, i) => {
    if (!visible.includes(i)) return
    for (const line of segments) {
      ctx.beginPath()
      line.forEach((p) => ctx.lineTo(...xy(p)))
      ctx.lineWidth = 15
      ctx.strokeStyle = '#041e2f'
      ctx.stroke()
      ctx.strokeStyle = inks[i % inks.length]
      ctx.lineWidth = 9
      ctx.setLineDash(i === 1 ? [15, 12] : [])
      ctx.stroke()
      ctx.setLineDash([])
    }
    for (const p of points) {
      ctx.beginPath()
      ctx.arc(
        ...xy([p.lon, p.lat]),
        segments.length ? 11 : 21 + 12 * i,
        0,
        Math.PI * 2,
      )
      ctx.strokeStyle = inks[i % inks.length]
      ctx.lineWidth = 8
      ctx.stroke()
    }
  })
  if (focus) {
    const [x, y] = xy(focus.anchor)
    ctx.beginPath()
    ctx.arc(x, y, 30, 0, Math.PI * 2)
    ctx.fillStyle = '#ffdf8b'
    ctx.fill()
    ctx.strokeStyle = '#05292e'
    ctx.lineWidth = 10
    ctx.stroke()
    ctx.fillStyle = '#05292e'
    ctx.font = 'bold 38px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('★', x, y + 13)
  }
  const used = []
  map.paths.forEach(({ points }, i) => {
    if (!visible.includes(i)) return
    points.forEach((point) => {
      const [x, y] = xy([point.lon, point.lat])
      if (used.some((p) => Math.abs(p[0] - x) < 225 && Math.abs(p[1] - y) < 53))
        return
      used.push([x, y])
      ctx.font = 'bold 33px Arial'
      ctx.textAlign = x > 1000 ? 'right' : 'left'
      ctx.lineWidth = 10
      ctx.strokeStyle = '#062536'
      ctx.fillStyle = 'white'
      ctx.strokeText(point.name, x, y - 35)
      ctx.fillText(point.name, x, y - 35)
    })
  })
}
function TerrainMap({ map, visible, focus }) {
  const [flat, change] = useState(
    () =>
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      navigator.connection?.saveData === true,
  )
  const [notice, notify] = useState('')
  const sheet = useRef(null),
    canvas = useRef(null),
    engine = useRef(null)
  useEffect(() => {
    const ac = new AbortController()
    const img = new Image()
    const surface = canvas.current
    const fail = () => {
      if (!ac.signal.aborted) {
        notify('3D unavailable · Showing overhead map')
        change(true)
      }
    }
    surface?.addEventListener('webglcontextlost', fail)
    async function start() {
      img.src = root + map.region + '.webp'
      await img.decode()
      if (ac.signal.aborted) return
      paint(sheet.current, img, map, visible, focus)
      if (flat) return
      const [{ mount }, data] = await Promise.all([
        import('./compareScene'),
        fetch(root + map.region + '.bin', { signal: ac.signal }).then((r) =>
          r.arrayBuffer(),
        ),
      ])
      if (!ac.signal.aborted)
        engine.current = mount(surface, data, sheet.current, map)
    }
    start().catch(fail)
    return () => {
      ac.abort()
      surface?.removeEventListener('webglcontextlost', fail)
      engine.current?.dispose()
      engine.current = null
    }
  }, [flat, map, visible, focus])
  return (
    <section className="exp-compare-map" aria-label="Route comparison">
      <canvas ref={sheet} hidden={!flat} aria-label="Overhead location map" />
      {!flat && (
        <canvas ref={canvas} aria-label="Drag to rotate comparison terrain" />
      )}
      <div className="exp-switch">
        <button
          aria-pressed={!flat}
          onClick={() => {
            notify('')
            change(false)
          }}
        >
          3D
        </button>
        <button aria-pressed={flat} onClick={() => change(true)}>
          2D
        </button>
        {!flat && (
          <button
            aria-label="Reset camera"
            onClick={() => engine.current?.reset()}
          >
            <RotateCcw size={17} />
          </button>
        )}
      </div>
      <p>
        {notice || (flat ? 'North up' : 'Drag to rotate · Scroll to zoom')} · ©
        OpenStreetMap contributors · Mapzen Terrain / USGS
      </p>
    </section>
  )
}
export default function Compare({ offers, active, back, onPick }) {
  const map = useMemo(() => overlay(offers), [offers])
  const [visible, show] = useState(() => offers.map((_, i) => i))
  const mixed = offers.some((x) => x.destinationId !== active.destinationId)
  const experiences = useMemo(() => offers.map(highlights), [offers])
  const all = [...new Map(experiences.flat().map((x) => [x.id, x])).values()]
  const [activity, setActivity] = useState('')
  const roads = map.paths.some((p) => p.segments.length)
  return (
    <section className="exp-compare">
      <header>
        <button className="exp-button" onClick={back}>
          <ArrowLeft size={17} /> Packages
        </button>
        <h1>
          {mixed
            ? 'Compare journeys'
            : 'Compare ' + active.place.name + ' trips'}
        </h1>
      </header>
      <TerrainMap
        map={map}
        visible={visible}
        focus={all.find(
          (x) =>
            x.id === activity &&
            visible.some((i) => experiences[i].some((y) => y.id === activity)),
        )}
      />
      <div className="exp-list">
        <p>
          {mixed
            ? 'Rings mark destinations. Lines show modeled Hunza roads where available.'
            : roads
              ? 'Modeled highlights in Hunza. Toggle a trip to isolate its roads. Shared sections may overlap.'
              : 'Rings mark listed locations. Detailed routes are unavailable for these offers.'}{' '}
          Prices are samples. Confirm the group basis.
        </p>
        {!!all.length && (
          <label style={{ display: 'grid', gap: 6 }}>
            Compare an experience
            <select
              style={{
                color: '#123',
                padding: 10,
                borderRadius: 8,
                background: 'white',
                maxWidth: '100%',
              }}
              value={activity}
              onChange={(e) => {
                setActivity(e.target.value)
                show(
                  offers.flatMap((_, i) =>
                    !e.target.value ||
                    experiences[i].some((x) => x.id === e.target.value)
                      ? [i]
                      : [],
                  ),
                )
              }}
            >
              <option value="">All mapped experiences</option>
              {all.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {map.paths.map(({ item, points }, i) => (
          <article key={item.id} style={{ '--tint': inks[i % inks.length] }}>
            <button
              className="exp-check"
              aria-pressed={visible.includes(i)}
              onClick={() =>
                show(
                  visible.includes(i)
                    ? visible.filter((x) => x !== i)
                    : [...visible, i],
                )
              }
            >
              <i />
              {item.packageName}
            </button>
            <strong>PKR {item.priceValue.toLocaleString('en-US')}</strong> ·{' '}
            {item.duration} · {item.groupSize}
            <p>
              {item.agentName} · {item.includes?.join(' · ') || 'Draft'}
            </p>
            <p>
              {roads || mixed
                ? [...new Set(points.map((p) => p.name))].join(' / ')
                : item.highlights?.[0] || item.description}
            </p>
            {activity && (
              <p>
                {experiences[i].some((x) => x.id === activity)
                  ? experiences[i]
                      .filter((x) => x.id === activity)
                      .map((x) => (
                        <a
                          style={{
                            color: '#ffdf9c',
                            textDecoration: 'underline',
                          }}
                          key={x.id}
                          href={shareJourney(item, x.legIndex, x.id)}
                        >
                          {mention(item, x)}
                          <br />
                          {x.name} · {x.status} · View on journey ↗
                        </a>
                      ))
                  : 'Outside this preview'}
              </p>
            )}
            <details>
              <summary>Listed activities</summary>
              {item.highlights?.map((h) => (
                <p key={h}>{h}</p>
              ))}
              <small>Check admission and activity charges separately.</small>
            </details>
            <button onClick={() => onPick(item)}>
              Choose package <ArrowUpRight size={15} />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
