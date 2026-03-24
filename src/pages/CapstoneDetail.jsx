import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getCapstone, saveCapstone } from '../firebase'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

const SECTION_TYPES = ['problem', 'literature', 'action-plan', 'evidence', 'reflection', 'custom']
const sectionTypeLabels = {
  'problem': 'Problem Statement',
  'literature': 'Literature Review',
  'action-plan': 'Action Plan',
  'evidence': 'Evidence & Data',
  'reflection': 'Reflection',
  'custom': 'Custom Section'
}

export default function CapstoneDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [capstone, setCapstone] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      getCapstone(user.uid).then(data => {
        setCapstone(data)
        const section = data?.sections?.find(s => s.id === id)
        setForm(section || {})
        setLoading(false)
      })
    }
  }, [user, id])

  const section = capstone?.sections?.find(s => s.id === id)

  if (loading) return <div className="empty-state"><p>Loading...</p></div>
  if (!section) return <div className="empty-state"><p>Section not found.</p></div>

  async function handleSave(e) {
    e.preventDefault()
    const updatedSections = capstone.sections.map(s =>
      s.id === id ? { ...form, updatedAt: new Date().toISOString() } : s
    )
    const updated = { ...capstone, sections: updatedSections }
    await saveCapstone(user.uid, updated)
    setCapstone(updated)
    setEditing(false)
  }

  async function handleDelete() {
    if (window.confirm('Delete this section?')) {
      const updatedSections = capstone.sections.filter(s => s.id !== id)
        .map((s, idx) => ({ ...s, order: idx + 1 }))
      const updated = { ...capstone, sections: updatedSections }
      await saveCapstone(user.uid, updated)
      navigate('/capstone')
    }
  }

  if (editing) {
    return (
      <div>
        <PageHeader title="Edit Section">
          <Button variant="secondary" onClick={() => { setForm(section); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-group">
            <label>Section Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Section Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {SECTION_TYPES.map(t => <option key={t} value={t}>{sectionTypeLabels[t]}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea rows={12} value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="form-actions"><Button type="submit">Save Changes</Button></div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={section.title}>
        <Button variant="secondary" onClick={() => navigate('/capstone')}>Back</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          <span className="card-category">{sectionTypeLabels[section.type] || section.type}</span>
          <span className="detail-date">Section {section.order}</span>
          {section.createdAt && <span className="detail-date">Created {formatDate(section.createdAt)}</span>}
        </div>
        <div className="detail-body">
          {(section.content || 'No content yet.').split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
        </div>
      </div>
    </div>
  )
}
