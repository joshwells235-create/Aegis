import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId, formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

export default function SessionNotes() {
  const [sessions, setSessions] = useLocalStorage('march-sessions', [])
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', date: new Date().toISOString().split('T')[0],
    summary: '', notes: '', highlights: ''
  })

  const sorted = [...sessions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter(s =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.summary.toLowerCase().includes(search.toLowerCase())
    )

  function handleSubmit(e) {
    e.preventDefault()
    const sessionNum = sessions.length + 1
    const session = {
      ...form,
      id: generateId(),
      number: sessionNum,
      createdAt: new Date().toISOString()
    }
    setSessions([...sessions, session])
    setForm({ title: '', date: new Date().toISOString().split('T')[0], summary: '', notes: '', highlights: '' })
    setShowForm(false)
  }

  return (
    <div>
      <PageHeader title="Session Notes">
        <Button onClick={() => setShowForm(true)}>+ New Session</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search sessions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state"><p>No sessions logged yet. Record your adventures!</p></div>
      ) : (
        <div className="session-list">
          {sorted.map(session => (
            <Card key={session.id} onClick={() => navigate(`/sessions/${session.id}`)}>
              <div className="session-card-header">
                <span className="session-number">Session #{session.number}</span>
                <span className="session-date">{formatDate(session.date)}</span>
              </div>
              <h3 className="card-title">{session.title}</h3>
              {session.summary && <p className="card-summary">{session.summary}</p>}
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="New Session" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group" style={{ flex: 2 }}>
                <label>Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. The Dragon's Lair" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Summary</label>
              <input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Brief recap of the session..." />
            </div>
            <div className="form-group">
              <label>Session Notes</label>
              <textarea rows={8} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Detailed notes from the session..." />
            </div>
            <div className="form-group">
              <label>Highlights &amp; Key Moments</label>
              <textarea rows={3} value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} placeholder="Memorable moments, clutch rolls, funny quotes..." />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Log Session</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
