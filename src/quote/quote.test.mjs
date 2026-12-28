import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculate,
  defaults,
  readSelection,
  quoteHash,
  draft,
} from './pricing.js'
import { quotationPDF } from './pdf.js'
import { days } from '../itinerary/data.js'

test('nine-day private twin quote for two', () => {
  const q = calculate(defaults)
  assert.equal(q.total, 189000)
  assert.equal(q.average, 94500)
  assert.equal(q.rooms, 1)
  assert.equal(q.transport, 'private car')
  assert.equal(q.rows.length, 3)
})
test('party sizes change only applicable lines', () => {
  assert.equal(
    calculate({ ...defaults, children: 1, room: 'family' }).total,
    201000,
  )
  const four = calculate({ ...defaults, children: 2 })
  assert.equal(four.total, 309000)
  assert.equal(four.rooms, 2)
  assert.equal(four.transport, 'private van')
  assert.equal(
    calculate({ ...defaults, adults: 1, room: 'single', mode: 'group' }).total,
    114000,
  )
})
test('fully selected quote, share and PDF agree', async () => {
  const s = {
    ...defaults,
    children: 4,
    adults: 6,
    airport: true,
    guide: true,
    boat: true,
    tier: 'premium',
    room: 'single',
    origin: 'Lahore',
  }
  const hash = quoteHash({ ...s, phone: 'private', price: 1 })
  assert.ok(
    !hash.includes('private&phone') &&
      !hash.includes('price') &&
      !hash.includes('phone'),
  )
  assert.deepEqual(readSelection(hash), { selection: s, warning: '' })
  const q = calculate(s)
  assert.equal(q.total, 1409000)
  assert.match(q.unknown, /fee pending/)
  assert.equal(calculate({ ...s, boat: false }).total, q.total)
  const message = draft(q, hash)
  assert.ok(message.includes(hash))
  assert.match(message, /PKR 1,409,000/)
  const blob = quotationPDF(q, days)
  assert.equal(blob.type, 'application/pdf')
  const data = await blob.text()
  assert.ok(data.startsWith('%PDF-1.4'))
  assert.match(data, /PKR 1,409,000/)
  assert.match(data, /Boating requested/)
  assert.match(data, /Karimabad Terrace Lodge/)
  assert.match(data, /Count 2 /)
  const offset = Number(data.split('startxref\n')[1].split('\n')[0])
  assert.ok(data.slice(offset).startsWith('xref'))
  for (const [i, row] of data
    .slice(offset)
    .split('\n')
    .slice(3, 12)
    .entries()) {
    assert.ok(data.slice(Number(row.slice(0, 10))).startsWith(i + 1 + ' 0 obj'))
  }
})
test('unsupported and invalid selections fail visibly', () => {
  for (const hash of [
    '#quote?v=2',
    '#quote?children=4',
    '#quote?v=1&room=unexpected',
    '#quote?v=1&adults=0',
    '#quote?v=1&children=5',
    '#quote?v=1&adults=1&adults=4',
    '#quote?v=1&total=1',
    '#quote?v=1&guide=yes',
  ]) {
    const state = readSelection(hash)
    assert.ok(state.warning)
    assert.deepEqual(state.selection, defaults)
  }
})
test('validity follows Pakistan time even abroad', () => {
  const before = calculate(defaults, Date.parse('2027-08-15T18:59:59Z'))
  const after = calculate(defaults, Date.parse('2027-08-15T19:00:00Z'))
  assert.equal(before.expired, false)
  assert.equal(after.expired, true)
  assert.match(draft(after, '#quote'), /Expired/)
})
