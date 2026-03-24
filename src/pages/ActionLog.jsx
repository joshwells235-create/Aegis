import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFirestore } from '../hooks/useFirestore'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

const CATEGORIES = ['Communication', 'Decision Making', 'Team Building', 'Self-Awareness', 'Strategic Thinking', 'Other']

export default function ActionLog() {
  const { data: actions, add } = useFirestore('actions')
  const { data: goals } = useFirestore('goals')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', date: new Date().toISOString().split('T')[0],
    category: 'Communication', description: '', goalId: '',
    impact: 'medium', lessonsLearned: ''
  })

  const filtered = actions
    .filter(a => {
      const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
        (a.description || '').toLowerCase().includes(search.toLowerCase())
      const matchCategory = categoryFilter === 'All' || a.category === categoryFilter
      return matchSearch && matchCategory
    })

  async function handleSubmit(e) {
    e.preventDefault()
    await add(form)
    setForm({
      title: '', date: new Date().toISOString().split('T')[0],
      category: 'Communication', description: '', goalId: '',
      impact: 'medium', lessonsLearned: ''
    })
    setShowForm(false)
  }

  function getGoalTitle(goalId) {
    const goal = goals.find(g => g.id === goalId)
    return goal ? goal.title : null
  }

  return (
    <div>
      <PageHeader title="Action Log">
        <Button onClick={() => setShowForm(true)}>+ Log Action</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search actions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tags">
          {['All', ...CATEGORIES].map(cat => (
            <button
              key={cat}
              className={`filter-tag ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><p>No actions logged yet. Record your leadership actions!</p></div>
      ) : (
        <div className="list-layout">
          {filtered.map(action => (
            <Card key={action.id} onClick={() => navigate(`/actions/${action.id}`)}>
              <div className="list-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="card-category">{action.category}</span>
                  <span className={`impact-badge impact-${action.impact}`}>{action.impact} impact</span>
                </div>
                <span className="card-meta">{formatDate(action.date)}</span>
              </div>
              <h3 className="card-title">{action.title}</h3>
              {action.description && <p className="card-summary">{action.description}</p>}
              {action.goalId && getGoalTitle(action.goalId) && (
                <p className="card-meta" style={{ marginTop: '8px' }}>Goal: {getGoalTitle(action.goalId)}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="Log an Action" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>What did you do?</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Led team standup with open-ended questions"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Impact Level</label>
                <select value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label>Linked Goal (optional)</label>
                <select value={form.goalId} onChange={(e) => setForm({ ...form, goalId: e.target.value })}>
                  <option value="">None</option>
                  {goals.filter(g => g.status === 'active').map(g => (
                    <option key={g.id} value={g.id}>{g.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what you did and the context..."
              />
            </div>
            <div className="form-group">
              <label>Lessons Learned</label>
              <textarea
                rows={3}
                value={form.lessonsLearned}
                onChange={(e) => setForm({ ...form, lessonsLearned: e.target.value })}
                placeholder="What did you learn from this experience?"
              />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Log Action</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
