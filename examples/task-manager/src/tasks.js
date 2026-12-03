/** @typedef {import('./types').Task} Task */
/** @typedef {import('./types').TaskDraft} TaskDraft */
export const STORAGE_KEY = 'meadow.study-tasks.v1'
export const priorities = [{ value: 'high', label: '高优先级' }, { value: 'normal', label: '普通优先级' }, { value: 'low', label: '低优先级' }]
export const priorityNames = Object.fromEntries(priorities.map(p => [p.value, p.label]))

export function localDate(date = new Date()) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
/** @param {string} value */
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  if (y < 1 || y > 9999) return false
  const date = new Date(0)
  date.setFullYear(y, m - 1, d)
  date.setHours(0, 0, 0, 0)
  return localDate(date) === value
}
/** @param {TaskDraft} draft */
export function validateTask(draft) {
  /** @type {import('./types').TaskErrors} */
  const errors = {}
  if (!draft.title.trim()) errors.title = '请填写学习任务。'
  else if (draft.title.trim().length > 180) errors.title = '任务名称最多 180 个字符。'
  if (!draft.course.trim()) errors.course = '请填写课程名称。'
  else if (draft.course.trim().length > 40) errors.course = '课程名称最多 40 个字符。'
  if (!Object.hasOwn(priorityNames, draft.priority)) errors.priority = '请选择有效的优先级。'
  if (draft.dueDate.trim() && !validDate(draft.dueDate.trim())) errors.dueDate = '请输入有效日期，格式为 YYYY-MM-DD，例如 2026-12-08。'
  return errors
}
/** @param {TaskDraft} draft */
export function cleanDraft(draft) {
  return { title: draft.title.trim(), course: draft.course.trim(), priority: draft.priority, dueDate: draft.dueDate.trim() }
}
/** @param {Pick<Task, 'dueDate'>} task @param {string} today */
export function dueState(task, today) {
  if (!task.dueDate) return 'none'
  if (task.dueDate < today) return 'overdue'
  if (task.dueDate === today) return 'today'
  return 'upcoming'
}
/** @param {string} today */
export function weekEnd(today) {
  const [y, m, d] = today.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(y, m - 1, d + 7)
  return localDate(date)
}
/** @param {Task[]} tasks @param {import('./types').TaskFilters} filters @param {string} today */
export function filterTasks(tasks, filters, today) {
  const term = filters.keyword.trim().toLocaleLowerCase()
  const end = weekEnd(today)
  /** @type {Record<string, number>} */
  const rank = { high: 0, normal: 1, low: 2 }
  return tasks.filter(task => {
    if (term && !`${task.title} ${task.course}`.toLocaleLowerCase().includes(term)) return false
    if (filters.course && task.course !== filters.course) return false
    if (filters.status === 'pending' && task.completed) return false
    if (filters.status === 'completed' && !task.completed) return false
    if (filters.due === 'today' && task.dueDate !== today) return false
    if (filters.due === 'overdue' && (task.completed || !task.dueDate || task.dueDate >= today)) return false
    if (filters.due === 'next7' && (!task.dueDate || task.dueDate <= today || task.dueDate > end)) return false
    if (filters.due === 'none' && task.dueDate) return false
    return true
  }).sort((a, b) => Number(a.completed) - Number(b.completed) || (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99') || rank[a.priority] - rank[b.priority] || b.createdAt - a.createdAt)
}
/** @param {Task[]} tasks @param {string} today */
export function taskStats(tasks, today) {
  const completed = tasks.filter(t => t.completed).length
  return { total: tasks.length, completed, pending: tasks.length - completed, today: tasks.filter(t => !t.completed && t.dueDate === today).length, overdue: tasks.filter(t => !t.completed && dueState(t, today) === 'overdue').length, percentage: tasks.length ? Math.round(completed / tasks.length * 100) : 0 }
}
/** @param {Task[]} tasks */
export function courseStats(tasks) {
  /** @type {Map<string, import('./types').CourseStats>} */
  const groups = new Map()
  for (const task of tasks) {
    if (!groups.has(task.course)) groups.set(task.course, { course: task.course, total: 0, completed: 0 })
    const row = groups.get(task.course)
    if (!row) continue
    row.total++
    if (task.completed) row.completed++
  }
  return [...groups.values()].sort((a, b) => a.course.localeCompare(b.course, 'zh-CN'))
}
/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) { return typeof value === 'object' && value !== null }

/** @param {unknown} value @returns {value is Task} */
function isStoredTask(value) {
  if (!isRecord(value) || typeof value.id !== 'string' || !value.id || typeof value.title !== 'string' || typeof value.course !== 'string' || typeof value.priority !== 'string' || typeof value.dueDate !== 'string' || typeof value.completed !== 'boolean' || typeof value.createdAt !== 'number' || !Number.isFinite(value.createdAt)) return false
  return Object.keys(validateTask({ title: value.title, course: value.course, priority: value.priority, dueDate: value.dueDate })).length === 0
}

/** @param {Pick<Storage, 'getItem'>} storage @returns {import('./types').StoredTasks} */
export function readTasks(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) return { tasks: [], warning: '' }
    /** @type {unknown} */
    const data = JSON.parse(raw)
    if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.tasks) || !data.tasks.every(isStoredTask)) throw new Error('Invalid schema')
    const ids = new Set()
    for (const t of data.tasks) {
      if (ids.has(t.id)) throw new Error('Invalid task')
      ids.add(t.id)
    }
    return { tasks: data.tasks, warning: '' }
  } catch {
    return { tasks: [], persistenceBlocked: true, warning: '无法读取之前保存的任务，或存档版本不兼容。原始记录未被覆盖；本次仅在内存中运行，刷新或关闭后会丢失本次修改。' }
  }
}
/** @param {Pick<Storage, 'setItem'>} storage @param {Task[]} tasks */
export function saveTasks(storage, tasks) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks }))
    return ''
  } catch {
    return '浏览器未能保存任务。当前修改仍在本页，刷新或关闭后可能丢失。请检查存储空间或浏览器隐私设置。'
  }
}
