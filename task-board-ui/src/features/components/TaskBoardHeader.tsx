import Icon from '../../components/Icon.tsx'

export default function TaskBoardHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="#board" aria-label="TaskBoard home">
        <span className="brand-mark"><Icon name="board" size={21} /></span>
        <span>Task<span className="brand-accent">Board</span></span>
      </a>
      <div className="topbar-right">
        <span className="workspace-label"><span className="workspace-dot" />My Workspace</span>
        <span className="avatar" aria-label="Your profile">M</span>
      </div>
    </header>
  )
}