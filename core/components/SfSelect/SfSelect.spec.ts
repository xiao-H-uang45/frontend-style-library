import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SfSelect from './SfSelect.vue'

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

describe('SfSelect V2 native mold contract (jsdom)', () => {
  it('renders native select with placeholder, disabled options, centered chevron part, and v-model updates', async () => {
    const wrapper = render(SfSelect, {
      props: {
        label: '专注模式',
        placeholder: '请选择节奏',
        options: [
          { value: 'focus', label: '标准 25 分钟' },
          { value: 'deep', label: '深度 45 分钟', disabled: true },
          { value: 'break', label: '短休 5 分钟' }
        ]
      }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('select')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('idle')

    const select = wrapper.get('select[data-sf-part="control"]')
    const chevron = wrapper.get('svg[data-sf-part="chevron"]')
    expect(chevron.attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('[data-sf-part="wrap"]').element.contains(select.element)).toBe(true)
    expect(wrapper.get('[data-sf-part="wrap"]').element.contains(chevron.element)).toBe(true)

    const options = wrapper.findAll('option')
    expect(options).toHaveLength(4)
    expect((options[0].element as HTMLOptionElement).disabled).toBe(true)
    expect((options[2].element as HTMLOptionElement).disabled).toBe(true)

    await select.setValue('break')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['break'])
  })

  it('wires error/disabled states, ARIA attributes, and unique IDs', () => {
    const Host = defineComponent({
      components: { SfSelect },
      template: `
        <div>
          <SfSelect label="分类" :options="[{ value: 'a', label: '阅读' }]" error="必须选择一个分类" />
          <SfSelect label="归档" :options="[{ value: 'b', label: '已完成' }]" disabled />
        </div>
      `
    })

    const wrapper = render(Host)
    const roots = wrapper.findAll('[data-sf-component="select"]')
    const selects = wrapper.findAll('select')
    expect(selects[0].attributes('id')).not.toBe(selects[1].attributes('id'))
    expect(roots[0].attributes('data-sf-state')).toBe('invalid')
    expect(selects[0].attributes('aria-invalid')).toBe('true')
    expect(document.getElementById(selects[0].attributes('aria-describedby')!)).not.toBeNull()
    expect(roots[1].attributes('data-sf-state')).toBe('disabled')
    expect(selects[1].attributes('disabled')).toBeDefined()
  })
})
