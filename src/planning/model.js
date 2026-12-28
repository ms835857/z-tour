export const minutes = (km, speed) => Math.round((60 * km) / speed)
export const formatTime = (n) =>
  n < 60 ? n + ' min' : Math.floor(n / 60) + ' h ' + (n % 60) + ' min'
export const money = (n) => 'PKR ' + n.toLocaleString('en-PK')
export function planFor(offer) {
  return {
    party: Number(offer?.groupSize?.match(/\d+/)?.[0] || 1),
    base: offer?.priceValue ?? 0,
    basis: offer?.stops ? 'person' : 'group',
    extras: 0,
    stops: {},
    notes: '',
    date: '',
    speed: 35,
  }
}
export function updateStop(plan, id, patch) {
  return {
    ...plan,
    stops: { ...plan.stops, [id]: { ...plan.stops[id], ...patch } },
  }
}
const amount = (x) =>
  x !== '' && Number.isSafeInteger(+x) && +x >= 0 && +x <= 100000000
export function budget({ party, base, basis, extras, stops }) {
  const fees = Object.values(stops)
    .filter((s) => !s.skip)
    .map((s) => s.fee ?? 0)
  if (
    ![base, extras, party, ...fees].every(amount) ||
    party < 1 ||
    party > 1000
  )
    return null
  return (
    +base * (basis === 'person' ? party : 1) +
    Number(extras) +
    party * fees.reduce((a, x) => a + Number(x), 0)
  )
}
export function profile(route, raw) {
  if (raw.length !== 10201) throw Error('Unsupported terrain grid')
  return Array.from({ length: 101 }, (_, i) => {
    const [u, v] = route
      .project(route.at(i / 100))
      .map((n) => Math.max(0, Math.min(100, n * 100)))
    const x = Math.min(99, Math.floor(u)),
      y = Math.min(99, Math.floor(v))
    const row = (j) =>
      raw[j * 101 + x] * (1 - u + x) + raw[j * 101 + x + 1] * (u - x)
    return Math.round(row(y) * (1 - v + y) + row(y + 1) * (v - y))
  })
}
