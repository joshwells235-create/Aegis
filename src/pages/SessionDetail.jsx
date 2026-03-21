import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

export default function SessionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sessions, setSessions] = useLocalStorage('march-sessions', [])
  const [editing, setEditing] = useState(false)

  const session = sessions.find(s => s.id === id)
  const [form, setForm] = useState(session || {})

  if (!session) {
    return <div className="empty-state"><p>Session not found.</p></div>
  }

  function handleSave(e) {
    e.preventDefault()
    setSessions(sessions.map(s => s.id === id ? { ...form, updatedAt: new Date().toISOString() } : s))
    setEditing(false)
  }

  function handleDelete() {
    if (window.confirm('Delete this session?')) {
      setSessions(sessions.filter(s => s.id !== id))
      navigate('/sessions')
    }
  }

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Session">
          <Button variant="secondary" onClick={() => { setForm(session); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}><label>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="form-group" style={{ flex: 1 }}><label>Date</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          </div>
          <div className="form-group"><label>Summary</label><input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
          <div className="form-group"><label>Session Notes</label><textarea rows={10} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div className="form-group"><label>Highlights</label><textarea rows={4} value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} /></div>
          <div className="form-actions"><Button type="submit">Save Changes</Button></div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={`Session #${session.number}: ${session.title}`}>
        <Button variant="secondary" onClick={() => navigate('/sessions')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className="detail-date">{formatDate(session.date)}</span>
        </div>
        {session.summary && <p className="detail-summary">{session.summary}</p>}
        {session.notes && (
          <div className="session-section">
            <h3>Session Notes</h3>
            <div className="detail-body">
              {session.notes.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
            </div>
          </div>
        )}
        {session.highlights && (
          <div className="session-section">
            <h3>Highlights &amp; Key Moments</h3>
            <div className="detail-body highlight-box">
              {session.highlights.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
