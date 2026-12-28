import { lazy, Suspense, useEffect, useRef, useState } from 'react'
const GraphView = lazy(() => import('./components/GraphView'))
const Explorer = lazy(() => import('./explore/Explorer'))
const MapView = lazy(() => import('./atlas/MapView'))
const TripPicker = lazy(() => import('./sights/TripPicker'))
import { library } from './catalog/catalog'
import { readDrafts } from './studio/drafts'
import {
  chapters,
  flightTarget,
  previewRoute,
  readScene,
} from './discovery/experience'
import './discovery/discovery.css'

const PackageOrbit = lazy(() => import('./orbit/PackageOrbit'))
const Globe = lazy(() => import('./globe/Globe'))
const Journey = lazy(() => import('./journey/Journey'))
const Compare = lazy(() => import('./discovery/Compare'))
const OfferSheet = lazy(() => import('./discovery/OfferSheet'))

function focusLayer(node) {
  if (node && !node.contains(document.activeElement))
    node.focus({ preventScroll: true })
}
export default function App({ hash }) {
  const legacy = hash.split('?')[0] === '#galaxy'
  const base = legacy ? '#galaxy' : '#explore'
  const query = new URLSearchParams(hash.split('?')[1])
  const [items] = useState(() => library(readDrafts()))
  const { active, view, offers, index, comparison } = readScene(hash, items)
  const [memory] = useState(() => new Map())
  const selections = useRef(new Map())
  useEffect(() => {
    if (active) selections.current.set(active.destinationId, active.id)
  }, [active])
  const selection = useRef(null)
  const suspended = view !== 'galaxy'
  const [choice, choose] = useState({})
  const legs = active ? chapters(active) : []
  const requested = Number(query.get('leg'))
  const legIndex =
    query.has('leg') && legs[requested] && Number.isInteger(requested)
      ? requested
      : choice[active?.id] || 0
  const chapter = legs[legIndex]
  const id = active?.id + '-' + legIndex
  const selectedSet = offers.map((x) => x.id)
  function open(place, ids) {
    const matching = items.filter(
      (x) => x.destinationId === place && ids.includes(x.id),
    )
    if (!matching.length) return
    selection.current = document.activeElement
    location.assign(
      base +
        '?' +
        new URLSearchParams({
          offer:
            (!legacy && matching.some((x) => x.id === ids[0])
              ? ids[0]
              : matching.find((x) => x.id === selections.current.get(place))
                  ?.id) ?? matching[0].id,
          set: matching.map((x) => x.id).join(','),
        }),
    )
  }
  function show(next, offer = active, replace = false) {
    const args = new URLSearchParams({
      offer: offer?.id,
      set: selectedSet.join(','),
      view: next,
    })
    if (!legacy && next === 'terrain' && offer === active)
      args.set('leg', legIndex)
    const url = next === 'galaxy' ? base : base + '?' + args
    if (replace) location.replace(url)
    else location.assign(url)
  }
  const back = () => show('orbit', active, true)
  const close = () => show('galaxy', active, true)
  // An explicit launch starts a drive. Chapter switching still restores progress.
  const depart = () => {
    memory.delete(id)
    show(legacy ? 'flight' : 'terrain')
  }
  const reverse = () => show(legacy ? 'return' : 'galaxy', active, true)
  useEffect(() => {
    if (!suspended && selection.current?.isConnected)
      selection.current.focus({ preventScroll: true })
  }, [suspended])
  function key(e) {
    if (
      e.defaultPrevented ||
      e.key !== 'Escape' ||
      e.target.closest('dialog') ||
      document.fullscreenElement
    )
      return
    if (view === 'orbit' && !legacy) close()
    if (view === 'flight' || view === 'compare' || view === 'details') back()
    if (view === 'return') close()
    if (view === 'terrain') reverse()
  }

  const Browser = legacy ? GraphView : Explorer
  const Picker = legacy ? PackageOrbit : TripPicker
  return (
    <div className="discovery" onKeyDown={key}>
      <div
        className="discovery-graph"
        inert={suspended}
        aria-hidden={suspended}
      >
        <Browser
          suspended={suspended}
          onDestination={open}
          items={items}
          MapView={MapView}
        />
      </div>
      {suspended && (
        <Suspense
          fallback={
            <div className="discovery-wait" role="status">
              Preparing {active.place.name}…
            </div>
          }
        >
          <div
            className="discovery-layer"
            key={view}
            tabIndex={-1}
            ref={focusLayer}
          >
            {view === 'orbit' && (
              <Picker
                offers={offers}
                index={index}
                onSelect={(i) => show('orbit', offers[i], true)}
                onLaunch={depart}
                onClose={close}
                onCompare={() => show('compare')}
                onDetails={() => show('details')}
              />
            )}
            {view === 'details' && (
              <OfferSheet offer={active} back={back} launch={depart} />
            )}
            {view === 'compare' && (
              <Compare
                offers={comparison}
                active={active}
                back={back}
                onPick={(item) =>
                  offers.includes(item)
                    ? show('orbit', item, true)
                    : location.replace(
                        '#explore?offer=' + encodeURIComponent(item.id),
                      )
                }
              />
            )}
            {(view === 'flight' || view === 'return') && (
              <Globe
                reverse={view === 'return'}
                points={[flightTarget(chapter, memory.get(id)?.p)]}
                onArrive={
                  view === 'return'
                    ? close
                    : () => show('terrain', active, true)
                }
              />
            )}
            {view === 'terrain' && (
              <div className="zt">
                <Journey
                  key={id + '-' + (query.get('sight') || '')}
                  discovery={{
                    offer: active,
                    legacy,
                    initialSight: query.get('sight'),
                    chapter,
                    legs,
                    legIndex,
                    route: previewRoute(chapter),
                    change: (i) => {
                      choose((prev) => ({ ...prev, [active.id]: i }))
                      if (!legacy) {
                        query.set('leg', i)
                        query.delete('sight')
                        location.replace(base + '?' + query)
                      }
                    },
                    back,
                    reverse,
                    saved: memory.get(id),
                    remember: (value) => memory.set(id, value),
                    compare: offers.length > 1 ? () => show('compare') : null,
                  }}
                />
              </div>
            )}
          </div>
        </Suspense>
      )}
    </div>
  )
}
