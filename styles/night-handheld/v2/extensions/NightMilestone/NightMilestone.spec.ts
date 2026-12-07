import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import NightMilestone from './NightMilestone.vue'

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

describe('NightMilestone V2 extension contract (jsdom)', () => {
  it('renders pure presentational milestone strip with anatomy hooks and decorative icon', () => {
    const wrapper = render(NightMilestone, {
      props: {
        title: '完成第 3 节夜读记录',
        description: '外层业务控制文案与徽章图标，组件本身零状态。'
      }
    })

    expect(wrapper.attributes('data-sf-component')).toBe('night-milestone')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('idle')
    expect(wrapper.get('[data-sf-part="icon"]').attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('[data-sf-part="icon"]').text()).toBe('✦')
    expect(wrapper.get('[data-sf-part="title"]').text()).toBe('完成第 3 节夜读记录')
    expect(wrapper.get('[data-sf-part="description"]').text()).toContain('组件本身零状态')
  })

  it('supports custom icon prop/slot, custom semantic tag, and omits description when absent', () => {
    const wrapper = render(NightMilestone, {
      props: {
        title: '章节归档',
        icon: '★',
        as: 'article'
      }
    })

    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(wrapper.get('[data-sf-part="icon"]').text()).toBe('★')
    expect(wrapper.find('[data-sf-part="description"]').exists()).toBe(false)
  })
})
