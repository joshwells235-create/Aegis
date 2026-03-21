import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

const CATEGORIES = ['History', 'Location', 'Faction', 'Religion', 'Magic', 'Culture', 'Other']

export default function LoreWiki() {
  const [entries, setEntries] = useLocalStorage('march-lore', [])
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', category: 'History', summary: '', content: '', tags: []
  })
  const [tagInput, setTagInput] = useState('')

  const filtered = entries.filter(e => {
    const matchCat = filter === 'All' || e.category === filter
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.summary.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  function handleSubmit(e) {
    e.preventDefault()
    const entry = { ...form, id: generateId(), createdAt: new Date().toISOString() }
    setEntries([entry, ...entries])
    setForm({ title: '', category: 'History', summary: '', content: '', tags: [] })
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

  return (
    <div>
      <PageHeader title="Lore Wiki">
        <Button onClick={() => setShowForm(true)}>+ New Entry</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search lore..."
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
          <p>No lore entries yet. Start documenting your world!</p>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map(entry => (
            <Card key={entry.id} onClick={() => navigate(`/lore/${entry.id}`)}>
              <span className="card-category">{entry.category}</span>
              <h3 className="card-title">{entry.title}</h3>
              <p className="card-summary">{entry.summary}</p>
              {entry.tags.length > 0 && (
                <div className="card-tags">
                  {entry.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="New Lore Entry" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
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
              <label>Summary</label>
              <input
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="A brief description..."
              />
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea
                rows={6}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Full lore entry..."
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
              <Button type="submit">Create Entry</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
