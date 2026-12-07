import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SfTimerDisplay from './SfTimerDisplay.vue'

const wrappers: ReturnType<typeof mount>[] = []

function render(component: any, options: any = {}) {
  const wrapper = mount(component, { attachTo: document.body, ...options })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach(w => w.unmount())
  document.body.innerHTML = ''
})

describe('SfTimerDisplay V2 native block contract (jsdom)', () => {
  it('formats remainingSeconds, emits start/pause/reset without owning a clock, and renders caption slot', async () => {
    const wrapper = render(SfTimerDisplay, {
      props: { remainingSeconds: 61, running: false },
      slots: { caption: '当前第 1 轮 · 业务层驱动计时' }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('timer-display')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('paused')
    expect(wrapper.get('[data-sf-part="digits"]').attributes('role')).toBe('timer')
    expect(wrapper.get('[data-sf-part="digits"]').text()).toBe('01:01')
    expect(wrapper.get('[data-sf-part="caption"]').text()).toContain('业务层驱动计时')

    const buttons = wrapper.findAll('[data-sf-component="button"]')
    expect(buttons).toHaveLength(2)
    await buttons[0].trigger('click')
    expect(wrapper.emitted('start')).toHaveLength(1)

    await wrapper.setProps({ running: true })
    expect(wrapper.attributes('data-sf-state')).toBe('running')
    expect(buttons[0].text()).toBe('暂停')
    await buttons[0].trigger('click')
    expect(wrapper.emitted('pause')).toHaveLength(1)

    await buttons[1].trigger('click')
    expect(wrapper.emitted('reset')).toHaveLength(1)
    expect(wrapper.get('[data-sf-part="digits"]').text()).toBe('01:01')
  })

  it('safely clamps negative/NaN durations and respects disabled state', async () => {
    const wrapper = render(SfTimerDisplay, {
      props: { remainingSeconds: -10 }
    })
    expect(wrapper.get('[data-sf-part="digits"]').text()).toBe('00:00')
    expect(wrapper.attributes('data-sf-state')).toBe('completed')

    await wrapper.setProps({ remainingSeconds: Number.NaN, disabled: true })
    expect(wrapper.get('[data-sf-part="digits"]').text()).toBe('00:00')
    expect(wrapper.attributes('data-sf-state')).toBe('disabled')
    const buttons = wrapper.findAll('button')
    expect(buttons.every(b => (b.element as HTMLButtonElement).disabled)).toBe(true)
  })
})
