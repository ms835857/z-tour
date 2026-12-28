import test from 'node:test'
import assert from 'node:assert/strict'
import { parseDrafts, validate, mergeDrafts, newId, snapshot, readDrafts, saveDrafts } from './drafts.js'

const valid = {
  id: newId(),
  agentName: 'Sample Operator',
  packageName: 'Kaghan',
  priceValue: 15000,
  duration: '3 Days',
  groupSize: '2-8 people',
  description: 'Test package',
  destinationId: 'naran_kaghan',
  stops: ['islamabad', 'naran_kaghan', 'islamabad'],
}
test('round trip excludes unsupported fields', () => {
  const raw = { ...valid, extra: 4 }
  assert.deepEqual(parseDrafts(JSON.stringify([raw])), [valid])
})
test('rejects invalid imports before saving', () => {
  for (const part of [
    { priceValue: -2 },
    { duration: '99 Days' },
    { groupSize: '9-1' },
    { id: 'external' },
    { stops: ['hunza', 'naran'] },
    { stops: ['naran_kaghan', 'naran_kaghan'] },
    { packageName: ' ' },
  ])
    assert.throws(() => validate({ ...valid, ...part }))
  assert.throws(() => parseDrafts(JSON.stringify([valid, valid])))
})
test('preserves originals when importing conflicting IDs', () => {
  const merged = mergeDrafts([valid], [valid, { ...valid, priceValue: 12000 }])
  assert.equal(merged.length, 2)
  assert.notEqual(merged[1].id, valid.id)
  assert.equal(merged[0].priceValue, 15000)
})

test('new, edit, delete, blocked storage and stale editing', () => {
  let stored = null
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => key === 'ztour.drafts' ? stored : null,
      setItem: (key, text) => { assert.equal(key, 'ztour.drafts'); stored = text }
    }
  })
  try {
    const created = saveDrafts([valid],snapshot().text)
    assert.deepEqual(readDrafts(), [valid])
    const edited = saveDrafts([{...valid,priceValue:17000}],created.text)
    assert.equal(readDrafts()[0].priceValue, 17000)
    assert.throws(()=>saveDrafts([],created.text))
    saveDrafts([],edited.text)
    assert.deepEqual(readDrafts(), [])
    stored='broken JSON'
    assert.ok(snapshot().error)
    assert.throws(()=>saveDrafts([],snapshot().text))
    assert.equal(stored,'broken JSON')
  } finally {
    if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
  }
})

test('link snapshots survive copy and reject malformed user input', async () => {
 const {draftHash,fromLink}=await import('./drafts.js')
 const hash=draftHash({...valid,description:'AT&T / گلمت #2',secret:'private'})
 assert.equal(fromLink(hash).description,'AT&T / گلمت #2')
 assert.ok(!hash.includes('private'))
 assert.equal(fromLink('#package?sample=%7B'),null)
 assert.equal(fromLink('#package?id=hnz-1'),null)
})
