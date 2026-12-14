import Icon from '../../components/Icon.tsx'
import { columnForTask } from '../utils.ts'
import type { Task } from '../types.ts'

export default function TaskOverview({ tasks }: { tasks: Task[] }) {
  const completedCount = tasks.filter((task) => columnForTask(task) === 'done').length
  const progressCount = tasks.filter((task) => columnForTask(task) === 'progress').length
  const openCount = tasks.length - completedCount
  const progress = tasks.length ? (completedCount / tasks.length) * 100 : 0

  return (
    <section className="overview" aria-label="Task overview">
      <div className="overview-card">
        <span className="overview-icon overview-icon-purple"><Icon name="board" /></span>
        <div><span className="overview-label">Total tasks</span><strong>{tasks.length}</strong></div>
      </div>
      <div className="overview-card">
        <span className="overview-icon overview-icon-blue"><Icon name="clock" /></span>
        <div><span className="overview-label">In progress</span><strong>{progressCount}</strong></div>
      </div>
      <div className="overview-card">
        <span className="overview-icon overview-icon-green"><Icon name="check" /></span>
        <div><span className="overview-label">Completed</span><strong>{completedCount}</strong></div>
      </div>
      <div className="overview-progress">
        <div className="progress-copy"><span>Overall progress</span><strong>{Math.round(progress)}%</strong></div>
        <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
        <span className="progress-footnote">{openCount} task{openCount === 1 ? '' : 's'} left to complete</span>
      </div>
    </section>
  )
}