import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import LoreWiki from './pages/LoreWiki'
import LoreEntry from './pages/LoreEntry'
import NPCTracker from './pages/NPCTracker'
import NPCDetail from './pages/NPCDetail'
import SessionNotes from './pages/SessionNotes'
import SessionDetail from './pages/SessionDetail'
import WorldMap from './pages/WorldMap'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/lore" element={<LoreWiki />} />
          <Route path="/lore/:id" element={<LoreEntry />} />
          <Route path="/npcs" element={<NPCTracker />} />
          <Route path="/npcs/:id" element={<NPCDetail />} />
          <Route path="/sessions" element={<SessionNotes />} />
          <Route path="/sessions/:id" element={<SessionDetail />} />
          <Route path="/map" element={<WorldMap />} />
        </Routes>
      </main>
    </div>
  )
}
