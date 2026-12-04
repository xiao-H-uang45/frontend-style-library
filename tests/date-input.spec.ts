import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SfDateInput from '../styles/pixel-art/candidates/SfDateInput.vue'

describe('SfDateInput candidate', () => {
  it('preserves date-only strings and emits an explicit empty value', async () => {
    const wrapper = mount(SfDateInput, { props: { label: '到期日期', modelValue: '' } })
    const input = wrapper.get('input')
    await input.setValue('2028-02-29')
    await input.setValue('')
    expect(wrapper.emitted('update:modelValue')).toEqual([['2028-02-29'], ['']])
    expect(input.attributes('type')).toBe('date')
  })

  it('associates its label, help and error, and renders invalid state', async () => {
    const wrapper = mount(SfDateInput, {
      props: { label: '到期日期', modelValue: '', id: 'due', help: '可选', error: '出错' },
    })
    expect(wrapper.get('label').attributes('for')).toBe('due')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('due-help due-error')
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('#due-error').attributes('role')).toBe('alert')
    await wrapper.setProps({ error: '' })
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('due-help')
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('forwards native form constraints and supports controlled updates', async () => {
    const wrapper = mount(SfDateInput, {
      props: {
        label: '到期日期', modelValue: '2026-12-11', name: 'due',
        min: '2026-12-01', max: '2026-12-31', required: true, disabled: true,
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes()).toMatchObject({
      name: 'due', min: '2026-12-01', max: '2026-12-31', required: '', disabled: '',
    })
    expect(input.element.value).toBe('2026-12-11')
    await wrapper.setProps({ modelValue: '' })
    expect(input.element.value).toBe('')
  })
})
