import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFirestore } from '../hooks/useFirestore'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

const CATEGORIES = ['Communication', 'Decision Making', 'Team Building', 'Self-Awareness', 'Strategic Thinking', 'Other']

export default function GrowthGoals() {
  const { data: goals, add } = useFirestore('goals')
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', category: 'Communication',
    specific: '', measurable: '', achievable: '', relevant: '', timeBound: '',
    progress: 0, status: 'active'
  })

  const filtered = goals.filter(g => {
    const matchCat = filter === 'All' || g.category === filter
    const matchSearch = g.title.toLowerCase().includes(search.toLowerCase()) ||
      (g.specific || '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  async function handleSubmit(e) {
    e.preventDefault()
    await add(form)
    setForm({
      title: '', category: 'Communication',
      specific: '', measurable: '', achievable: '', relevant: '', timeBound: '',
      progress: 0, status: 'active'
    })
    setShowForm(false)
  }

  return (
    <div>
      <PageHeader title="Growth Goals">
        <Button onClick={() => setShowForm(true)}>+ New Goal</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search goals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tags">
          {['All', ...CATEGORIES].map(cat => (
            <button
              key={cat}
              className={`filter-tag ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No growth goals yet. Define what you want to achieve!</p>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map(goal => (
            <Card key={goal.id} onClick={() => navigate(`/goals/${goal.id}`)}>
              <div className="list-card-header">
                <span className="card-category">{goal.category}</span>
                <span className={`status-badge status-${goal.status}`}>{goal.status}</span>
              </div>
              <h3 className="card-title">{goal.title}</h3>
              {goal.specific && <p className="card-summary">{goal.specific}</p>}
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${goal.progress || 0}%` }} />
              </div>
              <span className="progress-text">{goal.progress || 0}% complete</span>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="New Growth Goal" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Goal Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Improve Active Listening"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Specific - What exactly will you do?</label>
              <textarea
                rows={2}
                value={form.specific}
                onChange={(e) => setForm({ ...form, specific: e.target.value })}
                placeholder="Practice reflective listening in every 1:1 meeting..."
              />
            </div>
            <div className="form-group">
              <label>Measurable - How will you track progress?</label>
              <textarea
                rows={2}
                value={form.measurable}
                onChange={(e) => setForm({ ...form, measurable: e.target.value })}
                placeholder="Get feedback from 3 direct reports..."
              />
            </div>
            <div className="form-group">
              <label>Achievable - What makes this realistic?</label>
              <textarea
                rows={2}
                value={form.achievable}
                onChange={(e) => setForm({ ...form, achievable: e.target.value })}
                placeholder="Start with weekly 1:1s already scheduled..."
              />
            </div>
            <div className="form-group">
              <label>Relevant - Why does this matter?</label>
              <textarea
                rows={2}
                value={form.relevant}
                onChange={(e) => setForm({ ...form, relevant: e.target.value })}
                placeholder="Aligns with my assessment development areas..."
              />
            </div>
            <div className="form-group">
              <label>Time-Bound - Target date</label>
              <input
                type="date"
                value={form.timeBound}
                onChange={(e) => setForm({ ...form, timeBound: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Create Goal</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
