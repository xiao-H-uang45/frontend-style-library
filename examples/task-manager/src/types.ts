export interface TaskDraft {
  title: string
  course: string
  priority: string
  dueDate: string
}
export interface Task extends TaskDraft {
  id: string
  completed: boolean
  createdAt: number
}
export type TaskErrors = Partial<Record<keyof TaskDraft, string>>
export interface TaskFilters {
  keyword: string
  course: string
  status: string
  due: string
}
export interface CourseStats {
  course: string
  total: number
  completed: number
}
export interface StoredTasks {
  tasks: Task[]
  warning: string
  persistenceBlocked?: boolean
}
