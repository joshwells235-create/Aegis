import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { formatDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import './Pages.css'

const ALIGNMENTS = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil', 'Unknown'
]
const ATTITUDES = ['Friendly', 'Neutral', 'Hostile', 'Unknown']

export default function NPCDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [npcs, setNpcs] = useLocalStorage('march-npcs', [])
  const [editing, setEditing] = useState(false)

  const npc = npcs.find(n => n.id === id)
  const [form, setForm] = useState(npc || {})

  if (!npc) {
    return <div className="empty-state"><p>NPC not found.</p></div>
  }

  function handleSave(e) {
    e.preventDefault()
    setNpcs(npcs.map(n => n.id === id ? { ...form, updatedAt: new Date().toISOString() } : n))
    setEditing(false)
  }

  function handleDelete() {
    if (window.confirm(`Delete ${npc.name}?`)) {
      setNpcs(npcs.filter(n => n.id !== id))
      navigate('/npcs')
    }
  }

  function toggleAlive() {
    const updated = { ...npc, alive: !npc.alive }
    setNpcs(npcs.map(n => n.id === id ? updated : n))
    setForm(updated)
  }

  if (editing) {
    return (
      <div>
        <PageHeader title={`Edit: ${npc.name}`}>
          <Button variant="secondary" onClick={() => { setForm(npc); setEditing(false) }}>Cancel</Button>
        </PageHeader>
        <form onSubmit={handleSave} className="detail-form">
          <div className="form-row">
            <div className="form-group"><label>Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>Race</label><input value={form.race} onChange={(e) => setForm({ ...form, race: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Class</label><input value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} /></div>
            <div className="form-group"><label>Location</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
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
          <div className="form-group"><label>Description</label><textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group"><label>Notes</label><textarea rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div className="form-actions"><Button type="submit">Save Changes</Button></div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={npc.name}>
        <Button variant="secondary" onClick={() => navigate('/npcs')}>Back</Button>
        <Button variant="secondary" onClick={toggleAlive}>{npc.alive ? 'Mark Deceased' : 'Mark Alive'}</Button>
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </PageHeader>
      <div className="detail-content">
        <div className="detail-meta">
          {!npc.alive && <span className="dead-badge">Deceased</span>}
          <span className={`attitude-badge attitude-${npc.attitude.toLowerCase()}`}>{npc.attitude}</span>
          <span className="alignment-badge">{npc.alignment}</span>
          <span className="detail-date">Added {formatDate(npc.createdAt)}</span>
        </div>
        <div className="npc-detail-grid">
          <div className="npc-detail-section">
            <h3>Identity</h3>
            <div className="detail-field"><span>Race:</span> {npc.race || 'Unknown'}</div>
            <div className="detail-field"><span>Class:</span> {npc.class || 'Unknown'}</div>
            <div className="detail-field"><span>Location:</span> {npc.location || 'Unknown'}</div>
          </div>
          {npc.description && (
            <div className="npc-detail-section">
              <h3>Description</h3>
              <div className="detail-body">
                {npc.description.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
              </div>
            </div>
          )}
          {npc.notes && (
            <div className="npc-detail-section">
              <h3>Notes</h3>
              <div className="detail-body">
                {npc.notes.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
