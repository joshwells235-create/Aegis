import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import GrowthGoals from './pages/GrowthGoals'
import GoalDetail from './pages/GoalDetail'
import ActionLog from './pages/ActionLog'
import ActionDetail from './pages/ActionDetail'
import CapstoneHelper from './pages/CapstoneHelper'
import CapstoneDetail from './pages/CapstoneDetail'
import Reflections from './pages/Reflections'
import ReflectionDetail from './pages/ReflectionDetail'
import AICoach from './pages/AICoach'
import './App.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-screen">Loading...</div>
  if (!user) return <Navigate to="/login" />
  return children
}

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading-screen">Loading...</div>
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/goals" element={<GrowthGoals />} />
          <Route path="/goals/:id" element={<GoalDetail />} />
          <Route path="/actions" element={<ActionLog />} />
          <Route path="/actions/:id" element={<ActionDetail />} />
          <Route path="/capstone" element={<CapstoneHelper />} />
          <Route path="/capstone/:id" element={<CapstoneDetail />} />
          <Route path="/reflections" element={<Reflections />} />
          <Route path="/reflections/:id" element={<ReflectionDetail />} />
          <Route path="/coach" element={<AICoach />} />
          <Route path="/login" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  )
}
