import { useMemo, useState, type FormEvent } from 'react'
import BoardToolbar from './components/BoardToolbar.tsx'
import BoardWelcome from './components/BoardWelcome.tsx'
import TaskBoardHeader from './components/TaskBoardHeader.tsx'
import TaskColumn from './components/TaskColumn.tsx'
import TaskDeleteModal from './components/TaskDeleteModal.tsx'
import TaskEditorModal from './components/TaskEditorModal.tsx'
import TaskOverview from './components/TaskOverview.tsx'
import { columns, emptyDraft } from './constants.ts'
import { useTasks } from './hooks/useTasks.ts'
import type { Task, TaskDraft, TaskFilter } from './types.ts'
import { columnForTask } from './utils.ts'
import Icon from '../components/Icon.tsx'

export default function TaskBoard() {
  const {
    tasks,
    isLoading,
    loadError,
    isSaving,
    busyTaskId,
    notice,
    loadTasks,
    saveTask,
    completeTask,
    deleteTask,
    clearNotice,
  } = useTasks()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [draft, setDraft] = useState<TaskDraft>(emptyDraft)

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks.filter((task) => {
      const isComplete = columnForTask(task) === 'done'
      const matchesStatus = filter === 'all' || (filter === 'completed' ? isComplete : !isComplete)
      const matchesPriority = priorityFilter === 'all' || (task.priority ?? 'medium').toLowerCase() === priorityFilter
      const matchesSearch = !query || `${task.title ?? ''} ${task.desc ?? ''}`.toLowerCase().includes(query)
      return matchesStatus && matchesPriority && matchesSearch
    })
  }, [tasks, search, filter, priorityFilter])

  const completedCount = tasks.filter((task) => columnForTask(task) === 'done').length
  const openCount = tasks.length - completedCount
  const hasActiveFilters = filter !== 'all' || priorityFilter !== 'all' || Boolean(search.trim())

  function openCreate() {
    setDraft(emptyDraft)
    setEditingTask(null)
    setIsCreating(true)
    clearNotice()
  }

  function openEdit(task: Task) {
    setDraft({
      title: task.title ?? '',
      desc: task.desc ?? '',
      status: columnForTask(task) === 'progress' ? 'in-progress' : 'todo',
      priority: (task.priority ?? 'medium').toLowerCase(),
      completed: columnForTask(task) === 'done',
    })
    setEditingTask(task)
    setIsCreating(false)
    clearNotice()
  }

  function closeEditor() {
    if (isSaving) return
    setEditingTask(null)
    setIsCreating(false)
  }

  function openDelete(task: Task) {
    clearNotice()
    setDeletingTask(task)
  }

  async function confirmDelete() {
    if (deletingTask && await deleteTask(deletingTask)) setDeletingTask(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (await saveTask(editingTask, draft)) {
      setEditingTask(null)
      setIsCreating(false)
    }
  }

  return (
    <div className="app-shell">
      <TaskBoardHeader />
      <main id="board" className="main-content">
        <BoardWelcome onCreateTask={openCreate} />
        <TaskOverview tasks={tasks} />
        <BoardToolbar
          filter={filter}
          onFilterChange={setFilter}
          allCount={tasks.length}
          openCount={openCount}
          completedCount={completedCount}
          search={search}
          onSearchChange={setSearch}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
        />

        {loadError && (
          <div className="error-banner" role="alert">
            <span>{loadError}</span>
            <button type="button" onClick={() => void loadTasks()}><Icon name="refresh" size={15} /> Try again</button>
          </div>
        )}
        {notice && !deletingTask && <div className="notice" role="status">{notice}<button type="button" aria-label="Dismiss message" onClick={clearNotice}><Icon name="close" size={15} /></button></div>}

        <section className="board-grid" aria-label="Tasks by status">
          {columns.map((column) => (
            <TaskColumn
              key={column.id}
              column={column}
              tasks={visibleTasks.filter((task) => columnForTask(task) === column.id)}
              allTasksCount={tasks.length}
              hasActiveFilters={hasActiveFilters}
              isLoading={isLoading}
              busyTaskId={busyTaskId}
              onAddTask={openCreate}
              onEditTask={openEdit}
              onDeleteTask={openDelete}
              onCompleteTask={(task) => void completeTask(task)}
            />
          ))}
        </section>
      </main>
      <footer className="board-footer"><span><span className="footer-status-dot" /> Board is up to date</span><span>{tasks.length} total task{tasks.length === 1 ? '' : 's'}</span></footer>

      {(isCreating || editingTask) && (
        <TaskEditorModal
          editingTask={editingTask}
          draft={draft}
          isSaving={isSaving}
          notice={notice}
          onDraftChange={setDraft}
          onClose={closeEditor}
          onSubmit={(event) => void handleSubmit(event)}
        />
      )}
      {deletingTask && (
        <TaskDeleteModal
          taskTitle={deletingTask.title || 'Untitled task'}
          isDeleting={busyTaskId === deletingTask.id}
          notice={notice}
          onClose={() => { if (busyTaskId !== deletingTask.id) setDeletingTask(null) }}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </div>
  )
}