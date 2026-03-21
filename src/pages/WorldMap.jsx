import { useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import Modal from '../components/Modal'
import 'leaflet/dist/leaflet.css'
import './Pages.css'
import './WorldMap.css'

const LOCATION_TYPES = ['City', 'Town', 'Village', 'Dungeon', 'Landmark', 'Wilderness', 'Ruins', 'Other']

const locationIcons = {
  City: '🏰', Town: '🏘', Village: '🏠', Dungeon: '💀',
  Landmark: '⭐', Wilderness: '🌲', Ruins: '🏚', Other: '📍'
}

function createIcon(type) {
  return L.divIcon({
    className: 'map-marker',
    html: `<div class="marker-icon">${locationIcons[type] || '📍'}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng) })
  return null
}

export default function WorldMap() {
  const [locations, setLocations] = useLocalStorage('march-locations', [])
  const [showForm, setShowForm] = useState(false)
  const [selectedPos, setSelectedPos] = useState(null)
  const [editId, setEditId] = useState(null)
  const mapRef = useRef()

  const [form, setForm] = useState({
    name: '', type: 'City', description: '', notes: ''
  })

  function handleMapClick(latlng) {
    setSelectedPos(latlng)
    setEditId(null)
    setForm({ name: '', type: 'City', description: '', notes: '' })
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (editId) {
      setLocations(locations.map(loc =>
        loc.id === editId ? { ...loc, ...form } : loc
      ))
    } else {
      const location = {
        ...form,
        id: generateId(),
        lat: selectedPos.lat,
        lng: selectedPos.lng,
        createdAt: new Date().toISOString()
      }
      setLocations([...locations, location])
    }
    setShowForm(false)
    setEditId(null)
  }

  function handleEdit(loc) {
    setEditId(loc.id)
    setForm({ name: loc.name, type: loc.type, description: loc.description, notes: loc.notes })
    setShowForm(true)
  }

  function handleDelete(id) {
    if (window.confirm('Delete this location?')) {
      setLocations(locations.filter(l => l.id !== id))
    }
  }

  return (
    <div>
      <PageHeader title="World Map">
        <span className="map-hint">Click the map to add a location</span>
      </PageHeader>

      <div className="map-wrapper">
        <MapContainer
          center={[0, 0]}
          zoom={3}
          className="world-map"
          ref={mapRef}
          maxBounds={[[-90, -180], [90, 180]]}
        >
          <TileLayer
            attribution='&copy; Stamen Watercolor'
            url="https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg"
          />
          <MapClickHandler onMapClick={handleMapClick} />
          {locations.map(loc => (
            <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={createIcon(loc.type)}>
              <Popup>
                <div className="map-popup">
                  <h3>{loc.name}</h3>
                  <span className="popup-type">{loc.type}</span>
                  {loc.description && <p>{loc.description}</p>}
                  {loc.notes && <p className="popup-notes">{loc.notes}</p>}
                  <div className="popup-actions">
                    <button onClick={() => handleEdit(loc)}>Edit</button>
                    <button onClick={() => handleDelete(loc.id)}>Delete</button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {locations.length > 0 && (
        <div className="locations-list">
          <h3>All Locations ({locations.length})</h3>
          <div className="locations-grid">
            {locations.map(loc => (
              <div key={loc.id} className="location-item" onClick={() => {
                mapRef.current?.flyTo([loc.lat, loc.lng], 6)
              }}>
                <span className="location-icon">{locationIcons[loc.type]}</span>
                <div>
                  <strong>{loc.name}</strong>
                  <span className="location-type">{loc.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <Modal title={editId ? 'Edit Location' : 'New Location'} onClose={() => { setShowForm(false); setEditId(null) }}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Silverhold" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {LOCATION_TYPES.map(t => <option key={t} value={t}>{locationIcons[t]} {t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this place?" />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Party interactions, quests, secrets..." />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => { setShowForm(false); setEditId(null) }}>Cancel</Button>
              <Button type="submit">{editId ? 'Save Changes' : 'Add Location'}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
