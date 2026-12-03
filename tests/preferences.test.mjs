import test from 'node:test'
import assert from 'node:assert/strict'
import { restorePreferences, createPreferenceRecord } from '../apps/gallery/preferences.mjs'
test('corrupted or unavailable browser storage does not lose access to the board', () => {
  for (const value of ['{broken', 'null', '[]', '"string"']) assert.deepEqual(restorePreferences({getItem:()=>value}), {})
  assert.deepEqual(restorePreferences({getItem:()=>{throw Error('storage blocked')}}), {})
})
test('only known candidates and rating values are restored', () => {
  const data = restorePreferences({getItem:()=>JSON.stringify({meadow:'喜欢',minimal:'一般',cyber:'不喜欢',unknown:'喜欢',rpg:'Stable'})})
  assert.deepEqual(data, {meadow:'喜欢',minimal:'一般',cyber:'不喜欢'})
})
test('rating and exporting cannot silently approve the production direction', () => {
  const record = createPreferenceRecord({meadow:'喜欢'}, 'meadow', '减少装饰')
  assert.equal(record.directionConfirmed, false)
  assert.equal(record.favorite,'meadow')
  assert.match(record.confirmationRequired,/明确确认/)
})
