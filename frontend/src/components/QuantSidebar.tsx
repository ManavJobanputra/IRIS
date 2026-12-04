import { NavLink } from 'react-router-dom'
import { PanelLeft, FlaskConical, History, Settings, Github } from 'lucide-react'

interface Props {
  onToggleDrawer: () => void
  active?: string
}

const linkClass = ({ isActive }: { isActive: boolean }) => `sb-icon ${isActive ? 'active' : ''}`

export default function QuantSidebar({ onToggleDrawer }: Props) {
  return (
    <nav id="sidebar" aria-label="Primary">
      <button type="button" className="sb-icon" data-tip="Toggle input panel" aria-label="Toggle input panel" onClick={onToggleDrawer}>
        <PanelLeft />
      </button>
      <div className="sb-sep" />
      <NavLink to="/" end className={linkClass} data-tip="Strategy Lab" aria-label="Strategy Lab">
        <FlaskConical />
      </NavLink>
      <NavLink to="/history" className={linkClass} data-tip="History" aria-label="History">
        <History />
      </NavLink>
      <NavLink to="/settings" className={linkClass} data-tip="Settings" aria-label="Settings">
        <Settings />
      </NavLink>
      <a
        className="sb-icon sb-icon-bottom"
        data-tip="GitHub repo"
        aria-label="GitHub repository"
        href="https://github.com/ManavJobanputra/IRIS"
        target="_blank"
        rel="noreferrer"
      >
        <Github />
      </a>
    </nav>
  )
}
