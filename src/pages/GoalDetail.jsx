import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getSingleDocument, updateDocument, deleteDocument } from '../firebase'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

const CATEGORIES = ['Communication', 'Decision Making', 'Team Building', 'Self-Awareness', 'Strategic Thinking', 'Other']

export default function GoalDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [goal, setGoal] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getSingleDocument(user.uid, 'goals', id).then(doc => {
        setGoal(doc)
        setForm(doc || {})
        setLoading(false)
      })
    }
  }, [user, id])

  if (loading) return <div className="empty-state"><p>Loading...</p></div>
  if (!goal) return <div className="empty-state"><p>Goal not found.</p></div>

  async function handleSave(e) {
    e.preventDefault()
    await updateDocument(user.uid, 'goals', id, form)
    setGoal({ ...goal, ...form })
    setEditing(false)
  }

  async function handleDelete() {
    if (window.confirm('Delete this goal?')) {
      await deleteDocument(user.uid, 'goals', id)
      navigate('/goals')
    }
  }

  async function handleProgressChange(value) {
    const progress = parseInt(value)
    const status = progress >= 100 ? 'completed' : goal.status === 'completed' ? 'active' : goal.status
    await updateDocument(user.uid, 'goals', id, { progress, status })
    setGoal({ ...goal, progress, status })
    setForm({ ...form, progress, status })
  }

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Goal">
          <Button variant="secondary" onClick={() => { setForm(goal); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-group">
            <label>Goal Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Specific</label>
            <textarea rows={2} value={form.specific || ''} onChange={(e) => setForm({ ...form, specific: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Measurable</label>
            <textarea rows={2} value={form.measurable || ''} onChange={(e) => setForm({ ...form, measurable: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Achievable</label>
            <textarea rows={2} value={form.achievable || ''} onChange={(e) => setForm({ ...form, achievable: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Relevant</label>
            <textarea rows={2} value={form.relevant || ''} onChange={(e) => setForm({ ...form, relevant: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Time-Bound</label>
            <input type="date" value={form.timeBound || ''} onChange={(e) => setForm({ ...form, timeBound: e.target.value })} />
          </div>
          <div className="form-actions">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={goal.title}>
        <Button variant="secondary" onClick={() => navigate('/goals')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className="card-category">{goal.category}</span>
          <span className={`status-badge status-${goal.status}`}>{goal.status}</span>
          <span className="detail-date">Created {formatDate(goal.createdAt)}</span>
          {goal.timeBound && <span className="detail-date">Due: {formatDate(goal.timeBound)}</span>}
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Progress</label>
            <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{goal.progress || 0}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={goal.progress || 0}
            onChange={(e) => handleProgressChange(e.target.value)}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
        </div>

        <div className="smart-fields">
          {goal.specific && (
            <div className="smart-field">
              <div className="smart-field-label">Specific</div>
              <div className="smart-field-value">{goal.specific}</div>
            </div>
          )}
          {goal.measurable && (
            <div className="smart-field">
              <div className="smart-field-label">Measurable</div>
              <div className="smart-field-value">{goal.measurable}</div>
            </div>
          )}
          {goal.achievable && (
            <div className="smart-field">
              <div className="smart-field-label">Achievable</div>
              <div className="smart-field-value">{goal.achievable}</div>
            </div>
          )}
          {goal.relevant && (
            <div className="smart-field">
              <div className="smart-field-label">Relevant</div>
              <div className="smart-field-value">{goal.relevant}</div>
            </div>
          )}
          {goal.timeBound && (
            <div className="smart-field">
              <div className="smart-field-label">Time-Bound</div>
              <div className="smart-field-value">{formatDate(goal.timeBound)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
