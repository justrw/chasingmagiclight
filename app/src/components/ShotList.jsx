import { useState } from 'react'
import { GOOGLE_MAPS_API_KEY } from '../googleMaps'
import PlaceSearchInput from './PlaceSearchInput'

const RemoveIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function formatShotWhen(date, time) {
  if (!date) return ''
  const d = new Date(time ? `${date}T${time}` : date)
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (!time) return dateStr
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${dateStr} · ${timeStr}`
}

function AddShotControl({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState(null)
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(todayStr)
  const [time, setTime] = useState('')

  function reset() {
    setOpen(false)
    setPlace(null)
    setDescription('')
    setDate(todayStr())
    setTime('')
  }

  function submit() {
    if (!place) return
    onAdd({
      location: place.name,
      description,
      lat: place.position.lat,
      lng: place.position.lng,
      date,
      time,
    })
    reset()
  }

  if (!open) {
    return (
      <button className="card-header-action" onClick={() => setOpen(true)}>
        + Add shot
      </button>
    )
  }

  return (
    <div className="shot-search">
      {!place ? (
        <PlaceSearchInput className="location-search-el" onSelect={setPlace} />
      ) : (
        <>
          <span className="shot-search-place">{place.name}</span>
          <input
            type="text"
            placeholder="Short description…"
            value={description}
            onChange={e => setDescription(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            autoFocus
          />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            title="When to take this shot"
          />
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            title="Time of shot (optional)"
          />
          <button type="button" className="card-header-action" onClick={submit}>Add</button>
        </>
      )}
      <button type="button" className="location-search-cancel" aria-label="Cancel" onClick={reset}>
        <RemoveIcon />
      </button>
    </div>
  )
}

function LegacyAddShotControl({ onAdd }) {
  function addByPrompt() {
    const location = prompt('Location:')
    if (!location) return
    const description = prompt('Short description:') || ''
    const date = prompt('Shoot date (YYYY-MM-DD), or leave blank to skip the calendar:') || ''
    const time = date ? prompt('Shoot time (HH:MM, 24h), or leave blank:') || '' : ''
    onAdd({ location, description, date: date || undefined, time: time || undefined })
  }

  return (
    <button className="card-header-action" onClick={addByPrompt}>
      + Add shot
    </button>
  )
}

export default function ShotList({ shots, onAdd, onRemove }) {
  return (
    <div className="card card-shot-list" id="section-shots">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        <h3>Shot List</h3>
        {GOOGLE_MAPS_API_KEY ? (
          <AddShotControl onAdd={onAdd} />
        ) : (
          <LegacyAddShotControl onAdd={onAdd} />
        )}
      </div>

      <div className="shot-list">
        {shots.map(({ id, location, description, date, time }) => (
          <div className="shot-item" key={id}>
            <div className="shot-item-body">
              <div className="shot-item-title">
                <strong>{location}</strong>
                {date && <span className="shot-item-when">{formatShotWhen(date, time)}</span>}
              </div>
              <span>{description}</span>
            </div>
            <button
              className="location-remove"
              aria-label={`Remove ${location}`}
              onClick={() => onRemove(id)}
            >
              <RemoveIcon />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
