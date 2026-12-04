import assert from 'node:assert/strict'
import test from 'node:test'
import {
  loadTraining, localDay, MAX_DURATION, saveTraining, STORAGE_PREFIX, summarizeTraining, validateTraining,
} from './training.ts'

function makeStorage() {
  const data = new Map()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  }
}

test('only allows known activities and whole minutes within the per-record bounds', () => {
  assert.equal(validateTraining('none', '30').errors.activity, '请选择训练项目。')
  for (const input of ['', ' ', 'abc', '1e2', '2.5', '10分钟', '0', '-1', '181', '9999999999999999999']) {
    assert.ok(validateTraining('walk', input).errors.minutes, input)
  }
  assert.deepEqual(validateTraining('walk', ' 1 ').entry, { activity: 'walk', minutes: 1 })
  assert.deepEqual(validateTraining('run', String(MAX_DURATION)).entry, { activity: 'run', minutes: MAX_DURATION })
})

test('summarizes elapsed minutes before, at and beyond the daily target', () => {
  assert.deepEqual(summarizeTraining([]), { total: 0, remaining: 30, reached: false })
  assert.deepEqual(summarizeTraining([{ activity: 'walk', minutes: 12 }]), { total: 12, remaining: 18, reached: false })
  assert.deepEqual(summarizeTraining([{ activity: 'walk', minutes: 30 }]), { total: 30, remaining: 0, reached: true })
  assert.deepEqual(summarizeTraining([{ activity: 'walk', minutes: 35 }]), { total: 35, remaining: 0, reached: true })
})

test('appends records to their local date and leaves the next day empty', () => {
  const storage = makeStorage()
  const today = localDay(new Date(2026, 11, 5, 23, 59))
  const tomorrow = localDay(new Date(2026, 11, 6))
  const first = { activity: 'walk', minutes: 12 }
  const second = { activity: 'run', minutes: 18 }

  assert.equal(today, '2026-12-05')
  assert.equal(tomorrow, '2026-12-06')
  assert.deepEqual(saveTraining(storage, today, first), [first])
  assert.deepEqual(saveTraining(storage, today, second), [first, second])
  assert.deepEqual(loadTraining(storage, today), [first, second])
  assert.deepEqual(loadTraining(storage, tomorrow), [])
})

test('ignores malformed persisted data and retains valid records', () => {
  const storage = makeStorage()
  const day = '2026-12-05'
  const key = STORAGE_PREFIX + day
  const valid = { activity: 'run', minutes: 18 }

  storage.setItem(key, '{')
  assert.deepEqual(loadTraining(storage, day), [])
  storage.setItem(key, JSON.stringify([valid, null, { activity: 'unknown', minutes: 5 }, { activity: 'run', minutes: 0 }]))
  assert.deepEqual(loadTraining(storage, day), [valid])
})
