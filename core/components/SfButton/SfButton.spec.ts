import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SfButton from './SfButton.vue'

describe('SfButton V2 mold contract (jsdom, not browser visual acceptance)', () => {
  it('renders native button semantics with default variant, size, type, and anatomy hooks', () => {
    const wrapper = mount(SfButton, { slots: { default: '开始专注' } })
    const btn = wrapper.get('button')

    expect(btn.attributes('type')).toBe('button')
    expect(btn.attributes('data-sf-component')).toBe('button')
    expect(btn.attributes('data-sf-part')).toBe('root')
    expect(btn.attributes('data-sf-variant')).toBe('primary')
    expect(btn.attributes('data-sf-size')).toBe('medium')
    expect(btn.attributes('data-sf-state')).toBe('idle')
    expect(btn.attributes('disabled')).toBeUndefined()
    expect(btn.attributes('aria-busy')).toBeUndefined()
    expect(btn.get('[data-sf-part="label"]').text()).toBe('开始专注')
    expect(btn.find('[data-sf-part="busy"]').exists()).toBe(false)
  })

  it('supports all variants, sizes, and native button types', async () => {
    const wrapper = mount(SfButton, {
      props: { variant: 'danger', size: 'large', type: 'submit' },
      slots: { default: '删除记录' }
    })
    const btn = wrapper.get('button')
    expect(btn.attributes('data-sf-variant')).toBe('danger')
    expect(btn.attributes('data-sf-size')).toBe('large')
    expect(btn.attributes('type')).toBe('submit')

    await wrapper.setProps({ variant: 'secondary', size: 'small' })
    expect(btn.attributes('data-sf-variant')).toBe('secondary')
    expect(btn.attributes('data-sf-size')).toBe('small')

    await wrapper.setProps({ variant: 'quiet' })
    expect(btn.attributes('data-sf-variant')).toBe('quiet')
  })

  it('emits click when idle and suppresses clicks when disabled or loading', async () => {
    const wrapper = mount(SfButton, { slots: { default: '保存' } })
    const btn = wrapper.get('button')

    await btn.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)

    await wrapper.setProps({ disabled: true })
    expect(btn.attributes('data-sf-state')).toBe('disabled')
    expect((btn.element as HTMLButtonElement).disabled).toBe(true)
    ;(btn.element as HTMLButtonElement).click()
    expect(wrapper.emitted('click')).toHaveLength(1)

    await wrapper.setProps({ disabled: false, loading: true })
    expect(btn.attributes('data-sf-state')).toBe('loading')
    expect(btn.attributes('aria-busy')).toBe('true')
    expect((btn.element as HTMLButtonElement).disabled).toBe(true)
    expect(btn.find('[data-sf-part="busy"]').exists()).toBe(true)
    ;(btn.element as HTMLButtonElement).click()
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('forwards native accessibility attributes onto the underlying button element', () => {
    const wrapper = mount(SfButton, {
      attrs: { 'aria-label': '关闭对话框', id: 'close-btn' },
      slots: { default: '×' }
    })
    const btn = wrapper.get('button')
    expect(btn.attributes('aria-label')).toBe('关闭对话框')
    expect(btn.attributes('id')).toBe('close-btn')
  })
})
