import Icon from '../../components/Icon.tsx'
import type { Task, TaskColumn as TaskColumnType } from '../types.ts'
import TaskCard from './TaskCard.tsx'

type TaskColumnProps = {
  column: TaskColumnType
  tasks: Task[]
  allTasksCount: number
  hasActiveFilters: boolean
  isLoading: boolean
  busyTaskId: string | null
  onAddTask: () => void
  onEditTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
  onCompleteTask: (task: Task) => void
}

export default function TaskColumn({
  column,
  tasks,
  allTasksCount,
  hasActiveFilters,
  isLoading,
  busyTaskId,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
}: TaskColumnProps) {
  return (
    <section className={`board-column column-${column.id}`} aria-labelledby={`heading-${column.id}`}>
      <div className="column-heading">
        <div className="column-title-wrap"><span className="column-indicator" /><h2 id={`heading-${column.id}`}>{column.title}</h2><span className="column-count">{tasks.length}</span></div>
        {column.id === 'todo' && <button className="icon-button add-column-task" type="button" aria-label="Add a task" onClick={onAddTask}><Icon name="plus" size={17} /></button>}
      </div>
      <div className="task-list">
        {isLoading ? (
          <div className="column-loading"><span className="loading-dot" /><span>Loading tasks...</span></div>
        ) : tasks.length ? tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isDone={column.id === 'done'}
            isInProgress={column.id === 'progress'}
            isBusy={busyTaskId === task.id}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onComplete={onCompleteTask}
          />
        )) : (
          <div className="empty-column">
            <span className="empty-icon"><Icon name={column.id === 'done' ? 'check' : 'board'} size={18} /></span>
            <span>{hasActiveFilters
              ? 'No matching tasks'
              : allTasksCount === 0
                ? column.id === 'todo' ? 'Nothing on your list yet' : 'Tasks will show up here'
                : column.id === 'done' ? 'No completed tasks yet' : column.id === 'progress' ? 'No tasks in progress' : 'No tasks to do'}</span>
            {!allTasksCount && !hasActiveFilters && column.id === 'todo' && <button type="button" onClick={onAddTask}>Create your first task <Icon name="plus" size={14} /></button>}
          </div>
        )}
      </div>
    </section>
  )
}