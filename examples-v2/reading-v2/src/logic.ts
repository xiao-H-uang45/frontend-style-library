export type ReadingPriority = 'high' | 'medium' | 'low'
export type ReadingStatusFilter = 'all' | 'pending' | 'done'

export interface ReadingTask {
  id: string
  title: string
  targetDate: string
  priority: ReadingPriority
  done: boolean
}

export interface ReadingFilter {
  status: ReadingStatusFilter
  priority: 'all' | ReadingPriority
  targetDate: string
}

export interface MilestoneBanner {
  icon: string
  title: string
  description: string
}

export interface BatchCheckState {
  checked: boolean
  indeterminate: boolean
}

export const READING_STORAGE_KEY = 'sf-v2-reading-checklist-v1'
export const DEFAULT_READING_DATE = '2026-12-07'

export const PRIORITY_OPTIONS: Array<{ value: ReadingPriority; label: string }> = [
  { value: 'high', label: '高优先 · 今晚必读' },
  { value: 'medium', label: '中优先 · 常规推进' },
  { value: 'low', label: '低优先 · 轻松翻阅' }
]

export const FILTER_STATUS_OPTIONS: Array<{ value: ReadingStatusFilter; label: string }> = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待阅读' },
  { value: 'done', label: '已打卡' }
]

export const FILTER_PRIORITY_OPTIONS: Array<{ value: 'all' | ReadingPriority; label: string }> = [
  { value: 'all', label: '全部优先级' },
  ...PRIORITY_OPTIONS
]

export function isReadingPriority(value: unknown): value is ReadingPriority {
  return value === 'high' || value === 'medium' || value === 'low'
}

export function normalizePriority(value: string): ReadingPriority {
  return isReadingPriority(value) ? value : 'medium'
}

export function normalizeStatusFilter(value: string): ReadingStatusFilter {
  if (value === 'pending' || value === 'done') return value
  return 'all'
}

export function normalizePriorityFilter(value: string): 'all' | ReadingPriority {
  return value === 'all' ? 'all' : normalizePriority(value)
}

export function getPriorityBadge(priority: ReadingPriority): string {
  if (priority === 'high') return '高优先'
  if (priority === 'low') return '低优先'
  return '中优先'
}

export function createDefaultReadingTasks(): ReadingTask[] {
  return [
    {
      id: 'read-1',
      title: '《设计系统工程实践》第 3 章 · 语义令牌三层分层',
      targetDate: '2026-12-07',
      priority: 'high',
      done: true
    },
    {
      id: 'read-2',
      title: '《无障碍交互手册》第 5 节 · 模态框焦点陷阱与键盘流',
      targetDate: '2026-12-07',
      priority: 'high',
      done: true
    },
    {
      id: 'read-3',
      title: '《CSS 架构与层叠控制》第 2 章 · :where() 零特异度隔离',
      targetDate: '2026-12-08',
      priority: 'medium',
      done: false
    },
    {
      id: 'read-4',
      title: '《掌机界面视觉史》附录 · 低饱和奶油屏与高对比实体键',
      targetDate: '2026-12-09',
      priority: 'low',
      done: false
    }
  ]
}

export function loadReadingTasks(storage?: Pick<Storage, 'getItem'> | null): ReadingTask[] {
  const fallback = createDefaultReadingTasks()
  if (!storage) return fallback
  try {
    const raw = storage.getItem(READING_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return fallback
    const valid = parsed.filter(isValidReadingTask)
    return valid
  } catch {
    return fallback
  }
}

export function saveReadingTasks(tasks: ReadingTask[], storage?: Pick<Storage, 'setItem'> | null): void {
  if (!storage) return
  try {
    storage.setItem(READING_STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Ignore sandbox storage errors
  }
}

function isValidReadingTask(item: unknown): item is ReadingTask {
  if (!item || typeof item !== 'object') return false
  const task = item as Partial<ReadingTask>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.targetDate === 'string' &&
    isReadingPriority(task.priority) &&
    typeof task.done === 'boolean'
  )
}

export function validateNewReadingTask(draft: {
  title: string
  targetDate: string
}): { ok: boolean; titleError?: string; dateError?: string } {
  const trimmed = draft.title.trim()
  if (!trimmed) {
    return { ok: false, titleError: '请输入书名或章节标题，不能为空' }
  }
  if (trimmed.length < 2) {
    return { ok: false, titleError: '书名或章节标题至少需要 2 个字' }
  }
  if (!draft.targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(draft.targetDate)) {
    return { ok: false, dateError: '请选择有效的目标完成日期' }
  }
  return { ok: true }
}

export function createReadingTask(input: {
  id?: string
  title: string
  targetDate: string
  priority: ReadingPriority
}): ReadingTask {
  return {
    id: input.id ?? `read-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim(),
    targetDate: input.targetDate,
    priority: input.priority,
    done: false
  }
}

export function computeBatchCheckState(tasks: ReadingTask[]): BatchCheckState {
  if (tasks.length === 0) {
    return { checked: false, indeterminate: false }
  }
  const doneCount = tasks.filter(t => t.done).length
  if (doneCount === 0) return { checked: false, indeterminate: false }
  if (doneCount === tasks.length) return { checked: true, indeterminate: false }
  return { checked: false, indeterminate: true }
}

export function computeCompletionPercent(tasks: ReadingTask[]): number {
  if (tasks.length === 0) return 0
  const doneCount = tasks.filter(t => t.done).length
  return Math.round((doneCount / tasks.length) * 100)
}

export function computeReadingMilestone(tasks: ReadingTask[]): MilestoneBanner {
  const total = tasks.length
  const done = tasks.filter(t => t.done).length
  if (total === 0) {
    return {
      icon: '☽',
      title: '夜读书单待开启',
      description: '点击「新增夜读任务」添加今晚第一本书或章节，点亮掌机里程碑。'
    }
  }
  const pct = Math.round((done / total) * 100)
  if (done === 0) {
    return {
      icon: '✧',
      title: `夜读准备中 · 0 / ${total} 项`,
      description: '完成第一条夜读清单勾选后即可解锁首个夜间里程碑徽章。'
    }
  }
  if (done === total) {
    return {
      icon: '★',
      title: `全书单通关 · ${done} / ${total} 项（100%）`,
      description: '今晚全部夜读计划已打卡完成，掌机存档状态已自动保存。'
    }
  }
  if (pct >= 50) {
    return {
      icon: '✦',
      title: `夜读过半 · 已打卡 ${done} / ${total} 项（${pct}%）`,
      description: `距本轮夜读全通关仅剩 ${total - done} 项，保持稳定节奏。`
    }
  }
  return {
    icon: '☾',
    title: `夜读启程 · 已打卡 ${done} / ${total} 项（${pct}%）`,
    description: `还有 ${total - done} 项待读章节，可继续在下方书单逐条打卡。`
  }
}

export function filterReadingTasks(tasks: ReadingTask[], filter: ReadingFilter): ReadingTask[] {
  return tasks.filter(task => {
    if (filter.status === 'pending' && task.done) return false
    if (filter.status === 'done' && !task.done) return false
    if (filter.priority !== 'all' && task.priority !== filter.priority) return false
    if (filter.targetDate && task.targetDate > filter.targetDate) return false
    return true
  })
}
