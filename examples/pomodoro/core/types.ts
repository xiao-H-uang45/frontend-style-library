// Type-only contracts for the framework-independent JavaScript model.
export interface TimerState {
  duration: number
  remaining: number
  status: 'idle' | 'running' | 'paused' | 'finished'
  deadline: number | null
}
export interface Settings {
  focusMinutes: number
  shortMinutes: number
  longMinutes: number
  dailyGoal: number
}
export interface Task {
  id: string
  title: string
  done: boolean
  createdAt: number
  completedAt: number | null
}
export interface Session {
  id: string
  startedAt: number
  taskId: string | null
  taskTitle: string
}
export interface FocusRecord extends Session {
  completedAt: number
  durationSeconds: number
}
export interface PomodoroState {
  schemaVersion: 1
  settings: Settings
  mode: 'focus' | 'short' | 'long'
  timer: TimerState
  tasks: Task[]
  records: FocusRecord[]
  activeTaskId: string | null
  session: Session | null
  totals: { completed: number; focusSeconds: number }
}
