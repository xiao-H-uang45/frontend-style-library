import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SfCheckbox from './SfCheckbox.vue'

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

describe('SfCheckbox V2 native mold contract (jsdom)', () => {
  it('exposes checked/unchecked/indeterminate/disabled states and clears indeterminate on user change', async () => {
    const wrapper = render(SfCheckbox, {
      props: {
        label: '全选待办',
        modelValue: false,
        indeterminate: true
      }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('checkbox')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('indeterminate')

    const input = wrapper.get('input[data-sf-part="control"]')
    expect((input.element as HTMLInputElement).indeterminate).toBe(true)
    expect(input.attributes('aria-checked')).toBe('mixed')

    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
    expect(wrapper.emitted('update:indeterminate')?.at(-1)).toEqual([false])

    await wrapper.setProps({ modelValue: true, indeterminate: false })
    expect(wrapper.attributes('data-sf-state')).toBe('checked')
    expect(input.attributes('aria-checked')).toBeUndefined()
    expect((input.element as HTMLInputElement).indeterminate).toBe(false)

    await wrapper.setProps({ modelValue: false, indeterminate: false })
    expect(wrapper.attributes('data-sf-state')).toBe('unchecked')

    await wrapper.setProps({ disabled: true })
    expect(wrapper.attributes('data-sf-state')).toBe('disabled')
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('generates unique multi-root-safe IDs across sibling instances', () => {
    const Host = defineComponent({
      components: { SfCheckbox },
      template: '<div><SfCheckbox label="选项一" /><SfCheckbox label="选项二" /></div>'
    })
    const inputs = render(Host).findAll('input[type="checkbox"]')
    expect(inputs[0].attributes('id')).not.toBe(inputs[1].attributes('id'))
  })
})
