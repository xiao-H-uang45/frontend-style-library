import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import NightHandheldFrame from './NightHandheldFrame.vue'

describe('NightHandheldFrame (V2 extension)', () => {
  it('renders required anatomy hooks, default hardware markings, and screen slot content', () => {
    const wrapper = mount(NightHandheldFrame, {
      props: { label: '夜读掌机测试机身' },
      slots: { default: '<p data-test="lcd">掌机屏内内容</p>' }
    })

    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.attributes('data-sf-component')).toBe('night-handheld-frame')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('aria-label')).toBe('夜读掌机测试机身')

    const marking = wrapper.find('[data-sf-part="marking"]')
    expect(marking.exists()).toBe(true)
    expect(marking.attributes('aria-hidden')).toBe('true')
    expect(marking.text()).toContain('POCKET COLOR')
    expect(wrapper.find('[data-sf-part="power"]').text()).toBe('● ON')

    const screen = wrapper.find('[data-sf-part="screen"]')
    expect(screen.exists()).toBe(true)
    expect(screen.find('[data-test="lcd"]').text()).toBe('掌机屏内内容')

    const footer = wrapper.find('[data-sf-part="footer"]')
    expect(footer.exists()).toBe(true)
    expect(footer.attributes('aria-hidden')).toBe('true')
    expect(footer.text()).toContain('READ / SAVE')
    expect(wrapper.find('[data-sf-part="controls"]').exists()).toBe(true)
    expect(wrapper.find('[data-sf-part="switch"]').exists()).toBe(true)
    expect(wrapper.findAll('[data-sf-part="key"]')).toHaveLength(2)
  })

  it('supports custom semantic container and custom marking/footer slots', () => {
    const wrapper = mount(NightHandheldFrame, {
      props: { as: 'article', brand: 'NIGHT DECK', statusText: '● READY', footerLabel: 'SYNC / LOG' },
      slots: {
        default: '<span>正文</span>'
      }
    })

    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(wrapper.find('[data-sf-part="marking"]').text()).toContain('NIGHT DECK')
    expect(wrapper.find('[data-sf-part="power"]').text()).toBe('● READY')
    expect(wrapper.find('[data-sf-part="footer"]').text()).toContain('SYNC / LOG')
  })
})
