import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getSingleDocument, updateDocument, deleteDocument } from '../firebase'
import { useFirestore } from '../hooks/useFirestore'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

const CATEGORIES = ['Communication', 'Decision Making', 'Team Building', 'Self-Awareness', 'Strategic Thinking', 'Other']

export default function ActionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: goals } = useFirestore('goals')
  const [action, setAction] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getSingleDocument(user.uid, 'actions', id).then(doc => {
        setAction(doc)
        setForm(doc || {})
        setLoading(false)
      })
    }
  }, [user, id])

  if (loading) return <div className="empty-state"><p>Loading...</p></div>
  if (!action) return <div className="empty-state"><p>Action not found.</p></div>

  async function handleSave(e) {
    e.preventDefault()
    await updateDocument(user.uid, 'actions', id, form)
    setAction({ ...action, ...form })
    setEditing(false)
  }

  async function handleDelete() {
    if (window.confirm('Delete this action?')) {
      await deleteDocument(user.uid, 'actions', id)
      navigate('/actions')
    }
  }

  const linkedGoal = action.goalId ? goals.find(g => g.id === action.goalId) : null

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Action">
          <Button variant="secondary" onClick={() => { setForm(action); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-group"><label>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Impact</label>
              <select value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Linked Goal</label>
              <select value={form.goalId || ''} onChange={(e) => setForm({ ...form, goalId: e.target.value })}>
                <option value="">None</option>
                {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>Description</label><textarea rows={5} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group"><label>Lessons Learned</label><textarea rows={3} value={form.lessonsLearned || ''} onChange={(e) => setForm({ ...form, lessonsLearned: e.target.value })} /></div>
          <div className="form-actions"><Button type="submit">Save Changes</Button></div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={action.title}>
        <Button variant="secondary" onClick={() => navigate('/actions')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className="card-category">{action.category}</span>
          <span className={`impact-badge impact-${action.impact}`}>{action.impact} impact</span>
          <span className="detail-date">{formatDate(action.date)}</span>
        </div>
        {linkedGoal && (
          <p className="detail-summary" style={{ fontStyle: 'normal' }}>
            Linked to goal: <strong>{linkedGoal.title}</strong>
          </p>
        )}
        {action.description && (
          <div className="detail-section">
            <h3>Description</h3>
            <div className="detail-body">
              {action.description.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
            </div>
          </div>
        )}
        {action.lessonsLearned && (
          <div className="detail-section">
            <h3>Lessons Learned</h3>
            <div className="detail-body highlight-box">
              {action.lessonsLearned.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
