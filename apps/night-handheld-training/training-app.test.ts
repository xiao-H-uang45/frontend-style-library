import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TrainingApp from './TrainingApp.vue'
import { localDay, STORAGE_PREFIX } from './training'

describe('training record app', () => {
  let app: ReturnType<typeof mount>
  const storageKey = () => STORAGE_PREFIX + localDay(new Date())
  const selectActivity = (value: string) => app.get('select').setValue(value)
  const fillDuration = (value: string) => app.get('input').setValue(value)
  const submitTraining = () => app.get('form').trigger('submit')

  beforeEach(() => {
    localStorage.clear()
    app = mount(TrainingApp, { attachTo: document.body })
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('uses the shared console markings and keeps decorative controls out of the focus order', () => {
    const frame = app.get('.nh-frame')
    expect(frame.get('.nh-marking').text()).toContain('POCKET COLOR')
    expect(frame.get('.nh-power').text()).toContain('ON')
    expect(frame.get('.nh-footer').attributes('aria-hidden')).toBe('true')
    expect(frame.findAll('.nh-controls .nh-key')).toHaveLength(2)
    expect(frame.find('.nh-controls button, .nh-controls [tabindex]').exists()).toBe(false)
  })

  it('shows the empty state and focuses an invalid field', async () => {
    expect(app.text()).toContain('今天还没有训练记录。')
    expect(app.get('select option[value=""]').attributes('disabled')).toBeDefined()
    expect(app.get('progress').element.value).toBe(0)

    await submitTraining()
    expect(app.get('select').attributes('aria-invalid')).toBe('true')
    expect(app.get('input').attributes('aria-invalid')).toBe('true')
    expect(document.activeElement).toEqual(app.get('select').element)

    await selectActivity('stretch')
    expect(app.get('select').attributes('aria-invalid')).toBeUndefined()
    expect(app.get('select option[value="stretch"]').text()).toBe('全身拉伸与关节活动放松练习')
    await submitTraining()
    expect(document.activeElement).toEqual(app.get('input').element)
    expect(localStorage.getItem(storageKey())).toBeNull()
  })

  it.each(['abc', '2.5', '0', '-1', '181'])('rejects invalid minutes %s without changing progress', async (value) => {
    await selectActivity('walk')
    await fillDuration(value)
    await submitTraining()

    expect(app.get('input').attributes('aria-invalid')).toBe('true')
    expect(app.get('progress').element.value).toBe(0)
    expect(localStorage.getItem(storageKey())).toBeNull()
    expect(app.find('.nh-milestone').exists()).toBe(false)
  })

  it('adds records, reaches the milestone, and restores data on remount', async () => {
    await selectActivity('stretch')
    await fillDuration('12')
    await submitTraining()
    expect(app.get('progress').element.value).toBe(12)
    expect(app.text()).toContain('全身拉伸与关节活动放松练习')
    expect(app.text()).toContain('距离达标还差 18 分钟')
    expect(app.find('.nh-milestone').exists()).toBe(false)

    await selectActivity('run')
    await fillDuration('18')
    await submitTraining()
    expect(app.get('progress').element.value).toBe(30)
    expect(app.get('.nh-milestone').text()).toContain('达成今日训练目标')

    await fillDuration('2')
    await submitTraining()
    expect(app.get('progress').element.value).toBe(30)
    expect(app.get('.nh-milestone').text()).toContain('已完成 32 分钟训练。')

    app.unmount()
    app = mount(TrainingApp, { attachTo: document.body })
    await app.vm.$nextTick()
    expect(app.findAll('.training-log li').map((item) => item.text())).toEqual([
      '全身拉伸与关节活动放松练习12 分钟', '轻松慢跑18 分钟', '轻松慢跑2 分钟',
    ])
    expect(app.get('progress').element.value).toBe(30)
    expect(app.get('.nh-milestone').text()).toContain('已完成 32 分钟训练。')
  })

  it('keeps the unsaved input and allows retrying when storage fails', async () => {
    await selectActivity('walk')
    await fillDuration('12')
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    await submitTraining()
    expect(app.get('.storage-error').text()).toContain('训练尚未保存')
    expect(app.get('input').element.value).toBe('12')
    expect(app.get('progress').element.value).toBe(0)

    await submitTraining()
    expect(app.find('.storage-error').exists()).toBe(false)
    expect(app.get('input').element.value).toBe('')
    expect(app.get('progress').element.value).toBe(12)
    expect(write).toHaveBeenCalledTimes(2)
  })
})
