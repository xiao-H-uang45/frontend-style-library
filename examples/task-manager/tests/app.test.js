import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import App from '../src/App.vue'
import { localDate, STORAGE_KEY } from '../src/tasks.js'

let app, host
async function flush() { await nextTick(); await nextTick() }
function button(text) { return [...host.querySelectorAll('button')].find(b => b.textContent.trim().replace(/^＋\s*/, '') === text) }
function field(label, scope = host) { return [...scope.querySelectorAll('label')].find(l => l.textContent.startsWith(label))?.control }
async function input(el, value) { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); await flush() }
async function select(el, value) { el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); await flush() }
async function click(el) { el.click(); await flush() }
async function submit() { host.querySelector('#task-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await flush() }
async function mount() { host = document.createElement('div'); document.body.append(host); app = createApp(App); app.config.idPrefix = 'test'; app.mount(host); await flush() }
async function add(title = '复习微积分', course = '高等数学', dueDate = localDate()) {
  await click(button('新建学习任务'))
  await input(host.querySelector('#task-title'), title)
  await input(host.querySelector('#task-course'), course)
  await input(host.querySelector('#task-due-date'), dueDate)
  await submit()
}

beforeEach(() => {
  localStorage.clear()
  // Explicit native-dialog state substitutes: these do NOT test real focus trapping or inert.
  vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function () { this.setAttribute('open', '') })
  vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(function () { this.removeAttribute('open'); this.dispatchEvent(new Event('close')) })
})
afterEach(() => { app?.unmount(); host?.remove(); vi.restoreAllMocks() })

describe('task manager DOM interactions (native dialog mocked)', () => {
  it('starts empty, validates input, creates, persists and renders progress', async () => {
    await mount()
    expect(host.textContent).toContain('这里还没有任务')
    expect(button('清除筛选').disabled).toBe(true)
    await click(button('新建学习任务'))
    await submit()
    expect(host.querySelectorAll('[aria-invalid=true]')).toHaveLength(2)
    expect(document.activeElement.id).toBe('task-title')
    await input(host.querySelector('#task-title'), '复习微积分')
    await input(host.querySelector('#task-course'), '高等数学')
    const dateField = host.querySelector('#task-due-date')
    expect(dateField.type).toBe('date')
    const nativeValidity = dateField.validity
    const validity = vi.spyOn(dateField, 'validity', 'get').mockReturnValue({ badInput: true })
    await submit()
    expect(host.textContent).toContain('请填写完整有效的日期')
    expect(document.activeElement).toBe(dateField)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    validity.mockReturnValue(nativeValidity)
    await input(dateField, localDate())
    await submit()
    expect(host.querySelectorAll('.task-item')).toHaveLength(1)
    expect(host.querySelector('dialog').open).toBe(false)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).tasks[0].title).toBe('复习微积分')
    expect(host.querySelector('.operation-notice').textContent).toContain('任务已添加')
  })
  it('edits, cancels drafts, toggles completion and reloads saved data', async () => {
    await mount(); await add()
    await click(button('编辑'))
    await input(host.querySelector('#task-title'), '放弃此草稿')
    await click(button('取消'))
    expect(host.querySelector('.task-title').textContent).toBe('复习微积分')
    await click(button('编辑'))
    await input(host.querySelector('#task-title'), '完成积分练习')
    await select(field('优先级', host.querySelector('dialog')), 'high')
    await submit()
    expect(host.querySelector('.task-title').textContent).toBe('完成积分练习')
    expect(host.querySelector('.priority-label').textContent).toBe('高优先级')
    await click(host.querySelector('.task-item input[type=checkbox]'))
    expect(host.querySelector('progress').value).toBe(100)
    expect(host.querySelector('.task-item').classList.contains('is-completed')).toBe(true)
    app.unmount(); host.remove(); await mount()
    expect(host.querySelector('.task-title').textContent).toBe('完成积分练习')
    expect(host.querySelector('input[type=checkbox]').checked).toBe(true)
    await click(host.querySelector('.task-item input[type=checkbox]'))
    expect(host.querySelector('progress').value).toBe(0)
  })
  it('opens a v1 archived date, clears it, and matches the undated filter after reload', async () => {
    const oldDate = '2028-02-29'
    const task = { id: 'old', title: '旧任务', course: '数学', priority: 'normal', dueDate: oldDate, completed: false, createdAt: 1 }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks: [task] }))
    await mount()
    await click(button('编辑'))
    expect(host.querySelector('#task-due-date').value).toBe(oldDate)
    await click(button('清空日期'))
    await click(button('取消'))
    expect(host.querySelector('time').dateTime).toBe(oldDate)
    await click(button('编辑'))
    await click(button('清空日期'))
    await submit()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual({ version: 1, tasks: [{ ...task, dueDate: '' }] })
    app.unmount(); host.remove(); await mount()
    await select(field('到期时间'), 'none')
    expect(host.querySelector('.task-title').textContent).toBe('旧任务')
    expect(host.querySelector('.task-metadata').textContent).toContain('未设日期')
  })
  it('combines and resets filters; supports no-result state and keyword by course', async () => {
    await mount(); await add('整理错题', '数学'); await add('朗读课文', '英语', '')
    await input(field('搜索任务'), '英语')
    expect(host.querySelectorAll('.task-item')).toHaveLength(1)
    expect(host.querySelector('.task-title').textContent).toBe('朗读课文')
    await select(field('课程'), '数学')
    expect(host.textContent).toContain('没有符合条件的任务')
    await click(button('查看全部任务'))
    expect(host.querySelectorAll('.task-item')).toHaveLength(2)
    await select(field('到期时间'), 'none')
    expect(host.querySelector('.task-title').textContent).toBe('朗读课文')
    await click(host.querySelector('.task-item input[type=checkbox]'))
    await select(field('状态'), 'pending')
    expect(host.querySelectorAll('.task-item')).toHaveLength(0)
    await select(field('状态'), 'completed')
    expect(host.querySelectorAll('.task-item')).toHaveLength(1)
    await click(button('清除筛选'))
    expect(host.querySelectorAll('.task-item')).toHaveLength(2)
    expect(host.querySelector('progress').value).toBe(50)
  })
  it('requires delete confirmation and allows cancellation', async () => {
    await mount(); await add()
    await click(button('删除')); await click(button('取消'))
    expect(host.querySelectorAll('.task-item')).toHaveLength(1)
    await click(button('删除')); await click(button('确认删除'))
    expect(host.querySelectorAll('.task-item')).toHaveLength(0)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).tasks).toEqual([])
    expect(document.activeElement).toBe(button('新建学习任务'))
  })
  it('escapes and displays long Chinese data without truncation', async () => {
    await mount()
    const title = '这是一个需要认真复习和整理的中文学习任务'.repeat(7) + '<img src=x onerror=alert(1)>'
    await add(title, '跨学科综合课程'.repeat(4), '')
    expect(host.querySelector('.task-title').textContent).toBe(title)
    expect(host.querySelector('.task-title img')).toBe(null)
    expect(host.querySelector('.course-summary h3').textContent).toBe('跨学科综合课程'.repeat(4))
  })
  it.each(['  \ncorrupt \n', '{\n "version": 2, "tasks": [], "futureField": "原始存档"\n}', ''])('preserves unreadable archive bytes after all in-memory changes: %j', async raw => {
    localStorage.setItem(STORAGE_KEY, raw)
    await mount()
    expect(host.querySelector('[role=alert]').textContent).toContain('无法读取')
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    await add()
    expect(host.querySelectorAll('.task-item')).toHaveLength(1)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(host.querySelector('.storage-warning').textContent).toContain('本次仅在内存中运行')
    expect(host.querySelector('.operation-notice').textContent).toContain('仅保留在本页内存')
    await click(host.querySelector('.task-item input[type=checkbox]'))
    await click(button('编辑'))
    await input(host.querySelector('#task-title'), '临时修改')
    await submit()
    await click(button('删除')); await click(button('确认删除'))
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    app.unmount(); host.remove(); await mount()
    expect(host.querySelectorAll('.task-item')).toHaveLength(0)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
  })
})
