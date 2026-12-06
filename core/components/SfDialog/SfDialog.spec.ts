import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import SfDialog from './SfDialog.vue'
import SfButton from '../SfButton/SfButton.vue'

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

describe('SfDialog V2 Reka UI mold contract (jsdom, not browser visual acceptance)', () => {
  it('opens, wires ARIA title & description, renders all anatomy parts, and closes via close button', async () => {
    const Host = defineComponent({
      components: { SfDialog, SfButton },
      setup() {
        const open = ref(false)
        const closeCount = ref(0)
        return { open, closeCount }
      },
      template: `
        <div class="sf-theme sf-theme-pixel-art" data-sf-theme="pixel-art" data-sf-accent="tomato">
          <SfButton id="open-trigger" @click="open = true">打开弹窗</SfButton>
          <SfDialog
            v-model:open="open"
            title="学习会话确认"
            description="请核对本次专注目标与提醒配置。"
            close-label="关闭窗口"
            @close="closeCount++"
          >
            <p>弹窗主体说明</p>
            <template #footer>
              <SfButton variant="secondary" @click="open = false">取消</SfButton>
              <SfButton variant="primary" @click="open = false">确认</SfButton>
            </template>
          </SfDialog>
        </div>
      `
    })

    const wrapper = render(Host)
    const trigger = document.getElementById('open-trigger') as HTMLButtonElement
    trigger.focus()
    trigger.click()
    await flushUi()

    const portal = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="root"]') as HTMLElement
    expect(portal).not.toBeNull()
    expect(portal.classList.contains('sf-theme')).toBe(true)
    expect(portal.classList.contains('sf-theme-pixel-art')).toBe(true)
    expect(portal.getAttribute('data-sf-portal-theme')).toBe('pixel-art')
    expect(portal.getAttribute('data-sf-accent')).toBe('tomato')
    expect(portal.getAttribute('data-sf-state')).toBe('open')

    const overlay = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="overlay"]')
    const content = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]') as HTMLElement
    const title = document.body.querySelector('[data-sf-part="title"]') as HTMLElement
    const desc = document.body.querySelector('[data-sf-part="description"]') as HTMLElement
    const closeBtn = document.body.querySelector('[data-sf-part="close"] button') as HTMLButtonElement

    expect(overlay).not.toBeNull()
    expect(content).not.toBeNull()
    expect(content.getAttribute('role')).toBe('dialog')
    expect(content.getAttribute('aria-labelledby')).toBe(title.id)
    expect(content.getAttribute('aria-describedby')).toBe(desc.id)
    expect(title.textContent).toBe('学习会话确认')
    expect(desc.textContent).toBe('请核对本次专注目标与提醒配置。')
    expect(closeBtn.getAttribute('aria-label')).toBe('关闭窗口')
    expect(closeBtn.getAttribute('data-sf-component')).toBe('button')
    expect(closeBtn.getAttribute('data-sf-part')).toBe('root')
    expect(document.body.querySelector('[data-sf-part="body"]')?.textContent).toContain('弹窗主体说明')
    expect(document.body.querySelector('[data-sf-part="footer"]')).not.toBeNull()

    closeBtn.click()
    await flushUi()

    expect(document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]')).toBeNull()
    expect((wrapper.vm as any).open).toBe(false)
    expect((wrapper.vm as any).closeCount).toBe(1)
    expect(document.activeElement).toBe(trigger)
  })

  it('mirrors night-handheld theme from class-only ancestor without accent and omits aria-describedby when description is absent', async () => {
    const Host = defineComponent({
      components: { SfDialog },
      setup() {
        const open = ref(true)
        return { open }
      },
      template: `
        <div class="sf-theme sf-theme-night-handheld">
          <SfDialog v-model:open="open" title="夜读提示">
            <p>仅标题无描述</p>
          </SfDialog>
        </div>
      `
    })

    render(Host)
    await flushUi()

    const portal = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="root"]') as HTMLElement
    expect(portal.classList.contains('sf-theme')).toBe(true)
    expect(portal.classList.contains('sf-theme-night-handheld')).toBe(true)
    expect(portal.getAttribute('data-sf-portal-theme')).toBe('night-handheld')
    expect(portal.getAttribute('data-sf-accent')).toBeNull()

    const content = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]') as HTMLElement
    expect(content.getAttribute('aria-describedby')).toBeNull()
    expect(document.body.querySelector('[data-sf-part="description"]')).toBeNull()
  })

  it('closes on Escape key press and emits close event', async () => {
    const Host = defineComponent({
      components: { SfDialog },
      setup() {
        const open = ref(true)
        const closed = ref(0)
        return { open, closed }
      },
      template: `
        <div class="sf-theme sf-theme-pixel-art" data-sf-theme="pixel-art">
          <SfDialog v-model:open="open" title="快捷键关闭" @close="closed++">
            <p>按 Escape 关闭</p>
          </SfDialog>
        </div>
      `
    })

    const wrapper = render(Host)
    await flushUi()
    const content = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]') as HTMLElement
    expect(content).not.toBeNull()

    content.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await flushUi()

    expect((wrapper.vm as any).open).toBe(false)
    expect((wrapper.vm as any).closed).toBe(1)
    expect(document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]')).toBeNull()
  })

  it('respects closeOnBackdrop=false by blocking outside pointerdown dismissal while still allowing close button', async () => {
    const Host = defineComponent({
      components: { SfDialog },
      setup() {
        const open = ref(true)
        return { open }
      },
      template: `
        <div class="sf-theme sf-theme-pixel-art" data-sf-theme="pixel-art">
          <SfDialog v-model:open="open" title="强制确认" :close-on-backdrop="false">
            <p>点击遮罩不应关闭</p>
          </SfDialog>
        </div>
      `
    })

    const wrapper = render(Host)
    await flushUi()
    const overlay = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="overlay"]') as HTMLElement
    expect(overlay).not.toBeNull()

    overlay.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }))
    overlay.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))
    overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))
    await flushUi()

    expect((wrapper.vm as any).open).toBe(true)
    expect(document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]')).not.toBeNull()

    const closeBtn = document.body.querySelector('[data-sf-part="close"] button') as HTMLButtonElement
    closeBtn.click()
    await flushUi()
    expect((wrapper.vm as any).open).toBe(false)
  })

  it('preserves disabled controls in footer and moves focus inside dialog on open then restores to trigger on close', async () => {
    const Host = defineComponent({
      components: { SfDialog, SfButton },
      setup() {
        const open = ref(false)
        const saved = ref(0)
        return { open, saved }
      },
      template: `
        <div class="sf-theme sf-theme-night-handheld" data-sf-theme="night-handheld">
          <SfButton id="focus-trigger" @click="open = true">打开设置</SfButton>
          <SfDialog v-model:open="open" title="表单焦点契约" description="测试禁用控件与焦点流转。">
            <p>弹窗正文</p>
            <template #footer>
              <SfButton id="disabled-action" disabled @click="saved++">不可点</SfButton>
              <SfButton id="enabled-action" variant="primary" @click="saved++; open = false">保存</SfButton>
            </template>
          </SfDialog>
        </div>
      `
    })

    const wrapper = render(Host)
    const trigger = document.getElementById('focus-trigger') as HTMLButtonElement
    trigger.focus()
    trigger.click()
    await flushUi()

    const content = document.body.querySelector('[data-sf-component="dialog"][data-sf-part="content"]') as HTMLElement
    expect(content.contains(document.activeElement)).toBe(true)

    const disabledBtn = document.getElementById('disabled-action') as HTMLButtonElement
    expect(disabledBtn.disabled).toBe(true)
    expect(disabledBtn.getAttribute('data-sf-state')).toBe('disabled')
    disabledBtn.click()
    expect((wrapper.vm as any).saved).toBe(0)

    const enabledBtn = document.getElementById('enabled-action') as HTMLButtonElement
    enabledBtn.click()
    await flushUi()

    expect((wrapper.vm as any).saved).toBe(1)
    expect((wrapper.vm as any).open).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })
})
