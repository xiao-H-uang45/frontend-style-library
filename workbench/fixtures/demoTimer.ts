import { onBeforeUnmount, ref } from 'vue'

/**
 * Workbench-only demo timer driver for SfTimerDisplay.
 * Lives strictly in workbench/fixtures/ so core/blocks/SfTimerDisplay remains
 * pure presentation with zero internal clock, storage, or business rewards.
 */
export function useWorkbenchDemoTimer(initialSeconds = 1500) {
  const remainingSeconds = ref(initialSeconds)
  const running = ref(false)
  const defaultSeconds = ref(initialSeconds)
  let handle: ReturnType<typeof setInterval> | null = null

  function clearTicker() {
    if (handle !== null) {
      clearInterval(handle)
      handle = null
    }
  }

  function start() {
    if (running.value) return
    if (remainingSeconds.value <= 0) {
      remainingSeconds.value = defaultSeconds.value
    }
    running.value = true
    clearTicker()
    handle = setInterval(() => {
      if (remainingSeconds.value <= 1) {
        remainingSeconds.value = 0
        running.value = false
        clearTicker()
      } else {
        remainingSeconds.value -= 1
      }
    }, 1000)
  }

  function pause() {
    running.value = false
    clearTicker()
  }

  function reset(seconds?: number) {
    pause()
    if (typeof seconds === 'number' && Number.isFinite(seconds)) {
      defaultSeconds.value = Math.max(0, Math.floor(seconds))
    }
    remainingSeconds.value = defaultSeconds.value
  }

  onBeforeUnmount(() => {
    clearTicker()
  })

  return {
    remainingSeconds,
    running,
    start,
    pause,
    reset
  }
}
