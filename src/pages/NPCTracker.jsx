import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import './Pages.css'

const ALIGNMENTS = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil', 'Unknown'
]

const ATTITUDES = ['Friendly', 'Neutral', 'Hostile', 'Unknown']

export default function NPCTracker() {
  const [npcs, setNpcs] = useLocalStorage('march-npcs', [])
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [attitudeFilter, setAttitudeFilter] = useState('All')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', race: '', class: '', location: '', alignment: 'Unknown',
    attitude: 'Neutral', description: '', notes: '', alive: true
  })

  const filtered = npcs.filter(npc => {
    const matchSearch = npc.name.toLowerCase().includes(search.toLowerCase()) ||
      npc.location.toLowerCase().includes(search.toLowerCase())
    const matchAttitude = attitudeFilter === 'All' || npc.attitude === attitudeFilter
    return matchSearch && matchAttitude
  })

  function handleSubmit(e) {
    e.preventDefault()
    const npc = { ...form, id: generateId(), createdAt: new Date().toISOString() }
    setNpcs([npc, ...npcs])
    setForm({ name: '', race: '', class: '', location: '', alignment: 'Unknown', attitude: 'Neutral', description: '', notes: '', alive: true })
    setShowForm(false)
  }

  return (
    <div>
      <PageHeader title="NPCs">
        <Button onClick={() => setShowForm(true)}>+ New NPC</Button>
      </PageHeader>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search NPCs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tags">
          {['All', ...ATTITUDES].map(att => (
            <button
              key={att}
              className={`filter-tag ${attitudeFilter === att ? 'active' : ''}`}
              onClick={() => setAttitudeFilter(att)}
            >
              {att}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><p>No NPCs found. Add characters your party has met!</p></div>
      ) : (
        <div className="card-grid">
          {filtered.map(npc => (
            <Card key={npc.id} onClick={() => navigate(`/npcs/${npc.id}`)}>
              <div className="npc-card-header">
                <h3 className="card-title">{npc.name}</h3>
                {!npc.alive && <span className="dead-badge">Deceased</span>}
              </div>
              <div className="npc-meta">
                {npc.race && <span>{npc.race}</span>}
                {npc.class && <span>{npc.class}</span>}
              </div>
              {npc.location && <p className="card-location">📍 {npc.location}</p>}
              <div className="npc-badges">
                <span className={`attitude-badge attitude-${npc.attitude.toLowerCase()}`}>{npc.attitude}</span>
                <span className="alignment-badge">{npc.alignment}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="New NPC" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Race</label>
                <input value={form.race} onChange={(e) => setForm({ ...form, race: e.target.value })} placeholder="e.g. Human, Elf, Dwarf" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Class</label>
                <input value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} placeholder="e.g. Merchant, Knight" />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Alignment</label>
                <select value={form.alignment} onChange={(e) => setForm({ ...form, alignment: e.target.value })}>
                  {ALIGNMENTS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Attitude</label>
                <select value={form.attitude} onChange={(e) => setForm({ ...form, attitude: e.target.value })}>
                  {ATTITUDES.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Physical appearance, personality..." />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Party interactions, secrets, quests..." />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Create NPC</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
