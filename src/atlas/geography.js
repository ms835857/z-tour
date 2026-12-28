import { placeBox } from '../discovery/experience'
import { getProvince } from '../data/helpers'

export const box = placeBox()
export function project({ lon, lat }) {
  return [0.5 + (lon - box[0]) / box[2], 0.5 - (lat - box[1]) / box[3]]
}

const priority = [
  'hunza',
  'lahore',
  'karachi',
  'islamabad',
  'quetta',
  'skardu',
  'swat',
  'gwadar',
  'multan',
  'sukkur',
  'chitral',
]
export function group(items) {
  const groups = new Map()
  for (const { place, id, priceValue } of items) {
    if (!groups.has(place.id))
      groups.set(place.id, {
        ...place,
        region:
          place.id === 'islamabad'
            ? 'Islamabad Capital Territory'
            : getProvince(place),
        ids: [],
        price: priceValue,
      })
    const entry = groups.get(place.id)
    entry.ids.push(id)
    entry.price = Math.min(entry.price, priceValue)
  }
  const rank = (p) => (priority.includes(p.id) ? priority.indexOf(p.id) : 100)
  return [...groups.values()].sort(
    (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name),
  )
}

// Put the active destination first and only show labels with room to breathe.
// The list keeps every matching place accessible even at national scale.
export function labelLayout(layer, places, selected) {
  const pins = new Map([...layer.children].map((el) => [el.dataset.place, el]))
  const ordered = selected
    ? [selected, ...places.filter((p) => p !== selected)]
    : places
  const entries = ordered.flatMap((p) => {
    const el = pins.get(p.id)
    return el ? [{ el, p, w: el.offsetWidth }] : []
  })
  return (position) => {
    const width = layer.clientWidth,
      height = layer.clientHeight,
      used = []
    for (const { el, p, w } of entries) {
      const [x, y] = position(p)
      const below = y < 48
      const top = below ? y + 13 : y - 45
      const left = Math.min(width - w - 6, Math.max(6, x - w / 2))
      const skip =
        x < 7 ||
        x > width - 7 ||
        y < 6 ||
        y > height - 22 ||
        (left < 56 && top > height - 200) ||
        used.some(
          (r) =>
            Math.abs(r.top - top) < 50 &&
            r.left < left + w + 6 &&
            left < r.right + 6,
        )
      el.style.visibility = skip ? 'hidden' : 'inherit'
      if (skip) continue
      used.push({ left, right: left + w, top })
      el.style.transform = 'translate(' + left + 'px,' + top + 'px)'
      el.style.setProperty('--pin-x', x - left + 'px')
      el.style.setProperty('--pin-y', below ? '-13px' : '45px')
    }
  }
}
