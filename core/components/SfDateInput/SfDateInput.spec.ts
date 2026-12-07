import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SfDateInput from './SfDateInput.vue'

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

describe('SfDateInput V2 native mold contract (jsdom)', () => {
  it('renders native date input, passes min/max/name/required, binds YYYY-MM-DD and empty string', async () => {
    const wrapper = render(SfDateInput, {
      props: {
        label: '截止日期',
        modelValue: '2026-12-07',
        name: 'dueDate',
        min: '2026-01-01',
        max: '2026-12-31',
        help: '使用系统原生日期选择器',
        required: true
      }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('date-input')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('idle')

    const input = wrapper.get('input[data-sf-part="control"]')
    expect(input.attributes('type')).toBe('date')
    expect(input.attributes('name')).toBe('dueDate')
    expect(input.attributes('min')).toBe('2026-01-01')
    expect(input.attributes('max')).toBe('2026-12-31')
    expect(input.attributes('required')).toBeDefined()
    expect(wrapper.get('label[data-sf-part="label"]').attributes('for')).toBe(input.attributes('id'))

    await input.setValue('2026-12-15')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-15'])

    await input.setValue('')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
  })

  it('exposes invalid/disabled states, alert error binding, and multi-root unique IDs', () => {
    const Host = defineComponent({
      components: { SfDateInput },
      template: `
        <div>
          <SfDateInput label="开始日期" error="日期不能晚于截止日期" />
          <SfDateInput label="归档日期" disabled />
        </div>
      `
    })

    const wrapper = render(Host)
    const roots = wrapper.findAll('[data-sf-component="date-input"]')
    const inputs = wrapper.findAll('input[type="date"]')
    expect(inputs[0].attributes('id')).not.toBe(inputs[1].attributes('id'))
    expect(roots[0].attributes('data-sf-state')).toBe('invalid')
    expect(inputs[0].attributes('aria-invalid')).toBe('true')
    expect(document.getElementById(inputs[0].attributes('aria-describedby')!)).not.toBeNull()
    expect(roots[1].attributes('data-sf-state')).toBe('disabled')
    expect(inputs[1].attributes('disabled')).toBeDefined()
  })
})
