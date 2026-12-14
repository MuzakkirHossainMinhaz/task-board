import type { Task, TaskDraft } from '../types.ts'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '') ?? ''

function apiUrl(path: string): string {
  return `${apiBaseUrl}${path}`
}

function isHtmlResponse(response: Response, body: string): boolean {
  return response.headers.get('content-type')?.includes('text/html') === true
    || /^\s*(?:<!doctype\s+html|<html\b)/i.test(body)
}

function apiUrlHint(): string {
  return 'The request likely reached the frontend instead of the TaskBoard API. Set VITE_API_PROXY_TARGET for the Vite dev proxy or VITE_API_BASE_URL for a direct API URL, then restart the app.'
}

async function readJsonResponse(response: Response, operation: string): Promise<unknown> {
  const body = await response.text()
  if (!response.ok) {
    if (isHtmlResponse(response, body)) throw new Error(`${operation} failed (${response.status}). ${apiUrlHint()}`)
    throw new Error(`${operation} failed (${response.status}).`)
  }
  if (!body.trim()) return null
  try {
    return JSON.parse(body) as unknown
  } catch {
    if (isHtmlResponse(response, body)) throw new Error(`${operation} received an HTML page instead of JSON. ${apiUrlHint()}`)
    throw new Error(`${operation} returned an invalid JSON response.`)
  }
}

async function checkResponse(response: Response, operation: string): Promise<void> {
  const body = await response.text()
  if (!response.ok) {
    if (isHtmlResponse(response, body)) throw new Error(`${operation} failed (${response.status}). ${apiUrlHint()}`)
    throw new Error(`${operation} failed (${response.status}).`)
  }
  if (isHtmlResponse(response, body)) {
    throw new Error(`${operation} received an HTML page instead of an API response. ${apiUrlHint()}`)
  }
}

function taskFromResponse(value: unknown): Task | null {
  if (!value || typeof value !== 'object') return null
  const response = value as { data?: unknown; task?: unknown }
  const task = response.data && typeof response.data === 'object'
    ? response.data
    : response.task && typeof response.task === 'object'
      ? response.task
      : value
  if (!task || typeof task !== 'object' || !('id' in task)) return null
  return task as Task
}

export async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
  const response = await fetch(apiUrl('/tasks'), { signal })
  const data = await readJsonResponse(response, 'Could not load tasks')
  const result = Array.isArray(data)
    ? data
    : data && typeof data === 'object'
      ? 'data' in data && Array.isArray(data.data)
        ? data.data
        : 'tasks' in data && Array.isArray(data.tasks)
          ? data.tasks
          : null
      : null
  if (!result) throw new Error('The task list response was not in the expected format.')
  return result as Task[]
}

export async function saveTaskRequest(task: Task | null, draft: TaskDraft): Promise<Task | null> {
  const isEditing = Boolean(task)
  const endpoint = apiUrl(isEditing ? `/tasks/${encodeURIComponent(task!.id)}` : '/tasks')
  const payload = { ...draft, title: draft.title.trim(), desc: draft.desc.trim() }
  const response = await fetch(endpoint, {
    method: isEditing ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const result = await readJsonResponse(response, `Could not ${isEditing ? 'update' : 'create'} task`)
  return taskFromResponse(result)
}

export async function completeTaskRequest(task: Task): Promise<Task | null> {
  const response = await fetch(apiUrl(`/tasks/${encodeURIComponent(task.id)}/complete`), { method: 'PATCH' })
  return taskFromResponse(await readJsonResponse(response, 'Could not complete task'))
}

export async function deleteTaskRequest(task: Task): Promise<void> {
  const response = await fetch(apiUrl(`/tasks/${encodeURIComponent(task.id)}`), { method: 'DELETE' })
  await checkResponse(response, 'Could not delete task')
}