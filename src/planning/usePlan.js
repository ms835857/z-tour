import { useState } from 'react'
import { planFor, budget } from './model'
export function usePlan(offer) {
  const key = 'zt-plan-v1:' + (offer?.id || 'journey')
  const [saved, flag] = useState(null)
  const [plan, set] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key))
      if (
        data?.stops &&
        budget(data) != null &&
        data.speed >= 10 &&
        data.speed <= 90
      )
        return data
    } catch {
      /* session only */
    }
    return planFor(offer)
  })
  function update(value) {
    set(value)
    if (budget(value) == null) {
      flag(false)
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(value))
      flag(true)
    } catch {
      flag(false)
    }
  }
  return { plan, saved, update }
}
