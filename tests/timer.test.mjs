import test from 'node:test'
import assert from 'node:assert/strict'
import { createTimer, startTimer, pauseTimer, tickTimer, resetTimer, remainingAt } from '../examples/pomodoro/core/timer.mjs'
test('deadline-based timer remains accurate after skipped ticks or a background tab', () => {
  const timer=startTimer(createTimer(1500),1000)
  assert.equal(remainingAt(timer,61000),1440)
  assert.equal(tickTimer(timer,1501000).status,'finished')
})
test('pause and resume preserve actual remaining time instead of resetting duration', () => {
  const paused=pauseTimer(startTimer(createTimer(60),1000),20500)
  assert.equal(paused.remaining,41); assert.equal(paused.deadline,null)
  const resumed=startTimer(paused,100000)
  assert.equal(remainingAt(resumed,110000),31)
})
test('start is idempotent while running and cannot extend the deadline', () => {
  const timer=startTimer(createTimer(60),0)
  assert.equal(startTimer(timer,10000),timer)
})
test('completion is terminal until explicitly restarted and occurs only once', () => {
  const complete=tickTimer(startTimer(createTimer(5),0),5000)
  assert.equal(complete.status,'finished'); assert.equal(complete.remaining,0)
  assert.equal(tickTimer(complete,20000),complete)
  assert.equal(startTimer(complete,20000).deadline,25000)
})
test('pausing after the deadline preserves completion', () => {
  assert.equal(pauseTimer(startTimer(createTimer(1),0),1500).status,'finished')
})
test('switching to a rest duration resets all running state', () => {
  assert.deepEqual(resetTimer(startTimer(createTimer(1500),0),300),createTimer(300))
})
test('invalid duration is rejected rather than producing a broken clock', () => {
  for(const seconds of [0,-1,NaN,Infinity]) assert.throws(()=>createTimer(seconds),RangeError)
})
