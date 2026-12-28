// Categories are editorial groupings in the university sample, never ratings.
export function sampleHub(destination, offers) {
  if (offers.some((p) => p.difficulty === 'Challenging')) return 'Adventure'
  if (offers.filter((p) => p.priceValue < 30000).length > offers.length / 2)
    return 'Budget'
  if (
    offers.some(
      (p) => /premium|luxury/i.test(p.packageName) && p.priceValue >= 60000,
    )
  )
    return 'Luxury'
  return destination.category === 'City' ? 'City Tours' : destination.category
}

export function matchesOffer(pkg, budget, duration, group) {
  const price = pkg.priceValue
  if (budget === 'budget' && price >= 30000) return false
  if (budget === 'mid' && (price < 30000 || price >= 60000)) return false
  if (budget === 'premium' && (price < 60000 || price > 100000)) return false
  if (budget === 'luxury' && price <= 100000) return false

  const days = parseInt(pkg.duration, 10)
  if (duration === 'day' && days !== 1) return false
  if (duration === 'weekend' && (days < 2 || days > 3)) return false
  if (duration === 'mid' && (days < 4 || days > 7)) return false
  if (duration === 'long' && days < 8) return false

  if (!group) return true
  const [min, max = min] = (pkg.groupSize.match(/\d+/g) || []).map(Number)
  return group >= min && group <= max
}
