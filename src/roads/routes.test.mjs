import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { extraChapter, extraRoute, extraSights } from './routes.js'
import photos from '../sights/photos.json' with { type: 'json' }
import { aliases } from '../planning/language.js'
import places from '../catalog/places.json' with { type: 'json' }
for (const [key, km] of [
  ['skardu', 31.9],
  ['swat', 36.2],
  ['muzaffarabad', 22],
]) {
  test(
    key + ' road stays inside its local terrain and reaches both sights',
    () => {
      const route = extraRoute(extraChapter(key))
      assert.ok(Math.abs(route.km - km) < 0.1)
      assert.ok(route.path.every((pair) => pair.every((x) => x >= 0 && x <= 1)))
      assert.equal(
        statSync('public/regions/' + route.region + '.bin').size,
        101 * 101 * Int16Array.BYTES_PER_ELEMENT,
      )
      const [mid, end] = extraSights(route)
      assert.ok(mid.p > 0 && mid.p < 1 && route.fractions.includes(mid.p))
      assert.equal(end.p, 1)
      assert.ok(mid.photo && end.photo)
    },
  )
}
test('gallery has local photos and creator, source and licence links', () => {
  assert.ok(Object.keys(photos).length >= 35)
  for (const [key, img] of Object.entries(photos)) {
    assert.ok(statSync('public/gallery/' + key + '.jpg').size > 1024)
    assert.ok(
      img.credit &&
        img.source.startsWith('https://') &&
        img.licenseUrl.startsWith('https://creativecommons.org/'),
    )
  }
})
test('all destinations have an Urdu search alias', () => {
  assert.deepEqual(Object.keys(aliases).sort(), Object.keys(places).sort())
  assert.ok(
    Object.values(aliases).every((name) => /\p{Script=Arabic}/u.test(name)),
  )
})
