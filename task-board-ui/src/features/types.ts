export type Task = {
  id: string
  title?: string
  desc?: string
  status?: string
  priority?: string
  completed?: boolean
}

export type TaskDraft = {
  title: string
  desc: string
  status: string
  priority: string
  completed: boolean
}

export type ColumnId = 'todo' | 'progress' | 'done'
export type TaskFilter = 'all' | 'open' | 'completed'

export type TaskColumn = {
  id: ColumnId
  title: string
}