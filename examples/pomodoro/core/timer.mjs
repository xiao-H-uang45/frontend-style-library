const duration = value => {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError('Duration must be a positive finite number of seconds')
  return Math.ceil(value)
}
export function createTimer(seconds) { const total = duration(seconds); return { duration: total, remaining: total, status: 'idle', deadline: null } }
export function remainingAt(timer, now) { return timer.status === 'running' ? Math.min(timer.duration, Math.max(0, Math.ceil((timer.deadline - now) / 1000))) : timer.remaining }
export function startTimer(timer, now) {
  if (timer.status === 'running') return timer
  const remaining = timer.status === 'finished' ? timer.duration : timer.remaining
  return { ...timer, remaining, status: 'running', deadline: now + remaining * 1000 }
}
export function tickTimer(timer, now) {
  if (timer.status !== 'running') return timer
  const remaining = remainingAt(timer, now)
  return { ...timer, remaining, status: remaining === 0 ? 'finished' : 'running', deadline: remaining === 0 ? null : timer.deadline }
}
export function pauseTimer(timer, now) {
  if (timer.status !== 'running') return timer
  const updated = tickTimer(timer, now)
  return { ...updated, status: updated.status === 'finished' ? 'finished' : 'paused', deadline: null }
}
export function resetTimer(timer, seconds = timer.duration) { return createTimer(seconds) }
