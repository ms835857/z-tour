import { destinations } from '../data/destinations.js'
import { packages } from '../data/packages.js'
import { getProvince } from '../data/helpers.js'
import { sampleHub, matchesOffer } from './galaxy.js'

export const categories = [
  'Nature',
  'Adventure',
  'Heritage',
  'Luxury',
  'City Tours',
  'Budget',
]
export const regions = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Kashmir',
]
export const filters = [
  ['province', 'Region', regions.map((region) => [region, region])],
  [
    'budget',
    'Package price',
    [
      ['budget', '< 30K PKR'],
      ['mid', '30K – 59,999 PKR'],
      ['premium', '60K - 100K PKR'],
      ['luxury', '> 100K PKR'],
    ],
  ],
  [
    'duration',
    'Duration',
    [
      ['day', 'Day Trip (1 Day)'],
      ['weekend', 'Weekend (2-3 Days)'],
      ['mid', 'Mid-length (4-7 Days)'],
      ['long', 'Long (8+ Days)'],
    ],
  ],
]
export const places = destinations.map((d) => ({
  id: d.id,
  name: d.name,
  province: getProvince(d),
  // Keep the featured valley in Nature even with a premium package on offer.
  hub: d.id === 'hunza' ? 'Nature' : sampleHub(d, packages[d.id]),
}))

export function findPlaces({
  query = '',
  hub = '',
  province = '',
  budget = '',
  duration = '',
  travelers = 0,
} = {}) {
  const term = query.trim().toLowerCase()
  return places.flatMap((place) => {
    if (
      (hub && place.hub !== hub) ||
      (province && place.province !== province) ||
      !place.name.toLowerCase().includes(term)
    )
      return []
    const offers = packages[place.id].filter((p) =>
      matchesOffer(p, budget, duration, travelers),
    )
    return offers.length ? [{ ...place, ids: offers.map((p) => p.id) }] : []
  })
}
