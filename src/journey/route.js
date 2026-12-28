import road from './road.json' with { type: 'json' }

const lengths = [0]
road.points.slice(1).forEach(([x, z], i) => {
  const [a, b] = road.points[i]
  lengths.push(lengths[i] + Math.hypot(x - a, z - b))
})
export const meters = lengths.at(-1)
export const distance = (p) => ((p * meters) / 1000).toFixed(1)
export const stops = [
  {
    name: 'Attabad Lake',
    p: 0,
    note: 'The road emerges from the tunnels beside the eastern shore.',
  },
  {
    name: 'Shishkat',
    p: lengths[210] / meters,
    note: 'Follow the bend through the village toward the lake crossing.',
  },
  {
    name: 'Gulmit',
    p: 1,
    note: 'Reach the village along the Karakoram Highway in Upper Hunza.',
  },
]
export function pointAt(progress) {
  const d = Math.max(0, Math.min(1, progress)) * meters
  let lo = 0,
    hi = lengths.length - 1
  while (hi - lo > 1) {
    const m = (hi + lo) >> 1
    if (lengths[m] < d) lo = m
    else hi = m
  }
  const t = (d - lengths[lo]) / (lengths[hi] - lengths[lo])
  return road.points[lo].map((a, i) => a + (road.points[hi][i] - a) * t)
}
