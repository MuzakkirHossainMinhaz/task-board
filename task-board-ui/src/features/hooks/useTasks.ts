import { useEffect, useState } from 'react'
import { completeTaskRequest, deleteTaskRequest, fetchTasks, saveTaskRequest } from '../api/tasksApi.ts'
import type { Task, TaskDraft } from '../types.ts'

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  async function loadTasks(signal?: AbortSignal) {
    setIsLoading(true)
    setLoadError('')
    try {
      setTasks(await fetchTasks(signal))
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setLoadError(error instanceof Error ? error.message : 'Something went wrong while loading tasks.')
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void fetchTasks(controller.signal)
      .then((result) => {
        setTasks(result)
        setLoadError('')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setLoadError(error instanceof Error ? error.message : 'Something went wrong while loading tasks.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  async function saveTask(task: Task | null, draft: TaskDraft): Promise<boolean> {
    if (!draft.title.trim()) return false
    setIsSaving(true)
    setNotice('')
    const isEditing = Boolean(task)

    try {
      const responseTask = await saveTaskRequest(task, draft)
      if (isEditing) {
        const updatedTask = responseTask ?? { ...task!, ...draft, title: draft.title.trim(), desc: draft.desc.trim() }
        setTasks((current) => current.map((item) => item.id === task!.id ? updatedTask : item))
      } else if (responseTask) {
        setTasks((current) => [responseTask, ...current])
      } else {
        await loadTasks()
      }
      setNotice(isEditing ? 'Task updated successfully.' : 'Task created successfully.')
      return true
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not save this task. Please try again.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  async function completeTask(task: Task) {
    if (busyTaskId) return
    setBusyTaskId(task.id)
    setNotice('')
    try {
      const responseTask = await completeTaskRequest(task)
      setTasks((current) => current.map((item) => item.id === task.id
        ? responseTask ?? { ...item, completed: true, status: 'done' }
        : item))
      setNotice('Task marked as complete.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not complete this task. Please try again.')
    } finally {
      setBusyTaskId(null)
    }
  }

  async function deleteTask(task: Task): Promise<boolean> {
    if (busyTaskId) return false
    setBusyTaskId(task.id)
    setNotice('')
    try {
      await deleteTaskRequest(task)
      setTasks((current) => current.filter((item) => item.id !== task.id))
      setNotice('Task deleted.')
      return true
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete this task. Please try again.')
      return false
    } finally {
      setBusyTaskId(null)
    }
  }

  return {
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
    clearNotice: () => setNotice(''),
  }
}