import { useEffect } from 'react'
import Icon from '../../components/Icon.tsx'

type TaskDeleteModalProps = {
  taskTitle: string
  isDeleting: boolean
  notice: string
  onClose: () => void
  onConfirm: () => void
}

export default function TaskDeleteModal({ taskTitle, isDeleting, notice, onClose, onConfirm }: TaskDeleteModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isDeleting, onClose])

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isDeleting) onClose() }}>
      <section className="task-modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-modal-title" aria-describedby="delete-modal-description">
        <div className="modal-heading">
          <div><span className="modal-kicker">DELETE TASK</span><h2 id="delete-modal-title">Delete this task?</h2></div>
          <button className="icon-button modal-close" type="button" aria-label="Close dialog" disabled={isDeleting} onClick={onClose}><Icon name="close" /></button>
        </div>
        <p className="confirm-copy" id="delete-modal-description">Are you sure you want to delete <strong>{taskTitle}</strong>? This action cannot be undone.</p>
        {notice && <p className="form-error" role="alert">{notice}</p>}
        <div className="modal-actions">
          <button className="button button-quiet" type="button" disabled={isDeleting} autoFocus onClick={onClose}>Cancel</button>
          <button className="button button-danger" type="button" disabled={isDeleting} onClick={onConfirm}>{isDeleting ? 'Deleting...' : 'Delete task'}</button>
        </div>
      </section>
    </div>
  )
}