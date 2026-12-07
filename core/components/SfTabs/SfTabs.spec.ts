import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import SfTabs from './SfTabs.vue'

const wrappers: ReturnType<typeof mount>[] = []

function render(component: any, options: any = {}) {
  const wrapper = mount(component, { attachTo: document.body, ...options })
  wrappers.push(wrapper)
  return wrapper
}

async function flushUi() {
  await nextTick()
  await nextTick()
}

afterEach(() => {
  wrappers.splice(0).forEach(w => w.unmount())
  document.body.innerHTML = ''
})

describe('SfTabs V2 Reka UI mold contract (jsdom)', () => {
  it('supports automatic activation, ArrowRight/ArrowLeft/Home/End navigation skipping disabled items, and ARIA wiring', async () => {
    const Host = defineComponent({
      components: { SfTabs },
      setup() {
        const current = ref('focus')
        const items = [
          { value: 'focus', label: '专注' },
          { value: 'locked', label: '锁定项', disabled: true },
          { value: 'rest', label: '休息' },
          { value: 'summary', label: '复盘' }
        ]
        return { current, items }
      },
      template: `
        <SfTabs v-model="current" label="学习阶段" :items="items">
          <template #focus>专注面板内容</template>
          <template #locked>锁定内容</template>
          <template #rest>休息面板内容</template>
          <template #summary>复盘面板内容</template>
        </SfTabs>
      `
    })

    const wrapper = render(Host)
    await flushUi()

    expect(wrapper.get('[data-sf-component="tabs"]').attributes('data-sf-part')).toBe('root')
    const list = wrapper.get('[role="tablist"]')
    expect(list.attributes('aria-label')).toBe('学习阶段')

    const triggers = wrapper.findAll('[role="tab"]')
    expect(triggers).toHaveLength(4)
    expect(triggers[0].attributes('aria-selected')).toBe('true')
    expect(triggers[0].attributes('data-sf-state')).toBe('active')
    expect(triggers[1].attributes('disabled')).toBeDefined()
    expect(triggers[1].attributes('data-sf-state')).toBe('disabled')

    // Move right from focus -> skips locked -> activates rest
    ;(triggers[0].element as HTMLButtonElement).focus()
    await triggers[0].trigger('keydown', { key: 'ArrowRight' })
    await flushUi()
    expect((wrapper.vm as any).current).toBe('rest')
    expect(triggers[2].attributes('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(triggers[2].element)

    // Move End -> summary
    await triggers[2].trigger('keydown', { key: 'End' })
    await flushUi()
    expect((wrapper.vm as any).current).toBe('summary')
    expect(triggers[3].attributes('aria-selected')).toBe('true')

    // Wrap ArrowRight -> focus
    await triggers[3].trigger('keydown', { key: 'ArrowRight' })
    await flushUi()
    expect((wrapper.vm as any).current).toBe('focus')
    expect(triggers[0].attributes('aria-selected')).toBe('true')

    // ArrowLeft from focus -> wraps to summary
    await triggers[0].trigger('keydown', { key: 'ArrowLeft' })
    await flushUi()
    expect((wrapper.vm as any).current).toBe('summary')

    // Home -> focus
    await triggers[3].trigger('keydown', { key: 'Home' })
    await flushUi()
    expect((wrapper.vm as any).current).toBe('focus')
  })

  it('falls back to first enabled item on empty/invalid value and selects nothing when all items are disabled', async () => {
    const fallbackWrapper = render(SfTabs, {
      props: {
        label: '回落测试',
        modelValue: 'nonexistent',
        items: [
          { value: 'x', label: '禁用', disabled: true },
          { value: 'y', label: '首个可用' }
        ]
      },
      slots: {
        y: '可用内容'
      }
    })
    await flushUi()
    const triggers = fallbackWrapper.findAll('[role="tab"]')
    expect(triggers[1].attributes('aria-selected')).toBe('true')
    expect(triggers[1].attributes('data-sf-state')).toBe('active')

    const allDisabledWrapper = render(SfTabs, {
      props: {
        label: '全禁用测试',
        modelValue: 'x',
        items: [
          { value: 'x', label: '禁用一', disabled: true },
          { value: 'y', label: '禁用二', disabled: true }
        ]
      }
    })
    await flushUi()
    expect(allDisabledWrapper.find('[role="tab"][aria-selected="true"]').exists()).toBe(false)
    expect(allDisabledWrapper.find('[role="tab"][tabindex="0"]').exists()).toBe(false)
    expect(allDisabledWrapper.get('[data-sf-component="tabs"]').attributes('data-sf-state')).toBe('disabled')
  })
})
