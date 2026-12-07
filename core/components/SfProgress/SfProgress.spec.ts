import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SfProgress from './SfProgress.vue'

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

describe('SfProgress V2 native mold contract (jsdom)', () => {
  it('clamps finite values to 0..max, exposes anatomy parts, and wires progressbar ARIA', async () => {
    const wrapper = render(SfProgress, {
      props: { label: '今日阅读进度', value: 150, max: 100 }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('progress')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('completed')

    const track = wrapper.get('[data-sf-part="track"]')
    const fill = wrapper.get('[data-sf-part="fill"]')
    const label = wrapper.get('[data-sf-part="label"]')
    expect(track.attributes('role')).toBe('progressbar')
    expect(track.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(track.attributes('aria-valuemin')).toBe('0')
    expect(track.attributes('aria-valuemax')).toBe('100')
    expect(track.attributes('aria-valuenow')).toBe('100')
    expect(wrapper.get('[data-sf-part="value"]').text()).toBe('100%')
    expect(fill.attributes('style')).toContain('width: 100%')

    await wrapper.setProps({ value: -5 })
    expect(track.attributes('aria-valuenow')).toBe('0')
    expect(wrapper.attributes('data-sf-state')).toBe('idle')
    expect(wrapper.get('[data-sf-part="value"]').text()).toBe('0%')

    await wrapper.setProps({ value: Number.NaN, max: 0 })
    expect(track.attributes('aria-valuemax')).toBe('100')
    expect(track.attributes('aria-valuenow')).toBe('0')
  })

  it('treats undefined value as indeterminate loading state and respects showValue=false', async () => {
    const wrapper = render(SfProgress, {
      props: { label: '同步中', showValue: true }
    })

    expect(wrapper.attributes('data-sf-state')).toBe('loading')
    const track = wrapper.get('[data-sf-part="track"]')
    expect(track.attributes('aria-valuenow')).toBeUndefined()
    expect(wrapper.get('[data-sf-part="value"]').text()).toBe('进行中')

    await wrapper.setProps({ showValue: false })
    expect(wrapper.find('[data-sf-part="value"]').exists()).toBe(false)
  })
})
