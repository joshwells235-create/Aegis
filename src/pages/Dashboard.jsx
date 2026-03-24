import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Target, ClipboardList, BookOpen, GraduationCap, FileText, Crosshair, Activity, PenLine } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useFirestore } from '../hooks/useFirestore'
import { getCapstone } from '../firebase'
import './Dashboard.css'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const { data: goals } = useFirestore('goals')
  const { data: actions } = useFirestore('actions')
  const { data: reflections } = useFirestore('reflections')
  const { data: assessments } = useFirestore('assessments')
  const [capstone, setCapstone] = useState(null)

  const displayName = profile?.name || user?.displayName || 'Participant'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    if (user) {
      getCapstone(user.uid).then(setCapstone)
    }
  }, [user])

  const steps = [
    {
      label: 'Upload Assessments',
      description: 'Give your AI coaches context about your leadership style.',
      icon: FileText,
      done: assessments.length > 0,
      link: '/coach'
    },
    {
      label: 'Set Growth Goals',
      description: 'Define what you want to achieve.',
      icon: Crosshair,
      done: goals.length > 0,
      link: '/goals'
    },
    {
      label: 'Log an Action',
      description: 'Record your daily leadership actions.',
      icon: Activity,
      done: actions.length > 0,
      link: '/actions'
    },
    {
      label: 'Write a Reflection',
      description: 'Journal your experiences and learn from them.',
      icon: PenLine,
      done: reflections.length > 0,
      link: '/reflections'
    }
  ]

  const completedCount = steps.filter(s => s.done).length

  const recentActions = [...actions].slice(0, 3)

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <h1>Welcome to your<br />Leadership Journey, {firstName}</h1>
        <p className="dashboard-tagline">
          Translate your assessment insights into actionable SMART goals, and
          log your progress to build your final Capstone presentation.
        </p>
      </div>

      <div className="getting-started">
        <div className="getting-started-header">
          <div>
            <h2>Getting Started Guide</h2>
            <p>Follow these steps to unlock the full power of your AI coaches.</p>
          </div>
          <span className="progress-badge">{completedCount} of {steps.length} Completed</span>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <Link to={step.link} key={step.label} className="step-card">
              <div className="step-icon-wrap">
                <div className={`step-icon ${step.done ? 'step-done' : ''}`}>
                  <step.icon size={24} />
                </div>
                {step.done && (
                  <div className="step-check">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="8" fill="#2563eb"/>
                      <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
                {!step.done && (
                  <div className="step-check">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7.5" stroke="#d1d5db"/>
                    </svg>
                  </div>
                )}
              </div>
              <h3>{step.label}</h3>
              <p>{step.description}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <Link to="/goals" className="stat-card">
          <div className="stat-icon-wrap"><Target size={22} /></div>
          <span className="stat-number">{goals.length}</span>
          <span className="stat-label">Growth Goals</span>
        </Link>
        <Link to="/actions" className="stat-card">
          <div className="stat-icon-wrap"><ClipboardList size={22} /></div>
          <span className="stat-number">{actions.length}</span>
          <span className="stat-label">Actions Logged</span>
        </Link>
        <Link to="/reflections" className="stat-card">
          <div className="stat-icon-wrap"><BookOpen size={22} /></div>
          <span className="stat-number">{reflections.length}</span>
          <span className="stat-label">Reflections</span>
        </Link>
        <Link to="/capstone" className="stat-card">
          <div className="stat-icon-wrap"><GraduationCap size={22} /></div>
          <span className="stat-number">{capstone?.sections?.length || 0}</span>
          <span className="stat-label">Capstone Sections</span>
        </Link>
      </div>

      {recentActions.length > 0 && (
        <div className="recent-section">
          <h2>Recent Actions</h2>
          <div className="recent-list">
            {recentActions.map(action => (
              <Link key={action.id} to={`/actions/${action.id}`} className="recent-item">
                <span className="recent-title">{action.title}</span>
                <span className="recent-date">{action.date}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
