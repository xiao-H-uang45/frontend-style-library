import { describe, expect, it } from 'vitest'
import { cleanDraft, courseStats, filterTasks, localDate, readTasks, saveTasks, STORAGE_KEY, taskStats, validDate, validateTask, weekEnd } from '../src/tasks.js'

const task = (overrides = {}) => ({ id: 'a', title: '复习积分', course: '高等数学', priority: 'normal', dueDate: '2026-12-03', completed: false, createdAt: 1, ...overrides })
const filters = (overrides = {}) => ({ keyword: '', course: '', status: 'all', due: 'all', ...overrides })
const rows = [task(), task({ id: 'b', title: '阅读中文长篇论文', course: '学术英语', dueDate: '2026-12-02' }), task({ id: 'c', dueDate: '2026-12-10', completed: true }), task({ id: 'd', course: '物理', dueDate: '' }), task({ id: 'e', dueDate: '2026-12-11' })]

describe('task domain', () => {
  it('treats parsed storage as untrusted and preserves malformed archive bytes', () => {
    const archives = [null, [], { version: 1, tasks: {} }, ...[
      { priority: 1 }, { priority: {} }, { completed: 'false' },
      { createdAt: null }, { dueDate: 123 }, { title: null }
    ].map(overrides => ({ version: 1, tasks: [task(overrides)] }))]
    for (const value of archives) {
      const raw = JSON.stringify(value)
      localStorage.setItem(STORAGE_KEY, raw)
      const result = readTasks(localStorage)
      expect(result.tasks).toEqual([])
      expect(result.persistenceBlocked).toBe(true)
      expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    }
  })
  it('validates required and excessive inputs without truncating Chinese', () => {
    expect(Object.keys(validateTask({ ...task(), title: ' ', course: '', dueDate: '2026-02-29' }))).toEqual(['title', 'course', 'dueDate'])
    expect(validateTask(task({ title: '中'.repeat(181), course: '课'.repeat(41) }))).toHaveProperty('title')
    expect(validateTask(task({ title: '中'.repeat(180), course: '课'.repeat(40) }))).toEqual({})
    expect(cleanDraft(task({ title: '  练习  ', course: ' 数学 ' })).title).toBe('练习')
  })
  it('rejects inherited priority keys including toString and __proto__', () => {
    for (const priority of ['toString', '__proto__', 'constructor']) {
      expect(validateTask(task({ priority })).priority).toBe('请选择有效的优先级。')
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks: [task({ priority })] }))
      expect(readTasks(localStorage).tasks).toEqual([])
      expect(readTasks(localStorage).warning).toContain('无法读取')
    }
  })
  it('validates actual calendar dates, leap years and ancient dates', () => {
    for (const date of ['2024-02-29', '0001-01-01', '9999-12-31']) expect(validDate(date)).toBe(true)
    for (const date of ['2026-02-29', '2026-13-01', '2026-04-31', '2026-1-01', '0000-01-01', '<script>']) expect(validDate(date)).toBe(false)
    expect(weekEnd('2026-12-28')).toBe('2027-01-04')
    expect(localDate(new Date(2026, 11, 3))).toBe('2026-12-03')
  })
  it('filters title/course keywords, courses and completion status', () => {
    expect(filterTasks(rows, filters({ keyword: '论文' }), '2026-12-03').map(t => t.id)).toEqual(['b'])
    expect(filterTasks(rows, filters({ keyword: '学术英语' }), '2026-12-03').length).toBe(1)
    expect(filterTasks(rows, filters({ course: '高等数学', status: 'completed' }), '2026-12-03').map(t => t.id)).toEqual(['c'])
    expect(filterTasks(rows, filters({ status: 'pending' }), '2026-12-03').length).toBe(4)
  })
  it('filters overdue/today/next-seven/undated with exact boundaries', () => {
    expect(filterTasks(rows, filters({ due: 'overdue' }), '2026-12-03').map(t => t.id)).toEqual(['b'])
    expect(filterTasks(rows, filters({ due: 'today' }), '2026-12-03').map(t => t.id)).toEqual(['a'])
    expect(filterTasks(rows, filters({ due: 'next7' }), '2026-12-03').map(t => t.id)).toEqual(['c'])
    expect(filterTasks(rows, filters({ due: 'none' }), '2026-12-03').map(t => t.id)).toEqual(['d'])
    expect(filterTasks(rows, filters({ due: 'today', course: '物理' }), '2026-12-03')).toEqual([])
  })
  it('sorts unfinished first, then due date, priority and newest creation', () => {
    expect(filterTasks(rows, filters(), '2026-12-03').map(t => t.id)).toEqual(['b', 'a', 'e', 'd', 'c'])
    expect(filterTasks([task({ id: 'x', priority: 'low' }), task({ id: 'y', priority: 'high' })], filters(), '2026-12-03').map(t => t.id)).toEqual(['y', 'x'])
  })
  it('computes global and per-course totals independent of filters', () => {
    expect(taskStats(rows, '2026-12-03')).toEqual({ total: 5, completed: 1, pending: 4, today: 1, overdue: 1, percentage: 20 })
    expect(taskStats([], '2026-12-03').percentage).toBe(0)
    expect(courseStats(rows).find(t => t.course === '高等数学')).toEqual({ course: '高等数学', total: 3, completed: 1 })
  })
})

describe('storage', () => {
  it('starts empty and round trips tasks', () => {
    localStorage.clear()
    expect(readTasks(localStorage)).toEqual({ tasks: [], warning: '' })
    expect(saveTasks(localStorage, rows)).toBe('')
    expect(readTasks(localStorage).tasks).toEqual(rows)
  })
  it('flags unreadable archives as blocked without changing raw data', () => {
    for (const payload of ['bad JSON', JSON.stringify({ version: 2, tasks: [] }), JSON.stringify({ version: 1, tasks: [task(), task()] }), JSON.stringify({ version: 1, tasks: [task({ dueDate: 'invalid' })] })]) {
      localStorage.setItem(STORAGE_KEY, payload)
      expect(readTasks(localStorage).warning).toContain('无法读取')
      expect(readTasks(localStorage).tasks).toEqual([])
      expect(readTasks(localStorage).persistenceBlocked).toBe(true)
      expect(localStorage.getItem(STORAGE_KEY)).toBe(payload)
    }
  })
  it('reports unavailable storage and write failures', () => {
    const broken = { getItem() { throw Error('blocked') }, setItem() { throw Error('quota') } }
    expect(readTasks(broken).warning).toBeTruthy()
    expect(saveTasks(broken, rows)).toContain('未能保存')
  })
})
