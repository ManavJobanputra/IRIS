import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useIRISStore } from '../store/irisStore'
import { useAuthStore } from '../store/authStore'

export default function QuantTopbar() {
  const backendAlive = useIRISStore((s) => s.backendAlive)
  const { user, logout } = useAuthStore()

  const pill = (to: string, label: string) => (
    <NavLink
      to={to}
      className={({ isActive }) => `qt-pill ${isActive ? 'active' : ''}`}
      end
    >
      {label}
    </NavLink>
  )

  return (
    <div id="topbar">
      <div className="logo">
        <span className="logo-ring"><span className="logo-dot" /></span>
        IRIS
      </div>

      <div className="nav-pills">
        {pill('/', 'Strategy Lab')}
        {pill('/history', 'History')}
        {pill('/settings', 'Settings')}
      </div>

      <div className="tb-right">
        {user && (
          <>
            <span className="ticker-row" title={user.email}>
              <span className="ticker-sym">{user.email}</span>
            </span>
            <button type="button" className="iris-btn iris-btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }} onClick={logout} aria-label="Sign out">
              <LogOut size={12} /> Sign out
            </button>
            <div className="sep" />
          </>
        )}
        <div className="status-chip" role="status" style={backendAlive ? undefined : { color: 'var(--red)', borderColor: 'rgba(255,68,102,.3)' }}>
          <span className="status-chip-dot" />
          {backendAlive ? 'LIVE' : 'OFFLINE'}
        </div>
      </div>
    </div>
  )
}
