// Immutable dated sample. Publish changed rates as a new version.
export const trip = {
  version: '1',
  agency: 'Northern Adventures Pakistan',
  name: 'Hunza Valley',
  reference: 'HZ-270904-V1',
  dates: '4–12 Sep 2027',
  revised: '1 Jun 2027',
  validity: '15 Aug 2027',
  expires: Date.parse('2027-08-16T00:00:00+05:00'),
  nights: 8,
  prices: {
    base: 20000,
    childDiscount: 8000,
    night: 8000,
    premium: 4500,
    group: 30000,
    car: 85000,
    van: 117000,
    coaster: 156000,
    lahore: 7500,
    airport: 6000,
    guide: 4000,
  },
}
export const defaults = {
  adults: 2,
  children: 0,
  origin: 'Islamabad',
  mode: 'private',
  room: 'twin',
  tier: 'standard',
  airport: false,
  guide: false,
  boat: false,
}
export const spaces = { single: 1, twin: 2, family: 3 }
const options = {
  origin: ['Islamabad', 'Lahore'],
  mode: ['private', 'group'],
  room: Object.keys(spaces),
  tier: ['standard', 'premium'],
}
export const extras = [
  [
    'airport',
    'Airport transfers',
    'Islamabad arrival and departure · PKR 6,000 per party',
  ],
  [
    'guide',
    'Local guide for day 4',
    'Fort visits · PKR 4,000 per party, tickets extra',
  ],
  ['boat', 'Ask about boating', 'Attabad Lake · price and access pending'],
]
export const terms = [
  [
    'Seller & operator',
    'Northern Adventures Pakistan is a fictional mountain tour operator selling and running this sample trip. No real supplier, booking or availability is represented.',
  ],
  [
    'Eight hotel nights',
    'Naran Pine Lodge on nights 1 and 8, Indus Rest Chilas on 2 and 7, Karimabad Terrace Lodge on 3–6. Fictional proposals only. Private bathroom and hot water requested. Confirm exact rooms, heat, steps, lifts, Wi-Fi and backup power.',
  ],
  [
    'Meals & vehicles',
    'Eight breakfasts, driver, fuel and tolls included. Each traveler has a seat and a bed. Confirm child seats, luggage capacity, pickup details and emergency contact with the operator.',
  ],
  [
    'Cancellation & refunds',
    'Sample terms for cancellation before departure. At least 14 days out, 90% refund. From 7 to 13 days, 50%. Under 7 days, no refund. Operator cancellation before departure means a full refund. Allow 10 business days to the original payment method.',
  ],
  [
    'Disruption & changes',
    'Babusar Pass is seasonal. If access changes, the operator must propose a delay, revised route or cancellation. Any changed price, overnight stay or substitute hotel requires approval first. After departure, unused services and extra nights require a separate written settlement.',
  ],
]
export const format = (amount) =>
  amount.toLocaleString('en-US', { maximumFractionDigits: 0 })

export function readSelection(hash) {
  const params = new URLSearchParams(hash.split('?')[1] || '')
  const selection = { ...defaults }
  const invalid = {
    selection: defaults,
    warning:
      'Invalid selection or unavailable quote version. Showing the current example instead.',
  }
  if (params.size && params.get('v') !== trip.version) return invalid
  for (const [key, value] of params) {
    if (params.getAll(key).length !== 1) return invalid
    if (key === 'v') continue
    if (!Object.hasOwn(defaults, key)) return invalid
    if (key === 'adults' || key === 'children') {
      if (!(key === 'adults' ? /^[1-6]$/ : /^[0-4]$/).test(value))
        return invalid
      selection[key] = Number(value)
    } else if (typeof defaults[key] === 'boolean') {
      if (!['1', '0'].includes(value)) return invalid
      selection[key] = value === '1'
    } else if (options[key].includes(value)) selection[key] = value
    else return invalid
  }
  return { selection, warning: '' }
}

export function quoteHash(selection) {
  const params = new URLSearchParams({ v: trip.version })
  for (const key of Object.keys(defaults)) {
    const value = selection[key]
    params.set(key, typeof value === 'boolean' ? Number(value) : value)
  }
  return '#quote?' + params.toString()
}

export function calculate(selection, now = Date.now()) {
  const { adults, children, room, origin, mode, tier, airport, guide, boat } =
    selection
  const p = trip.prices
  const party = adults + children
  const rooms = Math.ceil(party / spaces[room])
  const roomNights = rooms * trip.nights
  const vehicle = party <= 3 ? 'car' : party <= 6 ? 'van' : 'coaster'
  const rows = []
  function add(title, basis, quantity, unit) {
    if (quantity === 1)
      basis =
        { travelers: 'traveler', children: 'child', seats: 'seat' }[basis] ??
        basis
    rows.push({ title, basis, quantity, unit, amount: quantity * unit })
  }
  add('Package & breakfasts', 'travelers', party, p.base)
  if (children) add('Child discount', 'children', children, -p.childDiscount)
  add('Standard accommodation', 'room nights', roomNights, p.night)
  if (tier === 'premium')
    add('Premium upgrade', 'room nights', roomNights, p.premium)
  if (mode === 'private') add('Private ' + vehicle, 'vehicle', 1, p[vehicle])
  else add('Shared minibus', 'seats', party, p.group)
  if (origin === 'Lahore') add('Lahore return feeder', 'seats', party, p.lahore)
  if (airport) add('Airport transfers', 'party', 1, p.airport)
  if (guide) add('Day 4 guide', 'party', 1, p.guide)
  const total = rows.reduce((sum, row) => sum + row.amount, 0)
  const partyText =
    adults +
    ' adult' +
    (adults === 1 ? '' : 's') +
    (children
      ? ' + ' + children + (children === 1 ? ' child' : ' children')
      : '')
  const stay =
    rooms + ' ' + tier + ' ' + room + ' room' + (rooms === 1 ? '' : 's')
  const transport = mode === 'private' ? 'private ' + vehicle : 'shared minibus'
  const unknown =
    'Lunches, dinners, fort admission and personal expenses. ' +
    (boat ? 'Boating requested, fee pending.' : 'Boating excluded.')
  return {
    party,
    partyText,
    rooms,
    stay,
    transport,
    unknown,
    rows,
    total,
    average: Math.round(total / party),
    expired: now >= trip.expires,
    selection,
  }
}

export function draft(quote, link) {
  const { partyText, stay, transport, total, selection, unknown, expired } =
    quote
  const addOns = extras
    .filter(([key]) => selection[key])
    .map(([, name]) => name)
  return [
    'DEMO ONLY · ' +
      trip.reference +
      ' · ' +
      (expired ? 'Expired' : 'Valid through ' + trip.validity + ' PKT'),
    'Hello ' +
      trip.agency +
      ', please confirm availability and the final cost for ' +
      trip.name +
      ', ' +
      trip.dates +
      ' from ' +
      selection.origin +
      '.',
    partyText + ' · ' + stay + ' · ' + transport + '.',
    addOns.length ? 'Requests: ' + addOns.join(', ') + '.' : '',
    'Known estimate PKR ' + format(total) + '. Outside estimate: ' + unknown,
    'Please confirm exact hotels and cancellation terms.',
    link,
  ]
    .filter(Boolean)
    .join('\n')
}
