import { useEffect, useRef, useState } from 'react'
import photos from './photos.json'
import { useLang } from '../planning/language'
import './gallery.css'

const extras = {
  attabad: ['lake', 'shore'],
  boating: ['boats', 'cruise', 'boating'],
  shoreline: ['shore', 'lake'],
  shishkat: ['shishkat2', 'shishkat3', 'shishkat'],
  apricot: ['apricot', 'ondra'],
  gulmit: ['ondra', 'ondra2'],
  ondra: ['ondra2', 'ondra'],
  hussaini: ['bridge'],
  borith: ['borith'],
  glacier: ['glacier'],
  cones: ['cones'],
  bazaar: ['market', 'village'],
  duikar: ['duikar', 'village'],
  baltit: ['baltit'],
  altit: ['altit'],
  rakaposhi: ['rakaposhi'],
  naran: ['naran'],
  babusar: ['babusar'],
  karimabad: ['village', 'market'],
  'lower-kachura': ['lower2'],
  'upper-kachura': ['upper2'],
  fizagat: ['fiza2'],
  'malam-jabba': ['ski'],
  'red-fort': ['muz'],
  'pir-chinasi': ['muz2'],
}
function Lookout({ route, p }) {
  const canvas = useRef(),
    heading = useRef(),
    turn = useRef()
  const [status, set] = useState('Loading terrain…')
  useEffect(() => {
    const controller = new AbortController()
    import('./panorama')
      .then(({ panorama }) =>
        panorama(canvas.current, route, p, controller.signal, heading.current),
      )
      .then((fn) => {
        if (!controller.signal.aborted) {
          turn.current = fn
          set('')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          set('360° terrain unavailable. Close to view photos.')
      })
    return () => controller.abort()
  }, [route, p])
  return (
    <div
      onKeyDown={(e) => {
        const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
        if (dir) {
          e.preventDefault()
          turn.current?.(dir * 0.3)
        }
      }}
    >
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Modeled terrain panorama, drag or use left and right arrows"
      />
      <div role="status">
        {status || 'Drag to look around · Modeled terrain'}
      </div>
      <button onClick={() => turn.current?.(-0.5)} aria-label="Turn left">
        ←
      </button>{' '}
      <span ref={heading} />{' '}
      <button aria-label="Turn right" onClick={() => turn.current?.(0.5)}>
        →
      </button>
    </div>
  )
}
export default function Gallery({ selected, route }) {
  const t = useLang()
  const dialog = useRef()
  const [index, setIndex] = useState(0)
  const [mode, set] = useState('')
  const keys = extras[selected.id] || []
  const key = index
    ? keys[index - 1]
    : selected.photo.startsWith('gallery/')
      ? selected.id
      : null
  const item = photos[key]
  const captions = {
    apricot: 'Apricots in Skardu · regional example',
    muz: 'Muzaffarabad city · nearby view',
    muz2: 'Muzaffarabad · regional view',
    ondra: 'Gulmit village from above',
    ondra2: 'Gulmit from Ondra Fort',
    shishkat: 'Attabad Lake from Gulmit',
    boating: 'Boat crossing on Attabad Lake',
    fiza2: 'Swat Valley · regional view',
  }
  const label =
    captions[key] ||
    (item
      ? item.name.replaceAll('_', ' ').replace(/\.jpg$/i, '')
      : selected.credit.split(' · ')[0])
  const move = (delta) =>
    setIndex((i) => (i + delta + keys.length + 1) % (keys.length + 1))
  function open(view) {
    set(view)
    dialog.current.showModal()
  }
  const image = (
    <img
      src={
        import.meta.env.BASE_URL +
        (item ? 'gallery/' + key + '.jpg' : selected.photo)
      }
      alt={label}
    />
  )
  const controls = (
    <>
      <div className="zt-steps">
        {!!keys.length && (
          <>
            <button aria-label="Previous photo" onClick={() => move(-1)}>
              ‹
            </button>
            {index + 1} / {keys.length + 1}
            <button aria-label="Next photo" onClick={() => move(1)}>
              ›
            </button>
          </>
        )}
        {!mode && (
          <button onClick={() => open('terrain')}>360° {t('Terrain')}</button>
        )}
      </div>
      <small aria-live="polite">
        {item ? (
          <>
            <a href={item.source} target="_blank" rel="noreferrer">
              {label}
            </a>{' '}
            · {item.credit} ·{' '}
            <a href={item.licenseUrl} target="_blank" rel="noreferrer">
              {item.license}
            </a>
          </>
        ) : (
          selected.credit
        )}
      </small>
    </>
  )
  return (
    <div className="zt-gallery">
      <button
        className="zt-photo"
        aria-label="Enlarge photo"
        onClick={() => open('photo')}
      >
        {image}
      </button>
      {controls}
      <dialog
        ref={dialog}
        aria-label={selected.name}
        onClose={() => set('')}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button onClick={() => dialog.current.close()}>× {t('Close')}</button>
        {mode === 'terrain' ? (
          <Lookout route={route} p={selected.p} />
        ) : mode === 'photo' ? (
          <>
            {image}
            {controls}
          </>
        ) : null}
      </dialog>
    </div>
  )
}
