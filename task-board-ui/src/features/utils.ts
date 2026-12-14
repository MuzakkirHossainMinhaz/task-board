import type { ColumnId, Task } from './types.ts'

export function columnForTask(task: Task): ColumnId {
  const status = (task.status ?? '').trim().toLowerCase().replace(/[_\s]+/g, '-')

  if (task.completed || ['done', 'complete', 'completed'].includes(status)) return 'done'
  if (status.includes('progress')) return 'progress'
  return 'todo'
}