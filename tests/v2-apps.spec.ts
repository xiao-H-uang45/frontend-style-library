import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  countTodayCompleted,
  createCompletedRecord,
  createDefaultState,
  filterPomodoroRecords,
  loadPomodoroState,
  savePomodoroState,
  STORAGE_KEY,
  summarizeRecords,
  validateSettingsDraft
} from '../examples-v2/pomodoro-v2/src/logic.ts'
import PomodoroApp from '../examples-v2/pomodoro-v2/src/App.vue'
import {
  computeBatchCheckState,
  computeCompletionPercent,
  computeReadingMilestone,
  createDefaultReadingTasks,
  createReadingTask,
  filterReadingTasks,
  loadReadingTasks,
  READING_STORAGE_KEY,
  saveReadingTasks,
  validateNewReadingTask
} from '../examples-v2/reading-v2/src/logic.ts'
import ReadingApp from '../examples-v2/reading-v2/src/App.vue'

function createMemoryStorage() {
  const store = new Map<string, string>()
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    }
  }
}

describe('Business App A: examples-v2/pomodoro-v2 logic and UI', () => {
  it('validates settings draft, filters records by date range and category, and persists state', () => {
    expect(validateSettingsDraft({ taskName: ' ', focusMinutes: 25 }).ok).toBe(false)
    expect(validateSettingsDraft({ taskName: '写文档', focusMinutes: 25 }).ok).toBe(true)

    const initial = createDefaultState()
    expect(countTodayCompleted(initial.records, '2026-12-07')).toBe(2)

    const onlyTodayDeep = filterPomodoroRecords(initial.records, {
      startDate: '2026-12-07',
      endDate: '2026-12-07',
      category: 'deep-work'
    })
    expect(onlyTodayDeep.length).toBe(1)
    expect(summarizeRecords(onlyTodayDeep)).toEqual({ count: 1, totalMinutes: 25 })

    const added = createCompletedRecord(initial.settings, {
      id: 'new-1',
      date: '2026-12-07',
      completedAt: '15:00'
    })
    const updated = { ...initial, records: [added, ...initial.records] }
    const mem = createMemoryStorage()
    savePomodoroState(updated, mem)
    expect(mem.getItem(STORAGE_KEY)).toBeTruthy()
    const reloaded = loadPomodoroState(mem)
    expect(reloaded.records[0].id).toBe('new-1')
    expect(countTodayCompleted(reloaded.records, '2026-12-07')).toBe(3)
  })

  it('switches 5s preset and resets timer through SfTimerDisplay', async () => {
    const wrapper = mount(PomodoroApp)
    expect(wrapper.find('[data-sf-component="timer-display"]').text()).toContain('25:00')
    await wrapper.find('[data-pomo-preset-5s]').trigger('click')
    expect(wrapper.find('[data-sf-component="timer-display"]').text()).toContain('00:05')
    await wrapper.find('[data-pomo-preset-25m]').trigger('click')
    expect(wrapper.find('[data-sf-component="timer-display"]').text()).toContain('25:00')
    wrapper.unmount()
  })
})

describe('Business App B: examples-v2/reading-v2 logic and UI', () => {
  it('computes batch indeterminate state, completion percent, milestone text, filtering, and persistence', () => {
    const tasks = createDefaultReadingTasks()
    expect(computeBatchCheckState(tasks)).toEqual({ checked: false, indeterminate: true })
    expect(computeCompletionPercent(tasks)).toBe(50)
    expect(computeReadingMilestone(tasks).title).toContain('夜读过半')

    const allDone = tasks.map(t => ({ ...t, done: true }))
    expect(computeBatchCheckState(allDone)).toEqual({ checked: true, indeterminate: false })
    expect(computeCompletionPercent(allDone)).toBe(100)
    expect(computeReadingMilestone(allDone).title).toContain('全书单通关')

    expect(validateNewReadingTask({ title: '', targetDate: '2026-12-07' }).ok).toBe(false)
    expect(validateNewReadingTask({ title: '《代码整洁之道》第 1 章', targetDate: '2026-12-10' }).ok).toBe(true)

    const added = createReadingTask({
      id: 'read-extra',
      title: '《前端工程化实践》第 6 章',
      targetDate: '2026-12-07',
      priority: 'high'
    })
    const combined = [added, ...tasks]
    const pendingHigh = filterReadingTasks(combined, {
      status: 'pending',
      priority: 'high',
      targetDate: '2026-12-07'
    })
    expect(pendingHigh.map(t => t.id)).toEqual(['read-extra'])

    const mem = createMemoryStorage()
    saveReadingTasks(combined, mem)
    expect(mem.getItem(READING_STORAGE_KEY)).toBeTruthy()
    expect(loadReadingTasks(mem).length).toBe(5)
  })

  it('mounts inside NightHandheldFrame with NightMilestone and updates batch completion state', async () => {
    const wrapper = mount(ReadingApp)
    expect(wrapper.find('[data-sf-component="night-handheld-frame"]').exists()).toBe(true)
    expect(wrapper.find('[data-sf-component="night-milestone"]').text()).toContain('夜读过半')
    const batchInput = wrapper.find('[data-read-batch-checkbox] input[type="checkbox"]')
    expect((batchInput.element as HTMLInputElement).indeterminate).toBe(true)
    await batchInput.setValue(true)
    expect(wrapper.find('[data-sf-component="night-milestone"]').text()).toContain('全书单通关')
    wrapper.unmount()
  })
})
