import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const navItems = [
  { path: '/', label: 'Dashboard', icon: '⚔' },
  { path: '/lore', label: 'Lore Wiki', icon: '📜' },
  { path: '/npcs', label: 'NPCs', icon: '👤' },
  { path: '/sessions', label: 'Sessions', icon: '📖' },
  { path: '/map', label: 'World Map', icon: '🗺' },
]

export default function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">The March of Venture</h1>
        <span className="sidebar-subtitle">Campaign Manager</span>
      </div>
      <div className="sidebar-divider" />
      <ul className="sidebar-nav">
        {navItems.map(({ path, label, icon }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-icon">{icon}</span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
