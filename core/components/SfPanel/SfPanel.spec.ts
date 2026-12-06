import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SfPanel from './SfPanel.vue'

describe('SfPanel V2 mold contract (jsdom, not browser visual acceptance)', () => {
  it('renders section landmark with aria-labelledby linked to its heading and all anatomy parts', () => {
    const wrapper = mount(SfPanel, {
      props: { title: '学习清单' },
      slots: {
        actions: '<button type="button">新增</button>',
        default: '<p>正文内容</p>',
        footer: '<span>共 3 项</span>'
      }
    })

    const root = wrapper.get('[data-sf-component="panel"][data-sf-part="root"]')
    expect(root.element.tagName).toBe('SECTION')

    const title = wrapper.get('[data-sf-part="title"]')
    expect(title.text()).toBe('学习清单')
    expect(title.attributes('id')).toBeTruthy()
    expect(root.attributes('aria-labelledby')).toBe(title.attributes('id'))

    expect(wrapper.find('[data-sf-part="header"]').exists()).toBe(true)
    expect(wrapper.get('[data-sf-part="actions"]').text()).toBe('新增')
    expect(wrapper.get('[data-sf-part="body"]').text()).toBe('正文内容')
    expect(wrapper.get('[data-sf-part="footer"]').text()).toBe('共 3 项')
  })

  it('supports article and div root tags and omits optional header/footer/aria-labelledby when absent', () => {
    const article = mount(SfPanel, {
      props: { as: 'article' },
      slots: { default: '仅正文' }
    })
    expect(article.element.tagName).toBe('ARTICLE')
    expect(article.attributes('aria-labelledby')).toBeUndefined()
    expect(article.find('[data-sf-part="header"]').exists()).toBe(false)
    expect(article.find('[data-sf-part="footer"]').exists()).toBe(false)

    const divPanel = mount(SfPanel, {
      props: { as: 'div', title: '分组卡片' },
      slots: { default: '卡片内容' }
    })
    expect(divPanel.element.tagName).toBe('DIV')
    expect(divPanel.attributes('aria-labelledby')).toBe(divPanel.get('[data-sf-part="title"]').attributes('id'))
  })

  it('generates unique heading IDs across multiple panel instances', () => {
    const Host = defineComponent({
      components: { SfPanel },
      template: '<div><SfPanel title="面板甲">A</SfPanel><SfPanel title="面板乙">B</SfPanel></div>'
    })
    const wrapper = mount(Host)
    const titles = wrapper.findAll('[data-sf-part="title"]')
    expect(titles).toHaveLength(2)
    expect(titles[0].attributes('id')).not.toBe(titles[1].attributes('id'))
  })
})
