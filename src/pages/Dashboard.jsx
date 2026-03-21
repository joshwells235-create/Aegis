import { Link } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import './Dashboard.css'

export default function Dashboard() {
  const [loreEntries] = useLocalStorage('march-lore', [])
  const [npcs] = useLocalStorage('march-npcs', [])
  const [sessions] = useLocalStorage('march-sessions', [])
  const [locations] = useLocalStorage('march-locations', [])

  const recentSessions = [...sessions].sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  ).slice(0, 3)

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <h1>The March of Venture</h1>
        <p className="dashboard-tagline">Your campaign world awaits</p>
      </div>

      <div className="stats-grid">
        <Link to="/lore" className="stat-card">
          <span className="stat-icon">📜</span>
          <span className="stat-number">{loreEntries.length}</span>
          <span className="stat-label">Lore Entries</span>
        </Link>
        <Link to="/npcs" className="stat-card">
          <span className="stat-icon">👤</span>
          <span className="stat-number">{npcs.length}</span>
          <span className="stat-label">NPCs</span>
        </Link>
        <Link to="/sessions" className="stat-card">
          <span className="stat-icon">📖</span>
          <span className="stat-number">{sessions.length}</span>
          <span className="stat-label">Sessions</span>
        </Link>
        <Link to="/map" className="stat-card">
          <span className="stat-icon">🗺</span>
          <span className="stat-number">{locations.length}</span>
          <span className="stat-label">Locations</span>
        </Link>
      </div>

      {recentSessions.length > 0 && (
        <div className="recent-section">
          <h2>Recent Sessions</h2>
          <div className="recent-list">
            {recentSessions.map(session => (
              <Link key={session.id} to={`/sessions/${session.id}`} className="recent-item">
                <span className="recent-title">{session.title}</span>
                <span className="recent-date">{session.date}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {loreEntries.length === 0 && npcs.length === 0 && sessions.length === 0 && (
        <div className="getting-started">
          <h2>Getting Started</h2>
          <p>Your campaign world is empty. Start building it by adding some content:</p>
          <div className="start-links">
            <Link to="/lore" className="start-link">Create your first lore entry</Link>
            <Link to="/npcs" className="start-link">Add an NPC</Link>
            <Link to="/sessions" className="start-link">Log a session</Link>
            <Link to="/map" className="start-link">Pin a location on the map</Link>
          </div>
        </div>
      )}
    </div>
  )
}
