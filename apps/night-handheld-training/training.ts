export const DAILY_GOAL = 30
export const MAX_DURATION = 180
export const STORAGE_PREFIX = 'night-handheld-training:v1:'

export const PLAN = [
  { value: 'walk', label: '快走热身' },
  { value: 'run', label: '轻松慢跑' },
  { value: 'strength', label: '自重力量循环' },
  { value: 'stretch', label: '全身拉伸与关节活动放松练习' },
]

export interface TrainingEntry {
  activity: string
  minutes: number
}

export interface TrainingErrors {
  activity?: string
  minutes?: string
}

type TrainingStorage = Pick<Storage, 'getItem' | 'setItem'>

export function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function activityName(value: string): string | undefined {
  return PLAN.find((activity) => activity.value === value)?.label
}

export function validateTraining(activity: string, duration: string):
  { errors: TrainingErrors; entry?: never } | { entry: TrainingEntry; errors?: never } {
  const errors: TrainingErrors = {}
  if (!activityName(activity)) errors.activity = '请选择训练项目。'

  const input = duration.trim()
  const minutes = Number(input)
  if (!input) {
    errors.minutes = '请输入完成分钟。'
  } else if (!/^[+-]?[0-9]+$/.test(input)) {
    errors.minutes = '请输入整数分钟。'
  } else if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > MAX_DURATION) {
    errors.minutes = `请输入 1–${MAX_DURATION} 分钟。`
  }

  if (errors.activity || errors.minutes) return { errors }
  return { entry: { activity, minutes } }
}

function isTrainingEntry(value: unknown): value is TrainingEntry {
  if (!value || typeof value !== 'object' || !('activity' in value) || !('minutes' in value)) {
    return false
  }
  return typeof value.activity === 'string' &&
    Boolean(activityName(value.activity)) &&
    typeof value.minutes === 'number' &&
    Number.isInteger(value.minutes) &&
    value.minutes >= 1 &&
    value.minutes <= MAX_DURATION
}

export function loadTraining(storage: TrainingStorage, day: string): TrainingEntry[] {
  const saved = storage.getItem(STORAGE_PREFIX + day)
  if (saved === null) return []

  let entries: unknown
  try {
    entries = JSON.parse(saved)
  } catch {
    return []
  }
  return Array.isArray(entries) ? entries.filter(isTrainingEntry) : []
}

export function saveTraining(storage: TrainingStorage, day: string, entry: TrainingEntry): TrainingEntry[] {
  const entries = [...loadTraining(storage, day), entry]
  storage.setItem(STORAGE_PREFIX + day, JSON.stringify(entries))
  return entries
}

export function summarizeTraining(entries: TrainingEntry[]) {
  const total = entries.reduce((minutes, entry) => minutes + entry.minutes, 0)
  return { total, remaining: Math.max(0, DAILY_GOAL - total), reached: total >= DAILY_GOAL }
}
