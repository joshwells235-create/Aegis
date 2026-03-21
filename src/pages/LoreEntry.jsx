import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

const CATEGORIES = ['History', 'Location', 'Faction', 'Religion', 'Magic', 'Culture', 'Other']

export default function LoreEntry() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [entries, setEntries] = useLocalStorage('march-lore', [])
  const [editing, setEditing] = useState(false)

  const entry = entries.find(e => e.id === id)
  const [form, setForm] = useState(entry || {})
  const [tagInput, setTagInput] = useState('')

  if (!entry) {
    return <div className="empty-state"><p>Entry not found.</p></div>
  }

  function handleSave(e) {
    e.preventDefault()
    setEntries(entries.map(en => en.id === id ? { ...form, updatedAt: new Date().toISOString() } : en))
    setEditing(false)
  }

  function handleDelete() {
    if (window.confirm('Delete this lore entry?')) {
      setEntries(entries.filter(en => en.id !== id))
      navigate('/lore')
    }
  }

  function addTag(e) {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!form.tags.includes(tagInput.trim())) {
        setForm({ ...form, tags: [...form.tags, tagInput.trim()] })
      }
      setTagInput('')
    }
  }

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Entry">
          <Button variant="secondary" onClick={() => { setForm(entry); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-group">
            <label>Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Summary</label>
            <input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea rows={10} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Tags</label>
            <div className="tag-input-container">
              {form.tags.map(t => (
                <span key={t} className="tag">
                  {t}
                  <button type="button" onClick={() => setForm({ ...form, tags: form.tags.filter(x => x !== t) })}>&times;</button>
                </span>
              ))}
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="Add tag..." style={{ flex: 1, minWidth: '100px' }} />
            </div>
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
      <PageHeader title={entry.title}>
        <Button variant="secondary" onClick={() => navigate('/lore')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className="card-category">{entry.category}</span>
          <span className="detail-date">Created {formatDate(entry.createdAt)}</span>
        </div>
        {entry.summary && <p className="detail-summary">{entry.summary}</p>}
        {entry.tags.length > 0 && (
          <div className="card-tags">{entry.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
        )}
        <div className="detail-body">
          {entry.content.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
        </div>
      </div>
    </div>
  )
}
