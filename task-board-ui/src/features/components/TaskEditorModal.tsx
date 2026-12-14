import type { FormEvent } from 'react'
import Icon from '../../components/Icon.tsx'
import ThemeSelect from '../../components/ThemeSelect.tsx'
import type { Task, TaskDraft } from '../types.ts'

type TaskEditorModalProps = {
  editingTask: Task | null
  draft: TaskDraft
  isSaving: boolean
  notice: string
  onDraftChange: (draft: TaskDraft) => void
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export default function TaskEditorModal({ editingTask, draft, isSaving, notice, onDraftChange, onClose, onSubmit }: TaskEditorModalProps) {
  function updateDraft(updates: Partial<TaskDraft>) {
    onDraftChange({ ...draft, ...updates })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div><span className="modal-kicker">TASK DETAILS</span><h2 id="modal-title">{editingTask ? 'Edit task' : 'Create a task'}</h2></div>
          <button className="icon-button modal-close" type="button" aria-label="Close dialog" onClick={onClose}><Icon name="close" /></button>
        </div>
        <form onSubmit={onSubmit}>
          <label className="form-field"><span>Title <span className="required-mark" aria-hidden="true">*</span></span>
            <input autoFocus required maxLength={120} value={draft.title} placeholder="What needs to get done?" onChange={(event) => updateDraft({ title: event.target.value })} />
          </label>
          <label className="form-field"><span>Description <span className="optional-label">Optional</span></span>
            <textarea rows={4} maxLength={1000} value={draft.desc} placeholder="Add a few details to help you get started..." onChange={(event) => updateDraft({ desc: event.target.value })} />
          </label>
          <div className="form-row">
            <div className="form-field"><span>Status</span>
              <ThemeSelect
                ariaLabel="Status"
                value={draft.status}
                onChange={(status) => updateDraft({ status })}
                options={[{ value: 'todo', label: 'To do' }, { value: 'in-progress', label: 'In progress' }]}
              />
            </div>
            <div className="form-field"><span>Priority</span>
              <ThemeSelect
                ariaLabel="Priority"
                value={draft.priority}
                onChange={(priority) => updateDraft({ priority })}
                options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]}
              />
            </div>
          </div>
          {editingTask && <label className="completed-toggle"><input type="checkbox" checked={draft.completed} onChange={(event) => updateDraft({ completed: event.target.checked })} /><span className="custom-checkbox"><Icon name="check" size={13} /></span><span>Mark this task as completed</span></label>}
          {notice && <p className="form-error" role="alert">{notice}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" disabled={isSaving} onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={isSaving || !draft.title.trim()}>{isSaving ? 'Saving...' : editingTask ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}