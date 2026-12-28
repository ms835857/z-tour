// Derived from OpenStreetMap, ODbL 1.0. See docs/prototype/DEMO_GUIDE.md.
import roads from './roads.json' with { type: 'json' }

export const lines = roads.map(([deltas]) => {
  const line = []
  let x = 0,
    y = 0
  for (let i = 0; i < deltas.length; i += 2) {
    x += deltas[i]
    y += deltas[i + 1]
    line.push([x / 100000, y / 100000])
  }
  return line
})
export const splits = roads.map(([, indices]) => indices)
