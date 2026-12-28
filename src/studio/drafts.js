import { destinations } from '../data/destinations.js'

const key = 'ztour.drafts'
const destinationIds = new Set(destinations.map((d) => d.id))
export const maxStops = 24

export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10))
  return (
    'local-' +
    Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  )
}

function field(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw Error('Enter ' + label + ' (up to ' + max + ' characters).')
  return value.trim()
}

// Keep only public package fields, including on imports.
export function validate(raw) {
  if (
    !raw ||
    typeof raw.id !== 'string' ||
    !/^local-[A-Za-z0-9-]{1,70}$/.test(raw.id)
  )
    throw Error('Invalid draft ID.')
  const packageName = field(raw.packageName, 'a package name', 90)
  const agentName = field(raw.agentName, 'an agency name', 80)
  const description = field(raw.description, 'a description', 1200)
  const { priceValue, duration, destinationId, stops } = raw
  if (
    !Number.isSafeInteger(priceValue) ||
    priceValue < 1 ||
    priceValue > 99999999
  )
    throw Error('Enter a whole PKR price between 1 and 99,999,999.')
  if (
    typeof duration !== 'string' ||
    !/^([1-9]|[1-8][0-9]|90) Days$/.test(duration)
  )
    throw Error('Choose between 1 and 90 days.')
  const groupSize = field(raw.groupSize, 'a group size', 30)
  const match = groupSize.match(
    /^([1-9]\d?)(?:\s*[-–]\s*([1-9]\d?))?(?:\s+people)?$/i,
  )
  if (!match || Number(match[1]) > Number(match[2] || match[1]))
    throw Error('Enter a party size or range from 1 to 99, e.g. 2-8 people.')
  if (!destinationIds.has(destinationId)) throw Error('Select a destination.')
  if (
    !Array.isArray(stops) ||
    stops.length < 2 ||
    stops.length > maxStops ||
    !stops.every((id) => destinationIds.has(id))
  )
    throw Error('Choose 2 to ' + maxStops + ' valid stops.')
  if (!stops.includes(destinationId))
    throw Error('Include the main destination in your route.')
  if (stops.some((id, i) => i > 0 && stops[i - 1] === id))
    throw Error('Consecutive stops must be different.')
  return {
    id: raw.id,
    packageName,
    agentName,
    priceValue,
    duration,
    groupSize,
    destinationId,
    stops: [...stops],
    description,
  }
}

export function parseDrafts(text) {
  const items = JSON.parse(text)
  if (!Array.isArray(items)) throw Error('Choose an exported package list.')
  const data = items.map(validate)
  if (new Set(data.map((x) => x.id)).size !== data.length)
    throw Error('Duplicate IDs in package list.')
  return data
}

export function snapshot() {
  try {
    const text = localStorage.getItem(key) ?? '[]'
    return { drafts: parseDrafts(text), text, error: '' }
  } catch {
    return {
      drafts: [],
      text: null,
      error:
        'This browser could not open your local drafts. Existing data is protected. Check storage permissions or recover the saved JSON before editing.',
    }
  }
}

export function readDrafts() {
  return snapshot().drafts
}

export function saveDrafts(drafts, previous) {
  if (previous === null || (localStorage.getItem(key) ?? '[]') !== previous)
    throw Error('Your library changed in another tab. Reload before saving.')
  const valid = parseDrafts(JSON.stringify(drafts))
  const text = JSON.stringify(valid)
  if (new Blob([text]).size > 1024 * 1024)
    throw Error(
      'Local drafts exceed 1 MB. Export your library and remove old drafts.',
    )
  localStorage.setItem(key, text)
  return { text, drafts: valid, error: '' }
}

export function mergeDrafts(current, incoming) {
  const merged = [...current]
  for (const draft of incoming) {
    const previous = merged.find((entry) => entry.id === draft.id)
    if (previous && JSON.stringify(previous) === JSON.stringify(draft)) continue
    merged.push(previous ? { ...draft, id: newId() } : draft)
  }
  return merged
}

// A read-only preview lives entirely in the URL fragment. No write on open.
export function draftHash(draft){
 return '#package?'+new URLSearchParams({sample:JSON.stringify(validate(draft))})
}
export function fromLink(hash){
 if(hash.length>30000)return null
 try{
 const data=new URLSearchParams(hash.slice(hash.indexOf('?')+1)).get('sample')
 return data?validate(JSON.parse(data)):null
 }catch{return null}
}
