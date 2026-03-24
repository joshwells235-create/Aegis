import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Target, ClipboardList, GraduationCap, BookOpen, MessageCircle, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { logOut } from '../firebase'
import './Sidebar.css'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/goals', label: 'Growth Goals', icon: Target },
  { path: '/actions', label: 'Action Log', icon: ClipboardList },
  { path: '/capstone', label: 'Capstone Helper', icon: GraduationCap },
  { path: '/reflections', label: 'Reflections', icon: BookOpen },
  { path: '/coach', label: 'AI Coach', icon: MessageCircle },
]

export default function Sidebar() {
  const { profile, user } = useAuth()
  const displayName = profile?.name || user?.displayName || 'Participant'
  const initials = profile?.initials || displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  async function handleLogout() {
    await logOut()
  }

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">L</div>
        <div>
          <h1 className="sidebar-title">LeadShift Academy</h1>
        </div>
      </div>
      <div className="sidebar-divider" />
      <ul className="sidebar-nav">
        {navItems.map(({ path, label, icon: Icon }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <span className="sidebar-username">{displayName}</span>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} title="Sign out">
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  )
}
