import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { SfButton, SfPanel, SfInput, SfCheckbox, SfSelect, SfProgress, SfTabs, SfDialog, SfTimerDisplay } from '../styles/pixel-art'
import ComponentWorkbench from '../apps/gallery/ComponentWorkbench.vue'
const wrappers: ReturnType<typeof mount>[] = []
const render = (component: any, options: any = {}) => { const wrapper = mount(component, { attachTo: document.body, ...options }); wrappers.push(wrapper); return wrapper }
afterEach(() => { wrappers.splice(0).forEach(wrapper => wrapper.unmount()); document.body.innerHTML = '' })
describe('candidate component contracts in jsdom (not browser acceptance)', () => {
  it('button has safe default type and suppresses native clicks while loading', async () => {
    const wrapper = render(SfButton, { slots: { default:'开始' } })
    expect(wrapper.attributes('type')).toBe('button')
    await wrapper.trigger('click'); expect(wrapper.emitted('click')).toHaveLength(1)
    await wrapper.setProps({loading:true}); (wrapper.element as HTMLButtonElement).click()
    expect(wrapper.attributes('disabled')).toBeDefined(); expect(wrapper.attributes('aria-busy')).toBe('true'); expect(wrapper.emitted('click')).toHaveLength(1)
  })
  it('panel names its section with the actual title and supports footer content', () => {
    const wrapper = render(SfPanel, { props:{title:'任务'}, slots:{default:'正文',footer:'页脚'} })
    expect(wrapper.find('h2').attributes('id')).toBe(wrapper.attributes('aria-labelledby'))
    expect(wrapper.find('footer').text()).toBe('页脚')
  })
  it('input emits Chinese text and associates label, help and error with its control', async () => {
    const wrapper = render(SfInput,{props:{label:'目标',help:'提示',error:'不能为空'}})
    const input = wrapper.get('input'); await input.setValue('练习吉他')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['练习吉他'])
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    for (const id of input.attributes('aria-describedby')!.split(' ')) expect(document.getElementById(id)).not.toBeNull()
    expect(input.attributes('aria-invalid')).toBe('true')
  })
  it('separate input instances generate unique label associations', () => {
    const Host=defineComponent({components:{SfInput},template:'<div><SfInput label="A"/><SfInput label="B"/></div>'})
    const inputs=render(Host).findAll('input')
    expect(inputs[0].attributes('id')).not.toBe(inputs[1].attributes('id'))
  })
  it('checkbox exposes checked updates and the native mixed state', async () => {
    const wrapper = render(SfCheckbox,{props:{label:'完成',indeterminate:true}})
    expect((wrapper.get('input').element as HTMLInputElement).indeterminate).toBe(true)
    expect(wrapper.get('input').attributes('aria-checked')).toBe('mixed')
    await wrapper.setProps({indeterminate:false}); await wrapper.get('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })
  it('select emits its value and preserves disabled options', async () => {
    const wrapper = render(SfSelect,{props:{label:'模式',options:[{value:'a',label:'专注'},{value:'b',label:'休息',disabled:true}]}})
    await wrapper.get('select').setValue('a')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['a'])
    expect((wrapper.findAll('option')[1].element as HTMLOptionElement).disabled).toBe(true)
  })
  it('checkbox clears the mixed state after an actual change and notifies the consumer', async () => {
    const wrapper=render(SfCheckbox,{props:{label:'全部完成',indeterminate:true}})
    await wrapper.get('input').setValue(true)
    expect(wrapper.emitted('update:indeterminate')?.at(-1)).toEqual([false])
    expect(wrapper.get('input').attributes('aria-checked')).toBeUndefined()
    expect((wrapper.get('input').element as HTMLInputElement).indeterminate).toBe(false)
  })
  it('progress clamps invalid values and treats missing value as indeterminate', async () => {
    const wrapper = render(SfProgress,{props:{label:'进度',value:150,max:100}})
    expect(wrapper.get('progress').attributes('value')).toBe('100')
    await wrapper.setProps({value:-3}); expect(wrapper.get('progress').attributes('value')).toBe('0')
    await wrapper.setProps({value:undefined}); expect(wrapper.get('progress').attributes('value')).toBeUndefined()
    await wrapper.setProps({value:NaN,max:0}); expect(wrapper.get('progress').attributes('max')).toBe('100'); expect(wrapper.get('progress').attributes('value')).toBe('0')
  })
  it('tabs skip disabled items, move focus, select the matching panel and wrap', async () => {
    const Host = defineComponent({components:{SfTabs},data:()=>({value:'a',items:[{value:'a',label:'专注'},{value:'locked',label:'禁用',disabled:true},{value:'b',label:'休息'}]}),template:'<SfTabs v-model="value" label="模式" :items="items"><template #a>专注内容</template><template #b>休息内容</template></SfTabs>'})
    const wrapper = render(Host), buttons = wrapper.findAll('[role="tab"]')
    await buttons[0].trigger('keydown',{key:'ArrowRight'})
    expect(buttons[2].attributes('aria-selected')).toBe('true'); expect(document.activeElement).toBe(buttons[2].element)
    expect(wrapper.findAll('[role="tabpanel"]')[2].attributes('hidden')).toBeUndefined()
    await buttons[2].trigger('keydown',{key:'ArrowRight'}); expect(buttons[0].attributes('aria-selected')).toBe('true')
    await buttons[0].trigger('keydown',{key:'End'}); expect(buttons[2].attributes('aria-selected')).toBe('true')
    await buttons[2].trigger('keydown',{key:'Home'}); expect(buttons[0].attributes('aria-selected')).toBe('true')
  })
  it('tabs with no enabled items do not invent a selectable tab', () => {
    const wrapper = render(SfTabs,{props:{label:'空模式',items:[{value:'x',label:'禁用',disabled:true}]}})
    expect(wrapper.find('[tabindex="0"][role="tab"]').exists()).toBe(false)
  })
  it('dialog synchronizes open/close and restores the recorded focus (native methods doubled)', async () => {
    const trigger=document.createElement('button'); document.body.append(trigger); trigger.focus()
    const wrapper = render(SfDialog,{props:{title:'设置',open:false}})
    await wrapper.setProps({open:true}); await nextTick(); expect(wrapper.get('dialog').attributes('open')).toBeDefined()
    await wrapper.get('.sf-dialog__close').trigger('click'); await nextTick()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(wrapper.get('dialog').attributes('open')).toBeUndefined(); expect(document.activeElement).toBe(trigger)
  })
  it('wraps dialog focus at both ends and skips a disabled footer control', async () => {
    const wrapper = render(SfDialog, {
      props: { title: '设置', open: true },
      slots: { footer: '<button id="save">保存</button><button disabled>禁用</button>' }
    })
    await nextTick()
    const first = wrapper.get<HTMLButtonElement>('.sf-dialog__close').element
    const last = wrapper.get<HTMLButtonElement>('#save').element
    // jsdom cannot measure visibility, so only the boundary handler is tested here.
    for (const button of [first, last]) {
      Object.defineProperty(button, 'checkVisibility', { value: () => true })
    }

    first.focus()
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    expect(document.activeElement).toBe(last)
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(first)
  })
  it('dialog reports unsupported platform instead of pretending to provide a modal', async () => {
    const method=HTMLDialogElement.prototype.showModal
    try {
      HTMLDialogElement.prototype.showModal=undefined as any
      const wrapper=render(SfDialog,{props:{title:'设置',open:true}}); await nextTick()
      expect(wrapper.emitted('unsupported')).toHaveLength(1); expect(wrapper.find('[role="alert"]').text()).toContain('不支持')
      expect(wrapper.find('dialog').attributes('open')).toBeUndefined()
    } finally { HTMLDialogElement.prototype.showModal=method }
  })
  it('timer display requests actions without owning a clock', async () => {
    const wrapper = render(SfTimerDisplay,{props:{remainingSeconds:61}})
    expect(wrapper.get('[role="timer"]').text()).toBe('01:01')
    await wrapper.findAll('button')[0].trigger('click'); expect(wrapper.emitted('start')).toHaveLength(1)
    await wrapper.setProps({running:true}); await wrapper.findAll('button')[0].trigger('click'); expect(wrapper.emitted('pause')).toHaveLength(1)
    await wrapper.findAll('button')[1].trigger('click'); expect(wrapper.emitted('reset')).toHaveLength(1)
    expect(wrapper.get('[role="timer"]').text()).toBe('01:01')
  })
  it('timer display safely renders invalid or negative durations', async () => {
    const wrapper=render(SfTimerDisplay,{props:{remainingSeconds:-1}})
    expect(wrapper.get('[role="timer"]').text()).toBe('00:00')
    await wrapper.setProps({remainingSeconds:NaN}); expect(wrapper.get('[role="timer"]').text()).toBe('00:00')
  })
  it('workbench controls change the actual preview components without changing the style registry', async () => {
    const wrapper=render(ComponentWorkbench)
    const controls=wrapper.findAll('.sf-workbench__controls select')
    expect(wrapper.attributes('data-sf-accent')).toBe('tomato')
    await controls[0].setValue('meadow'); expect(wrapper.attributes('data-sf-accent')).toBe('meadow')
    await controls[1].setValue('disabled')
    expect(wrapper.findAll('button').filter(x=>x.text()==='开始专注').every(x=>(x.element as HTMLButtonElement).disabled)).toBe(true)
    await controls[1].setValue('error'); expect(wrapper.findAll('[role="alert"]').some(x=>x.text().includes('错误状态示例'))).toBe(true)
    const quick=wrapper.findAll('button').find(x=>x.text()==='5 秒验收样例')!
    await quick.trigger('click'); expect(wrapper.get('[role="timer"]').text()).toBe('00:05')
  })
})
