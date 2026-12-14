import Icon from '../../components/Icon.tsx'

export default function BoardWelcome({ onCreateTask }: { onCreateTask: () => void }) {
  return (
    <section className="welcome-row">
      <div>
        <div className="eyebrow"><Icon name="spark" size={15} /> YOUR WORKSPACE</div>
        <h1>Task board</h1>
        <p className="welcome-copy">A clear view of what’s moving and what’s next.</p>
      </div>
      <button className="button button-primary" type="button" onClick={onCreateTask}>
        <Icon name="plus" size={18} /> New task
      </button>
    </section>
  )
}