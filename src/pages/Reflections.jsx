import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFirestore } from '../hooks/useFirestore'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

const PROMPTS = [
  'What leadership moment stood out this week?',
  'How did I handle a difficult conversation?',
  'What did I learn about myself as a leader today?',
  'How did I demonstrate one of my strengths?',
  'Where did I step outside my comfort zone?',
  'What feedback did I receive and how did I respond?',
]

export default function Reflections() {
  const { data: reflections, add } = useFirestore('reflections')
  const { data: goals } = useFirestore('goals')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [moodFilter, setMoodFilter] = useState('All')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', date: new Date().toISOString().split('T')[0],
    mood: 'neutral', prompt: '', content: '', tags: [], goalId: ''
  })
  const [tagInput, setTagInput] = useState('')

  const filtered = reflections.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.content || '').toLowerCase().includes(search.toLowerCase())
    const matchMood = moodFilter === 'All' || r.mood === moodFilter
    return matchSearch && matchMood
  })

  async function handleSubmit(e) {
    e.preventDefault()
    await add(form)
    setForm({
      title: '', date: new Date().toISOString().split('T')[0],
      mood: 'neutral', prompt: '', content: '', tags: [], goalId: ''
    })
    setShowForm(false)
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

  const moodLabels = { positive: 'Positive', neutral: 'Neutral', challenging: 'Challenging' }

  return (
    <div>
      <PageHeader title="Reflections">
        <Button onClick={() => setShowForm(true)}>+ New Reflection</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search reflections..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tags">
          {['All', 'positive', 'neutral', 'challenging'].map(mood => (
            <button
              key={mood}
              className={`filter-tag ${moodFilter === mood ? 'active' : ''}`}
              onClick={() => setMoodFilter(mood)}
            >
              {mood === 'All' ? 'All' : moodLabels[mood]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><p>No reflections yet. Journal your leadership experiences!</p></div>
      ) : (
        <div className="list-layout">
          {filtered.map(reflection => (
            <Card key={reflection.id} onClick={() => navigate(`/reflections/${reflection.id}`)}>
              <div className="list-card-header">
                <span className={`mood-badge mood-${reflection.mood}`}>
                  {moodLabels[reflection.mood] || reflection.mood}
                </span>
                <span className="card-meta">{formatDate(reflection.date)}</span>
              </div>
              <h3 className="card-title">{reflection.title}</h3>
              {reflection.content && <p className="card-summary">{reflection.content}</p>}
              {reflection.tags && reflection.tags.length > 0 && (
                <div className="card-tags">
                  {reflection.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="New Reflection" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Week 3 Reflection"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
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
              <label>Guided Prompt (optional)</label>
              <select value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })}>
                <option value="">Choose a prompt...</option>
                {PROMPTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            {form.prompt && (
              <div className="highlight-box" style={{ marginBottom: '18px', fontSize: '0.9rem' }}>
                {form.prompt}
              </div>
            )}
            <div className="form-group">
              <label>Linked Goal (optional)</label>
              <select value={form.goalId} onChange={(e) => setForm({ ...form, goalId: e.target.value })}>
                <option value="">None</option>
                {goals.filter(g => g.status === 'active').map(g => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Your Reflection</label>
              <textarea
                rows={6}
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Write your reflection here..."
              />
            </div>
            <div className="form-group">
              <label>Tags (press Enter to add)</label>
              <div className="tag-input-container">
                {form.tags.map(t => (
                  <span key={t} className="tag">
                    {t}
                    <button type="button" onClick={() =>
                      setForm({ ...form, tags: form.tags.filter(x => x !== t) })
                    }>&times;</button>
                  </span>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={addTag}
                  placeholder="Add tag..."
                  style={{ flex: 1, minWidth: '100px' }}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Save Reflection</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
