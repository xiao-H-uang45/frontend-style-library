export type FocusCategory = 'deep-work' | 'reading' | 'writing' | 'review'

export interface PomodoroRecord {
  id: string
  date: string // YYYY-MM-DD
  taskName: string
  category: FocusCategory
  durationMinutes: number
  completedAt: string
}

export interface PomodoroSettings {
  taskName: string
  category: FocusCategory
  focusMinutes: number
  dailyGoal: number
  autoStartBreak: boolean
}

export interface PomodoroState {
  settings: PomodoroSettings
  records: PomodoroRecord[]
}

export interface ReviewFilter {
  startDate: string
  endDate: string
  category: 'all' | FocusCategory
}

export const STORAGE_KEY = 'sf-v2-pomodoro-state-v1'
export const DEFAULT_TODAY = '2026-12-07'
export const SHORT_BREAK_SECONDS = 300
export const DEMO_QUICK_SECONDS = 5

export const CATEGORY_OPTIONS: Array<{ value: FocusCategory; label: string }> = [
  { value: 'deep-work', label: '深度编码' },
  { value: 'reading', label: '技术阅读' },
  { value: 'writing', label: '文档写作' },
  { value: 'review', label: '复盘整理' }
]

export const FILTER_CATEGORY_OPTIONS: Array<{ value: 'all' | FocusCategory; label: string }> = [
  { value: 'all', label: '全部分类' },
  ...CATEGORY_OPTIONS
]

export const DURATION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '15', label: '轻快专注 · 15 分钟' },
  { value: '25', label: '标准番茄 · 25 分钟' },
  { value: '45', label: '深度长专注 · 45 分钟' }
]

export function getCategoryLabel(category: FocusCategory): string {
  return CATEGORY_OPTIONS.find(item => item.value === category)?.label ?? '深度编码'
}

export function createDefaultState(): PomodoroState {
  return {
    settings: {
      taskName: '完成 V2 风格工厂双业务实证与验收文档',
      category: 'deep-work',
      focusMinutes: 25,
      dailyGoal: 4,
      autoStartBreak: true
    },
    records: [
      {
        id: 'seed-1',
        date: '2026-12-07',
        taskName: '核对 75 项 L1 Token 语义契约与无障碍对比度',
        category: 'deep-work',
        durationMinutes: 25,
        completedAt: '09:35'
      },
      {
        id: 'seed-2',
        date: '2026-12-07',
        taskName: '精读 Reka UI 焦点陷阱与 Portal 样式穿透说明',
        category: 'reading',
        durationMinutes: 25,
        completedAt: '11:10'
      },
      {
        id: 'seed-3',
        date: '2026-12-06',
        taskName: '撰写 Stage 3 全量离线检阅台实测与修复记录',
        category: 'writing',
        durationMinutes: 45,
        completedAt: '16:20'
      },
      {
        id: 'seed-4',
        date: '2026-12-05',
        taskName: '梳理 V1 与 V2 路径隔离及零中断迁移策略',
        category: 'review',
        durationMinutes: 25,
        completedAt: '19:45'
      }
    ]
  }
}

export function loadPomodoroState(storage?: Pick<Storage, 'getItem'> | null): PomodoroState {
  const fallback = createDefaultState()
  if (!storage) return fallback
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PomodoroState>
    if (!parsed || typeof parsed !== 'object') return fallback
    const settings: PomodoroSettings = {
      taskName: typeof parsed.settings?.taskName === 'string' && parsed.settings.taskName.trim()
        ? parsed.settings.taskName.trim()
        : fallback.settings.taskName,
      category: isFocusCategory(parsed.settings?.category)
        ? parsed.settings.category
        : fallback.settings.category,
      focusMinutes: Number.isFinite(parsed.settings?.focusMinutes) && (parsed.settings?.focusMinutes ?? 0) > 0
        ? Number(parsed.settings?.focusMinutes)
        : fallback.settings.focusMinutes,
      dailyGoal: Number.isFinite(parsed.settings?.dailyGoal) && (parsed.settings?.dailyGoal ?? 0) > 0
        ? Number(parsed.settings?.dailyGoal)
        : fallback.settings.dailyGoal,
      autoStartBreak: typeof parsed.settings?.autoStartBreak === 'boolean'
        ? parsed.settings.autoStartBreak
        : fallback.settings.autoStartBreak
    }
    const records = Array.isArray(parsed.records)
      ? parsed.records.filter(isValidRecord)
      : fallback.records
    return { settings, records }
  } catch {
    return fallback
  }
}

export function savePomodoroState(state: PomodoroState, storage?: Pick<Storage, 'setItem'> | null): void {
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function isFocusCategory(value: unknown): value is FocusCategory {
  return value === 'deep-work' || value === 'reading' || value === 'writing' || value === 'review'
}

export function normalizeFocusCategory(value: string): FocusCategory {
  return isFocusCategory(value) ? value : 'deep-work'
}

export function normalizeFilterCategory(value: string): 'all' | FocusCategory {
  return value === 'all' ? 'all' : normalizeFocusCategory(value)
}

function isValidRecord(item: unknown): item is PomodoroRecord {
  if (!item || typeof item !== 'object') return false
  const rec = item as Partial<PomodoroRecord>
  return (
    typeof rec.id === 'string' &&
    typeof rec.date === 'string' &&
    typeof rec.taskName === 'string' &&
    isFocusCategory(rec.category) &&
    typeof rec.durationMinutes === 'number' &&
    typeof rec.completedAt === 'string'
  )
}

export function validateSettingsDraft(draft: {
  taskName: string
  focusMinutes: number
}): { ok: boolean; taskNameError?: string } {
  const trimmed = draft.taskName.trim()
  if (trimmed.length < 2) {
    return { ok: false, taskNameError: '请输入至少 2 个字的专注任务名称' }
  }
  return { ok: true }
}

export function createCompletedRecord(
  settings: PomodoroSettings,
  options: {
    id?: string
    date?: string
    completedAt?: string
    durationMinutes?: number
  } = {}
): PomodoroRecord {
  return {
    id: options.id ?? `pomo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: options.date ?? DEFAULT_TODAY,
    taskName: settings.taskName.trim() || '未命名专注任务',
    category: settings.category,
    durationMinutes: options.durationMinutes ?? settings.focusMinutes,
    completedAt: options.completedAt ?? formatClockHHMM(new Date())
  }
}

export function formatClockHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export function countTodayCompleted(records: PomodoroRecord[], today: string = DEFAULT_TODAY): number {
  return records.filter(r => r.date === today).length
}

export function filterPomodoroRecords(records: PomodoroRecord[], filter: ReviewFilter): PomodoroRecord[] {
  return records.filter(record => {
    if (filter.startDate && record.date < filter.startDate) return false
    if (filter.endDate && record.date > filter.endDate) return false
    if (filter.category !== 'all' && record.category !== filter.category) return false
    return true
  })
}

export function summarizeRecords(records: PomodoroRecord[]): { count: number; totalMinutes: number } {
  return {
    count: records.length,
    totalMinutes: records.reduce((sum, item) => sum + item.durationMinutes, 0)
  }
}
