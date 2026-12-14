import type { TaskColumn, TaskDraft } from './types.ts'

export const emptyDraft: TaskDraft = {
  title: '',
  desc: '',
  status: 'todo',
  priority: 'medium',
  completed: false,
}

export const columns: TaskColumn[] = [
  { id: 'todo', title: 'To do' },
  { id: 'progress', title: 'In progress' },
  { id: 'done', title: 'Completed' },
]