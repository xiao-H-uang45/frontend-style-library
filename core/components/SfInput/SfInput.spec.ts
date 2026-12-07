import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SfInput from './SfInput.vue'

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

describe('SfInput V2 native mold contract (jsdom)', () => {
  it('binds v-model, label, help, error, aria-invalid, aria-describedby, and anatomy hooks', async () => {
    const wrapper = render(SfInput, {
      props: {
        label: '专注目标',
        help: '支持中文与空格输入',
        error: '目标不能为空',
        placeholder: '输入今日任务',
        required: true
      }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('input')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('invalid')

    const input = wrapper.get('input[data-sf-part="control"]')
    const label = wrapper.get('label[data-sf-part="label"]')
    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()

    const describedIds = (input.attributes('aria-describedby') || '').split(' ').filter(Boolean)
    expect(describedIds).toHaveLength(2)
    for (const id of describedIds) {
      expect(document.getElementById(id)).not.toBeNull()
    }
    expect(wrapper.get('[data-sf-part="error"]').attributes('role')).toBe('alert')

    await input.setValue('整理读书笔记')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['整理读书笔记'])
  })

  it('generates unique multi-root-safe IDs and exposes disabled/idle states and input types', () => {
    const Host = defineComponent({
      components: { SfInput },
      template: `
        <div>
          <SfInput label="邮箱" type="email" />
          <SfInput label="搜索" type="search" disabled />
        </div>
      `
    })

    const wrapper = render(Host)
    const roots = wrapper.findAll('[data-sf-component="input"]')
    const inputs = wrapper.findAll('input')
    expect(inputs[0].attributes('id')).not.toBe(inputs[1].attributes('id'))
    expect(inputs[0].attributes('type')).toBe('email')
    expect(roots[0].attributes('data-sf-state')).toBe('idle')
    expect(inputs[1].attributes('type')).toBe('search')
    expect(inputs[1].attributes('disabled')).toBeDefined()
    expect(roots[1].attributes('data-sf-state')).toBe('disabled')
  })
})
