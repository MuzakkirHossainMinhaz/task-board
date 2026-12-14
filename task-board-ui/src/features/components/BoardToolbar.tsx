import Icon from '../../components/Icon.tsx'
import ThemeSelect from '../../components/ThemeSelect.tsx'
import type { TaskFilter } from '../types.ts'

type BoardToolbarProps = {
  filter: TaskFilter
  onFilterChange: (filter: TaskFilter) => void
  allCount: number
  openCount: number
  completedCount: number
  search: string
  onSearchChange: (search: string) => void
  priorityFilter: string
  onPriorityChange: (priority: string) => void
}

const filters: TaskFilter[] = ['all', 'open', 'completed']

export default function BoardToolbar({
  filter,
  onFilterChange,
  allCount,
  openCount,
  completedCount,
  search,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
}: BoardToolbarProps) {
  const counts: Record<TaskFilter, number> = { all: allCount, open: openCount, completed: completedCount }
  const labels: Record<TaskFilter, string> = { all: 'All tasks', open: 'Open', completed: 'Completed' }

  return (
    <section className="board-toolbar" aria-label="Board controls">
      <div className="filter-tabs" role="group" aria-label="Filter tasks">
        {filters.map((value) => (
          <button key={value} type="button" className={`filter-tab ${filter === value ? 'active' : ''}`} onClick={() => onFilterChange(value)}>
            {labels[value]} <span className="tab-count">{counts[value]}</span>
          </button>
        ))}
      </div>
      <div className="toolbar-actions">
        <label className="search-box">
          <Icon name="search" size={17} />
          <input aria-label="Search tasks" type="search" placeholder="Search tasks..." value={search} onChange={(event) => onSearchChange(event.target.value)} />
          {search && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => onSearchChange('')}><Icon name="close" size={15} /></button>}
        </label>
        <div className="priority-select-wrap">
          <Icon name="filter" size={17} />
          <ThemeSelect
            ariaLabel="Filter by priority"
            className="priority-theme-select"
            value={priorityFilter}
            onChange={onPriorityChange}
            options={[
              { value: 'all', label: 'Priority' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />
        </div>
      </div>
    </section>
  )
}