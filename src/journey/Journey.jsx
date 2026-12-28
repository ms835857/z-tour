import { usePlan } from '../planning/usePlan'
import { useLang } from '../planning/language'
import { useEffect, useRef, useState, useMemo } from 'react'
import {
  Pause,
  Play,
  RotateCcw,
  Plus,
  Minus,
  Scan,
  Maximize,
  Minimize,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Route,
} from 'lucide-react'
import { Credits, Header } from './Shell'
import { itineraryRoute } from './geography'
import { Relief, TripOverview } from './Relief'
import Controls from '../discovery/Controls'
import './player.css'
import Guide, { SightIcon } from '../sights/Guide'
import { sightsFor } from '../sights/data'

const modeNames = { local: '3D', flat: '2D', satellite: 'Mapbox' }
const qualityNames = {
  auto: 'Auto',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  ultra: 'Ultra',
}

export default function Journey({ day, stop, discovery, sight }) {
  const t = useLang()
  const { plan, update, saved } = usePlan(discovery?.offer)
  const override = discovery?.route
  const route = useMemo(() => override || itineraryRoute(day), [override, day])
  const [cinema, hide] = useState(false)
  const sights = useMemo(
    () => sightsFor(route).sort((a, b) => a.p - b.p),
    [route],
  )
  const [kind, filter] = useState('')
  const [tab, setTab] = useState('Watch')
  const [auto, setAuto] = useState(true)
  const [selected, select] = useState(() =>
    sights.find((x) => x.id === (discovery?.initialSight || sight)),
  )
  const markers = useMemo(
    () => [...sights.map((s) => ({ ...s, sight: true })), ...route.stops],
    [sights, route],
  )
  const renderRoute = useMemo(() => ({ ...route, markers }), [route, markers])

  const restored =
    selected && selected.id === (discovery?.initialSight || sight)
      ? { p: selected.p }
      : discovery?.saved
  const { info, stops, detail, modeled, stationary } = route
  const dayNumber = day || 5
  const start = restored?.p ?? stops[stop]?.p ?? 0
  const duration = stationary
    ? 20
    : detail
      ? 40
      : Math.max(13, Math.min(36, route.km / 6))
  const distance = (v) => (v * route.km).toFixed(route.km < 20 ? 1 : 0)
  const [mode, setMode] = useState(() =>
    navigator.connection?.saveData || !modeled ? 'flat' : 'local',
  )
  const [source, setSource] = useState('')
  const [notice, notify] = useState('')
  const [overview, overviewTo] = useState(false)
  const [quality, qualityTo] = useState('auto')
  const satelliteHost = useRef()
  const flat = mode === 'flat'
  const local = mode === 'local'
  const [savedStop, saveStop] = useState(stop)

  const canvas = useRef(),
    stage = useRef(),
    engine = useRef(),
    labels = useRef([])
  useEffect(() => {
    engine.current?.refreshLabels?.()
  }, [kind, selected])
  const [motion, setMotion] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [status, statusTo] = useState(flat ? 'ready' : 'loading')
  const [p, setP] = useState(start)
  const canPlay = modeled && (!stationary || !flat)
  const [playing, play] = useState(
    motion && !restored && canPlay && stop === undefined && !flat,
  )
  const [speed, setSpeed] = useState(restored?.speed ?? 1)

  const [full, setFull] = useState(false)
  const progress = useRef(start),
    intro = useRef(
      motion && !restored && stop === undefined && !flat && !stationary ? 1 : 0,
    )
  const remember = discovery?.remember
  useEffect(
    () => () => {
      remember?.({ p: progress.current, speed })
    },
    [remember, speed],
  )
  useEffect(() => {
    remember?.({ p, speed })
  }, [remember, p, speed])
  const current =
    stops[savedStop]?.p === p
      ? savedStop
      : Math.max(
          0,
          stops.findLastIndex((s) => s.p <= p),
        )
  const linkedStop = detail
    ? Math.max(
        0,
        info.stops.findIndex((s) => s.name === stops[current].name),
      )
    : current
  function switchMode(next) {
    if (next === mode) return
    notify('')
    play(false)
    setP(progress.current)
    intro.current = 0
    qualityTo('auto')
    statusTo(next === 'flat' ? 'ready' : 'loading')
    setMode(next)
  }

  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    function fail(code) {
      if (signal.aborted) return
      play(false)
      notify(
        mode === 'satellite'
          ? code === 'missing'
            ? 'Mapbox needs a valid public token in .env.local.'
            : code === 429
              ? 'Mapbox limited tile access (429). Local 3D is still available.'
              : code === 401 || code === 403
                ? 'Mapbox denied access. Check your public token and allowed URLs.'
                : 'Mapbox did not load. Check the connection or use the local map.'
          : '3D unavailable. Showing offline relief.',
      )
      setMode(mode === 'satellite' ? 'local' : 'flat')
      statusTo(mode === 'satellite' ? 'loading' : 'ready')
      engine.current?.dispose()
      engine.current = null
    }
    function pause() {
      setP(progress.current)
      play(false)
      intro.current = 0
    }
    function visibility() {
      if (document.hidden) play(false)
    }
    function fullscreen() {
      setFull(!!document.fullscreenElement)
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    function preference() {
      setMotion(!media.matches)
      if (media.matches) pause()
    }
    media.addEventListener('change', preference)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('fullscreenchange', fullscreen)
    function ready(provider) {
      if (signal.aborted) return
      setSource(provider || '')
      engine.current.show(progress.current, intro.current)
      statusTo('ready')
    }
    async function start() {
      if (flat) return
      if (mode === 'satellite') {
        const { token, hosted } = await fetch(
          import.meta.env.BASE_URL + 'map-config.json',
          { signal, cache: 'no-store' },
        ).then((r) => r.json())
        if (signal.aborted) return
        if (typeof token !== 'string' || !/^pk\.[\w-]+\.[\w-]+$/.test(token))
          return fail('missing')
        const { satellite } = await import('./satellite')
        if (signal.aborted) return
        engine.current = satellite(
          satelliteHost.current,
          token,
          renderRoute,
          labels.current,
          pause,
          ready,
          fail,
          notify,
          hosted,
        )
        return
      }
      if (!canvas.current.getContext('webgl2', { antialias: false }))
        return fail()
      // Start image decoding while Three.js downloads. Keep this off the landing page.
      await Promise.resolve()
      if (signal.aborted) return
      const root = import.meta.env.BASE_URL + (detail ? 'hunza/' : 'regions/')
      const image = new Image()
      image.src = root + (detail ? 'valley' : route.region) + '.webp'
      const [{ mount }, raw] = await Promise.all([
        import('./terrain'),
        fetch(root + (detail ? 'terrain' : route.region) + '.bin', {
          signal,
        }).then((r) => {
          if (!r.ok) throw Error('Terrain download failed')
          return r.arrayBuffer()
        }),
        image.decode(),
      ])
      if (signal.aborted) return
      engine.current = mount(
        canvas.current,
        { image, raw },
        labels.current,
        pause,
        fail,
        renderRoute,
      )
      ready()
    }
    start().catch(fail)
    return () => {
      controller.abort()
      engine.current?.dispose()
      engine.current = null
      media.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('fullscreenchange', fullscreen)
    }
  }, [mode, detail, route, flat, renderRoute])

  useEffect(() => {
    if (status !== 'ready') return
    if (!playing) {
      engine.current?.sharpen?.()
      return
    }
    let frame,
      lastUI = 0,
      last = performance.now()
    function tick(now) {
      engine.current?.adapt?.(now - last)
      const dt = Math.max(0, Math.min(0.25, (now - last) / 1000)) * speed
      last = now
      const before = progress.current
      if (intro.current > 0)
        intro.current = Math.max(0, intro.current - dt / 1.6)
      else progress.current = Math.min(1, progress.current + dt / duration)
      const hit =
        auto &&
        sights.find(
          (x) =>
            !plan.stops[x.id]?.skip &&
            (!kind || x.kind === kind) &&
            x.p > before &&
            x.p <= progress.current,
        )
      if (hit) {
        progress.current = hit.p
        setP(hit.p)
        hide(false)
        select(hit)
        play(false)
        engine.current?.show(hit.p)
        if (motion) engine.current?.reveal?.(hit.p, hit)
        return
      }
      const t = intro.current
      engine.current?.show(progress.current, t * t * (3 - 2 * t), true)
      if (now - lastUI >= 100 || progress.current === 1) {
        lastUI = now
        setP(progress.current)
      }
      if (progress.current < 1) frame = requestAnimationFrame(tick)
      else play(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [status, playing, speed, duration, auto, sights, kind, motion, plan])

  function seek(value, wide = false, index) {
    select(null)
    setTab('Watch')
    saveStop(index)
    play(false)
    progress.current = value
    intro.current = wide ? 1 : 0
    setP(value)
    engine.current?.show(value, intro.current)
  }
  function chooseSight(x) {
    if (kind && kind !== x.kind) filter('')
    saveStop(undefined)
    play(false)
    progress.current = x.p
    intro.current = 0
    setP(x.p)
    select(x)
    if (motion && engine.current?.reveal) engine.current.reveal(x.p, x)
    else engine.current?.show(x.p)
  }
  function changeTab(next) {
    setTab(next)
    select(null)
    if (next === 'Watch') filter('')
    if (next !== 'Watch') {
      play(false)
      setP(progress.current)
      intro.current = 0
    }
  }
  function toggle() {
    changeTab('Watch')
    if (p === 1) seek(0, motion)
    else if (!playing && motion) engine.current?.resume?.()
    if (playing) setP(progress.current)
    play(!playing)
  }
  function previous() {
    seek([...stops].reverse().find((s) => s.p < p - 0.001)?.p ?? 0)
  }
  function next() {
    seek(stops.find((s) => s.p > p + 0.001)?.p ?? 1)
  }
  const available = status === 'ready'
  return (
    <div
      className={
        discovery ? 'trip expedition' + (cinema ? ' exp-clean' : '') : 'trip'
      }
    >
      {!discovery && (
        <>
          <Header view="journey" />
          <nav className="dayList" aria-label="Travel days">
            <button
              onClick={() => {
                play(false)
                overviewTo(true)
              }}
            >
              All days ↗
            </button>
            {Array.from({ length: 9 }, (_, i) => (
              <a
                key={i}
                href={'#journey?day=' + (i + 1)}
                aria-current={i + 1 === dayNumber ? 'step' : undefined}
              >
                <span>Day </span>0{i + 1}
              </a>
            ))}
          </nav>
        </>
      )}
      {overview && <TripOverview close={() => overviewTo(false)} />}
      <main className="workspace">
        <section
          ref={stage}
          className={'stage ' + mode}
          aria-label="Interactive 3D route"
        >
          {discovery && (
            <Controls
              discovery={discovery}
              route={route}
              current={current}
              seek={seek}
              cinema={cinema}
              hide={hide}
              source={source}
            />
          )}
          {available && !cinema && (
            <Guide
              {...{
                route,
                discovery,
                sights,
                selected,
                tab,
                kind,
                filter,
                auto,
                setAuto,
                p,
              }}
              plan={plan}
              update={update}
              saved={saved}
              seek={(value) => {
                seek(value)
                setTab('Plan')
              }}
              choose={chooseSight}
              change={changeTab}
              resume={() => {
                if (canPlay && !playing) toggle()
              }}
            />
          )}
          <div className="mapModes">
            {Object.entries(modeNames).map(([key, name]) => (
              <button
                key={key}
                aria-pressed={mode === key}
                onClick={() => switchMode(key)}
                disabled={!modeled && key !== 'flat'}
              >
                {name}
              </button>
            ))}
          </div>
          {notice && (
            <button className="mapNotice" onClick={() => notify('')}>
              {notice} ×
            </button>
          )}
          {flat ? (
            <Relief
              route={renderRoute}
              p={p}
              seek={seek}
              kind={kind}
              chooseSight={chooseSight}
            />
          ) : !local ? (
            <div ref={satelliteHost} className="satelliteHost" />
          ) : (
            <canvas
              tabIndex={0}
              ref={canvas}
              aria-label="Terrain, drag to rotate, pinch or scroll to zoom, right drag to pan"
            />
          )}
          {discovery && available && local && motion && (
            <div className="exp-scan" aria-hidden="true" />
          )}
          {!flat &&
            markers.map((s, i) => (
              <button
                key={i}
                ref={(el) => {
                  labels.current[i] = el
                }}
                disabled={!available}
                data-filtered={
                  s.sight && kind && s.kind !== kind ? 'yes' : undefined
                }
                data-priority={
                  s.sight && s.id === selected?.id ? 'yes' : undefined
                }
                className={s.sight ? 'pin sg-pin' : 'pin'}
                onClick={() =>
                  s.sight
                    ? chooseSight(s)
                    : seek(s.p, false, i - markers.length + stops.length)
                }
              >
                {s.sight && <SightIcon item={s} />}
                {t(s.name)}
              </button>
            ))}
          {!available && (
            <div className="loading" role="status">
              {local ? 'Loading terrain…' : 'Connecting to Mapbox…'}
            </div>
          )}
          {available && (
            <>
              {!flat && (
                <div className="tools">
                  {local && (
                    <select
                      aria-label="Terrain quality"
                      value={quality}
                      onChange={(e) => {
                        qualityTo(e.target.value)
                        engine.current.setQuality(e.target.value)
                      }}
                    >
                      {Object.entries(qualityNames).map(([key, value]) => (
                        <option value={key} key={key}>
                          {value}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    title="Zoom in"
                    onClick={() => engine.current.zoom(0.76)}
                  >
                    <Plus />
                  </button>
                  <button
                    title="Zoom out"
                    onClick={() => engine.current.zoom(1.32)}
                  >
                    <Minus />
                  </button>
                  <button title="Route overview" onClick={() => seek(p, true)}>
                    <Scan />
                  </button>
                  {document.fullscreenEnabled && (
                    <button
                      title="Toggle fullscreen"
                      onClick={() =>
                        full
                          ? document.exitFullscreen()
                          : stage.current.requestFullscreen()
                      }
                    >
                      {full ? <Minimize /> : <Maximize />}
                    </button>
                  )}
                </div>
              )}
              <div className="deck">
                {canPlay && (
                  <div className="transport">
                    {!stationary && (
                      <button onClick={previous} title="Previous stop">
                        <ChevronLeft />
                      </button>
                    )}
                    <button
                      onClick={toggle}
                      title={
                        playing ? t('Pause') : p === 1 ? t('Replay') : t('Play')
                      }
                    >
                      {playing ? (
                        <Pause fill="currentColor" />
                      ) : p === 1 ? (
                        <RotateCcw />
                      ) : (
                        <Play fill="currentColor" />
                      )}
                    </button>
                    {!stationary && (
                      <button onClick={next} title="Next stop">
                        <ChevronRight />
                      </button>
                    )}
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step=".001"
                      aria-label="Route progress"
                      value={p}
                      onChange={(e) => seek(Number(e.target.value))}
                    />
                    <output>
                      {stationary
                        ? Math.round(p * 100) + '%'
                        : distance(p) + ' km'}
                    </output>
                    <button
                      title="Change playback speed"
                      onClick={() => setSpeed(speed === 2 ? 0.5 : speed * 2)}
                    >
                      {speed}×
                    </button>
                  </div>
                )}
                <div className="attribution">
                  <span>
                    ©{' '}
                    <a href="https://www.openstreetmap.org/copyright">
                      OpenStreetMap contributors
                    </a>{' '}
                    ·{' '}
                    {route.anchor || route.extra ? (
                      <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
                        Mapzen Terrain · USGS
                      </a>
                    ) : (
                      'Copernicus'
                    )}
                  </span>
                  <Credits />
                </div>
              </div>
            </>
          )}
        </section>
        {!discovery && (
          <aside>
            <p className="eyebrow">
              Day 0{dayNumber} / 09 · {detail ? 'Lake preview' : info.time}
            </p>
            <h1>
              {detail ? (
                <>
                  Attabad Lake
                  <br />
                  <em>to Gulmit</em>
                </>
              ) : (
                info.name
              )}
            </h1>
            <p className="segment">
              <Route size={18} />
              {stationary
                ? 'Flexible rest day'
                : modeled
                  ? distance(1) + ' km · Modeled road'
                  : 'Schematic · Road unconfirmed'}
            </p>
            {dayNumber === 5 && (
              <a
                className="lakeSwitch"
                href={detail ? '#journey?day=5' : '#journey'}
              >
                {detail ? 'See the whole day' : 'Play the lake close-up'} →
              </a>
            )}
            {[2, 8].includes(dayNumber) && (
              <p className="fine">
                Babusar Pass is seasonal. Reconfirm access before departure.
              </p>
            )}
            <ol>
              {stops.map((s, i) => (
                <li key={i}>
                  <button
                    onClick={() => seek(s.p, false, i)}
                    aria-current={current === i ? 'step' : undefined}
                  >
                    <strong>
                      {i + 1}. {t(s.name)}
                    </strong>
                    {modeled && <small>{distance(s.p)} km</small>}
                    <span>{s.note}</span>
                  </button>
                </li>
              ))}
            </ol>
            {info.hotel && (
              <a
                className="stayLink"
                href={
                  '#itinerary?day=' +
                  dayNumber +
                  '&stop=' +
                  (info.stops.length - 1)
                }
              >
                Overnight · {info.hotel} ↗
              </a>
            )}
            <p className="fine">
              {mode === 'satellite' && source && source + '. '}
              {detail ? 'Boating is extra. ' : ''}Fictional tour ·{' '}
              {detail ? '' : local ? 'Relief enhanced for visibility. ' : ''}No
              live navigation.
            </p>
            <a href={'#itinerary?day=' + dayNumber + '&stop=' + linkedStop}>
              Read stop details <ArrowRight size={17} />
            </a>
            <a
              className="nextLeg"
              href={
                dayNumber === 9 ? '#quote' : '#journey?day=' + (dayNumber + 1)
              }
            >
              {dayNumber === 9
                ? 'Build your quote'
                : 'Next day · 0' + (dayNumber + 1)}{' '}
              →
            </a>
          </aside>
        )}
      </main>
    </div>
  )
}
