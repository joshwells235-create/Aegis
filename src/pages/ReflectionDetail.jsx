import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getSingleDocument, updateDocument, deleteDocument } from '../firebase'
import { useFirestore } from '../hooks/useFirestore'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

export default function ReflectionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: goals } = useFirestore('goals')
  const [reflection, setReflection] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getSingleDocument(user.uid, 'reflections', id).then(doc => {
        setReflection(doc)
        setForm(doc || {})
        setLoading(false)
      })
    }
  }, [user, id])

  if (loading) return <div className="empty-state"><p>Loading...</p></div>
  if (!reflection) return <div className="empty-state"><p>Reflection not found.</p></div>

  async function handleSave(e) {
    e.preventDefault()
    await updateDocument(user.uid, 'reflections', id, form)
    setReflection({ ...reflection, ...form })
    setEditing(false)
  }

  async function handleDelete() {
    if (window.confirm('Delete this reflection?')) {
      await deleteDocument(user.uid, 'reflections', id)
      navigate('/reflections')
    }
  }

  function addTag(e) {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!(form.tags || []).includes(tagInput.trim())) {
        setForm({ ...form, tags: [...(form.tags || []), tagInput.trim()] })
      }
      setTagInput('')
    }
  }

  const moodLabels = { positive: 'Positive', neutral: 'Neutral', challenging: 'Challenging' }
  const linkedGoal = reflection.goalId ? goals.find(g => g.id === reflection.goalId) : null

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Reflection">
          <Button variant="secondary" onClick={() => { setForm(reflection); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-group"><label>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div className="form-group">
              <label>Mood</label>
              <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="challenging">Challenging</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea rows={8} value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Tags</label>
            <div className="tag-input-container">
              {(form.tags || []).map(t => (
                <span key={t} className="tag">
                  {t}
                  <button type="button" onClick={() => setForm({ ...form, tags: form.tags.filter(x => x !== t) })}>&times;</button>
                </span>
              ))}
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="Add tag..." style={{ flex: 1, minWidth: '100px' }} />
            </div>
          </div>
          <div className="form-actions"><Button type="submit">Save Changes</Button></div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={reflection.title}>
        <Button variant="secondary" onClick={() => navigate('/reflections')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className={`mood-badge mood-${reflection.mood}`}>{moodLabels[reflection.mood] || reflection.mood}</span>
          <span className="detail-date">{formatDate(reflection.date)}</span>
        </div>
        {reflection.prompt && (
          <div className="highlight-box" style={{ marginBottom: '20px', fontSize: '0.9rem', fontStyle: 'italic' }}>
            Prompt: {reflection.prompt}
          </div>
        )}
        {linkedGoal && (
          <p className="detail-summary" style={{ fontStyle: 'normal' }}>
            Linked to goal: <strong>{linkedGoal.title}</strong>
          </p>
        )}
        <div className="detail-body">
          {reflection.content.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
        </div>
        {reflection.tags && reflection.tags.length > 0 && (
          <div className="card-tags" style={{ marginTop: '20px' }}>
            {reflection.tags.map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        )}
      </div>
    </div>
  )
}
