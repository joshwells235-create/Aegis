import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, GripVertical } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getCapstone, saveCapstone } from '../firebase'
import { generateId } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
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

export default function CapstoneHelper() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [capstone, setCapstone] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showSetup, setShowSetup] = useState(false)
  const [setupForm, setSetupForm] = useState({ title: '', description: '' })
  const [sectionForm, setSectionForm] = useState({ title: '', type: 'problem', content: '' })

  useEffect(() => {
    if (user) {
      getCapstone(user.uid).then(data => {
        setCapstone(data)
        setLoading(false)
      })
    }
  }, [user])

  async function handleSetup(e) {
    e.preventDefault()
    const newCapstone = {
      ...setupForm,
      status: 'planning',
      sections: [],
      createdAt: new Date().toISOString()
    }
    await saveCapstone(user.uid, newCapstone)
    setCapstone(newCapstone)
    setShowSetup(false)
  }

  async function handleAddSection(e) {
    e.preventDefault()
    const section = {
      ...sectionForm,
      id: generateId(),
      order: (capstone.sections || []).length + 1,
      createdAt: new Date().toISOString()
    }
    const updated = {
      ...capstone,
      sections: [...(capstone.sections || []), section]
    }
    await saveCapstone(user.uid, updated)
    setCapstone(updated)
    setSectionForm({ title: '', type: 'problem', content: '' })
    setShowForm(false)
  }

  async function handleStatusChange(status) {
    const updated = { ...capstone, status }
    await saveCapstone(user.uid, updated)
    setCapstone(updated)
  }

  if (loading) return <div className="empty-state"><p>Loading...</p></div>

  if (!capstone) {
    return (
      <div>
        <PageHeader title="Capstone Helper" />
        <div className="empty-state">
          <p>You haven't set up your capstone project yet.</p>
          <Button onClick={() => setShowSetup(true)} style={{ marginTop: '16px' }}>Start Capstone Project</Button>
        </div>

        {showSetup && (
          <Modal title="Set Up Your Capstone" onClose={() => setShowSetup(false)}>
            <form onSubmit={handleSetup}>
              <div className="form-group">
                <label>Project Title</label>
                <input required value={setupForm.title} onChange={(e) => setSetupForm({ ...setupForm, title: e.target.value })} placeholder="e.g. Leadership Communication Improvement Plan" />
              </div>
              <div className="form-group">
                <label>Project Description</label>
                <textarea rows={4} value={setupForm.description} onChange={(e) => setSetupForm({ ...setupForm, description: e.target.value })} placeholder="Brief overview of your capstone project..." />
              </div>
              <div className="form-actions">
                <Button variant="secondary" onClick={() => setShowSetup(false)}>Cancel</Button>
                <Button type="submit">Create Project</Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    )
  }

  const sections = (capstone.sections || []).sort((a, b) => a.order - b.order)

  return (
    <div>
      <PageHeader title="Capstone Helper">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <select
            value={capstone.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 'var(--radius)', fontSize: '0.85rem' }}
          >
            <option value="planning">Planning</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <Button onClick={() => setShowForm(true)}>
            <Plus size={16} /> Add Section
          </Button>
        </div>
      </PageHeader>

      <div className="detail-content" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '8px' }}>{capstone.title}</h2>
        {capstone.description && <p style={{ color: 'var(--text-secondary)' }}>{capstone.description}</p>}
        <div className="detail-meta" style={{ marginTop: '12px', marginBottom: '0' }}>
          <span className={`status-badge status-${capstone.status === 'in-progress' ? 'active' : capstone.status}`}>
            {capstone.status}
          </span>
          <span className="detail-date">{sections.length} sections</span>
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="empty-state">
          <p>No sections yet. Add your first section to start building your capstone.</p>
        </div>
      ) : (
        <div className="list-layout">
          {sections.map((section, idx) => (
            <Card key={section.id} onClick={() => navigate(`/capstone/${section.id}`)}>
              <div className="list-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                    {idx + 1}.
                  </span>
                  <span className="card-category">{sectionTypeLabels[section.type] || section.type}</span>
                </div>
              </div>
              <h3 className="card-title">{section.title}</h3>
              {section.content && <p className="card-summary">{section.content}</p>}
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="Add Capstone Section" onClose={() => setShowForm(false)}>
          <form onSubmit={handleAddSection}>
            <div className="form-group">
              <label>Section Title</label>
              <input required value={sectionForm.title} onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })} placeholder="e.g. Problem Statement" />
            </div>
            <div className="form-group">
              <label>Section Type</label>
              <select value={sectionForm.type} onChange={(e) => setSectionForm({ ...sectionForm, type: e.target.value })}>
                {SECTION_TYPES.map(t => <option key={t} value={t}>{sectionTypeLabels[t]}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea rows={8} value={sectionForm.content} onChange={(e) => setSectionForm({ ...sectionForm, content: e.target.value })} placeholder="Write your section content..." />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Add Section</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
