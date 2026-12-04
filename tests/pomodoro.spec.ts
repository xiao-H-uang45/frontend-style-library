import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import App from '../examples/pomodoro/App.vue'
import { createState, transition, STORAGE_KEY } from '../examples/pomodoro/core/model.mjs'
const wrappers: ReturnType<typeof mount>[] = []
const time = new Date('2026-12-03T10:00:00+08:00')
const render = () => { const w=mount(App,{attachTo:document.body});wrappers.push(w);return w }
const button = (w: ReturnType<typeof mount>, text: string) => w.findAll('button').find(x=>x.text() === text)!
const fastSnapshot = () => transition(createState(),{type:'settings',settings:{focusMinutes:1,shortMinutes:1,longMinutes:1,dailyGoal:4},now:+time})
beforeEach(()=>{ vi.useFakeTimers();vi.setSystemTime(time);window.localStorage.clear() })
afterEach(()=>{wrappers.splice(0).forEach(w=>w.unmount());document.body.innerHTML='';vi.restoreAllMocks();vi.useRealTimers();window.localStorage.clear()})
it('starts empty, adds/selects a Chinese task and restores it after remount',async()=>{
  const w=render();expect(w.get('[role="timer"]').text()).toBe('25:00')
  expect(w.findAll('.pom-task-list li')).toHaveLength(0);expect(w.findAll('.pom-record-list li')).toHaveLength(0)
  await w.get('.pom-task-form input').setValue('练习吉他');await w.get('.pom-task-form').trigger('submit')
  expect(w.get('.pom-current strong').text()).toBe('练习吉他');expect(w.get<HTMLInputElement>('.pom-task-form input').element.value).toBe('')
  w.unmount();const restored=render();expect(restored.get('.pom-current strong').text()).toBe('练习吉他')
  expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).tasks[0].title).toBe('练习吉他')
})
it('pause and reload preserve remaining time, and completion persists one record and tomato',async()=>{
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(fastSnapshot()))
  const w=render();await button(w,'开始专注').trigger('click');await vi.advanceTimersByTimeAsync(20000)
  await button(w,'暂停').trigger('click');expect(w.get('[role="timer"]').text()).toBe('00:40')
  w.unmount();await vi.advanceTimersByTimeAsync(120000)
  const restored=render();expect(restored.get('[role="timer"]').text()).toBe('00:40')
  await button(restored,'继续计时').trigger('click');await vi.advanceTimersByTimeAsync(40000)
  expect(restored.get('[role="timer"]').text()).toBe('00:00');expect(restored.findAll('.pom-record-list li')).toHaveLength(1)
  expect(restored.get('[role="status"]').text()).toContain('本次专注完成')
  expect(restored.get('[role="status"] [role="img"]').attributes('aria-label')).toBe('1 颗番茄')
  expect(restored.get('.pom-record-list [role="img"]').text()).toBe('1×')
  await vi.advanceTimersByTimeAsync(3000)
  const saved=JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);expect(saved.totals.completed).toBe(1);expect(saved.records).toHaveLength(1)
})
it('refresh catch-up completes an overdue focus once at its saved deadline',async()=>{
  const running=transition(fastSnapshot(),{type:'start',id:'overdue',now:+time})
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(running));vi.setSystemTime(+time+90000)
  const w=render();expect(w.findAll('.pom-record-list li')).toHaveLength(1);w.unmount()
  const restored=render();expect(restored.findAll('.pom-record-list li')).toHaveLength(1)
  const saved=JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);expect(saved.totals.completed).toBe(1);expect(saved.records[0].completedAt).toBe(+time+60000)
})
it('reset confirmation can be cancelled, then explicitly discards without rewards',async()=>{
  const w=render();await button(w,'开始专注').trigger('click');await vi.advanceTimersByTimeAsync(3000)
  await button(w,'重置').trigger('click');await nextTick()
  expect(w.findAll('dialog[open]')).toHaveLength(1)
  await button(w,'保留当前').trigger('click');expect(button(w,'暂停').exists()).toBe(true)
  await button(w,'重置').trigger('click');await button(w,'确认放弃').trigger('click')
  expect(w.get('[role="timer"]').text()).toBe('25:00');expect(button(w,'开始专注').exists()).toBe(true)
  expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).totals.completed).toBe(0)
})
it('mode switching needs confirmation during a session and completed rest gives no rewards',async()=>{
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(fastSnapshot()))
  const w=render();await button(w,'开始专注').trigger('click');await button(w,'短休息').trigger('click')
  expect(w.get('[role="tab"][aria-selected="true"]').text()).toBe('专注')
  await button(w,'确认放弃').trigger('click');expect(w.get('[role="tab"][aria-selected="true"]').text()).toBe('短休息')
  await button(w,'开始休息').trigger('click');await vi.advanceTimersByTimeAsync(60000)
  expect(w.findAll('.pom-record-list li')).toHaveLength(0);expect(w.get('[role="status"]').text()).toContain('休息结束')
  expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).totals.completed).toBe(0)
})
it('settings alter durations before starting and lock them during a session',async()=>{
  const w=render();await button(w,'计时设置').trigger('click')
  await w.get('#pom-settings select').setValue('1');await w.get('#pom-settings').trigger('submit')
  expect(w.get('[role="timer"]').text()).toBe('01:00')
  await button(w,'开始专注').trigger('click');await button(w,'计时设置').trigger('click')
  const selects=w.findAll('#pom-settings select');expect(selects.slice(0,3).every(s=>(s.element as HTMLSelectElement).disabled)).toBe(true)
  expect((selects[3].element as HTMLSelectElement).disabled).toBe(false)
  await selects[3].setValue('8');await w.get('#pom-settings').trigger('submit')
  expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).settings.dailyGoal).toBe(8)
})
it('checking a task does not create rewards; deletion confirmation preserves completed focus history',async()=>{
  window.localStorage.setItem(STORAGE_KEY,JSON.stringify(fastSnapshot()))
  const w=render();await w.get('.pom-task-form input').setValue('读书');await w.get('.pom-task-form').trigger('submit')
  await w.get('.pom-task-list input[type="checkbox"]').setValue(true)
  expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).totals.completed).toBe(0)
  await w.get('.pom-task-list input[type="checkbox"]').setValue(false)
  await button(w,'选定').trigger('click');await button(w,'开始专注').trigger('click')
  expect(button(w,'删除').attributes('disabled')).toBeDefined()
  await vi.advanceTimersByTimeAsync(60000);await button(w,'删除').trigger('click');await button(w,'确认删除').trigger('click')
  expect(w.findAll('.pom-task-list li')).toHaveLength(0);expect(w.get('.pom-record-list li').text()).toContain('读书')
})
it('corrupt saved bytes remain unchanged while the page operates in memory',async()=>{
  const original='{"schemaVersion":999,"important":"keep"}'
  window.localStorage.setItem(STORAGE_KEY,original);const w=render()
  expect(w.get('.pom-warning').text()).toContain('已保留原数据')
  await w.get('.pom-task-form input').setValue('临时任务');await w.get('.pom-task-form').trigger('submit')
  expect(w.get('.pom-task-list').text()).toContain('临时任务');expect(window.localStorage.getItem(STORAGE_KEY)).toBe(original)
})
it('quota errors show a warning and keep the running session usable',async()=>{
  const w=render();vi.spyOn(window.Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('Full','QuotaExceededError')})
  await button(w,'开始专注').trigger('click')
  expect(w.get('.pom-warning').text()).toContain('无法保存')
  await vi.advanceTimersByTimeAsync(1000);expect(w.get('[role="timer"]').text()).toBe('24:59')
  await button(w,'暂停').trigger('click');expect(button(w,'继续计时').exists()).toBe(true)
})

it('filters all retained records by inclusive Beijing dates without writing the snapshot', async () => {
  const sample = (id: string, taskTitle: string, iso: string) => {
    const completedAt = Date.parse(iso)
    return { id, taskTitle, taskId: null, startedAt: completedAt - 60000, completedAt, durationSeconds: 60 }
  }
  const records = [
    ...Array.from({ length: 20 }, (_, i) => sample(`recent-${i}`, `近期记录 ${i + 1}`, '2026-12-04T04:00:00Z')),
    sample('midnight', '北京时间零点', '2026-12-02T16:00:00Z'),
    sample('previous', '北京时间前一天', '2026-12-02T15:59:59Z'),
  ]
  const saved = JSON.stringify({ ...createState(), records, totals: { completed: 22, focusSeconds: 1320 } })
  window.localStorage.setItem(STORAGE_KEY, saved)
  const w = render()
  const start = w.get('#record-start-date')
  const end = w.get('#record-end-date')
  const form = w.get('.pom-record-filter')
  expect(w.findAll('.pom-record-list li')).toHaveLength(20)
  await start.setValue('2026-12-03')
  await end.setValue('2026-12-03')
  await form.trigger('submit')
  expect(w.findAll('.pom-record-list strong').map(item => item.text())).toEqual(['北京时间零点'])

  await end.setValue('2026-12-02')
  await form.trigger('submit')
  expect(w.text()).toContain('结束日期不能早于开始日期。')
  expect(w.findAll('.pom-record-list strong').map(item => item.text())).toEqual(['北京时间零点'])

  await start.setValue('')
  await form.trigger('submit')
  expect(w.findAll('.pom-record-list strong').map(item => item.text())).toEqual(['北京时间前一天'])
  await start.setValue('2026-12-05')
  await end.setValue('')
  await form.trigger('submit')
  expect(w.get('.pom-records .pom-empty').text()).toBe('这段日期内没有专注记录。')
  await button(w, '清空日期').trigger('click')
  expect(w.findAll('.pom-record-list li')).toHaveLength(20)
  expect(window.localStorage.getItem(STORAGE_KEY)).toBe(saved)
  expect(w.get('[role="timer"]').text()).toBe('25:00')
})
