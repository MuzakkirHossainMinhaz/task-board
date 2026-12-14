import Icon from '../../components/Icon.tsx'
import type { Task } from '../types.ts'

type TaskCardProps = {
  task: Task
  isDone: boolean
  isInProgress: boolean
  isBusy: boolean
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onComplete: (task: Task) => void
}

export default function TaskCard({ task, isDone, isInProgress, isBusy, onEdit, onDelete, onComplete }: TaskCardProps) {
  const priority = (task.priority ?? 'medium').toLowerCase()

  return (
    <article className={`task-card ${isDone ? 'task-card-done' : ''}`}>
      <div className="task-card-top">
        <span className={`priority-badge priority-${priority}`}><span />{task.priority ?? 'Medium'}</span>
        <div className="task-menu">
          <button className="icon-button" type="button" aria-label={`Edit ${task.title || 'task'}`} onClick={() => onEdit(task)}><Icon name="edit" size={16} /></button>
          <button className="icon-button danger-hover" type="button" aria-label={`Delete ${task.title || 'task'}`} disabled={isBusy} onClick={() => onDelete(task)}><Icon name="trash" size={16} /></button>
        </div>
      </div>
      <h3 className="task-title">{task.title || 'Untitled task'}</h3>
      {task.desc && <p className="task-description">{task.desc}</p>}
      <div className="task-card-footer">
        {isDone
          ? <span className="completed-label"><Icon name="check" size={14} /> Completed</span>
          : <span className="task-status"><Icon name="clock" size={14} />{isInProgress ? 'In progress' : 'To do'}</span>}
        {!isDone && <button className="complete-button" type="button" disabled={isBusy} onClick={() => onComplete(task)}><Icon name="check" size={14} /> Complete</button>}
      </div>
    </article>
  )
}