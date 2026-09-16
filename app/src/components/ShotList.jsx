import { useState } from 'react'

const initialShots = [
  { location: 'Mesa Arch, Canyonlands NP', description: 'Sunrise through the arch, wide angle, tripod low to the ground.' },
  { location: 'Dead Horse Point, UT', description: 'Golden hour canyon rim shot, bring ND grad for the sky.' },
  { location: 'Grand View Point, UT', description: 'Midday wide vista, focus on layered rock color.' },
  { location: 'Canyonlands, remote site', description: 'Milky Way — new moon, 20s exposure, ISO 3200.' },
]

export default function ShotList() {
  const [shots, setShots] = useState(initialShots)

  function addShot() {
    const location = prompt('Location:')
    if (!location) return
    const description = prompt('Short description:') || ''
    setShots(prev => [...prev, { location, description }])
  }

  function removeShot(i) {
    setShots(prev => prev.filter((_, idx) => idx !== i))
  }

  return (
    <div className="card card-shot-list">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        <h3>Shot List</h3>
        <button className="card-header-action" onClick={addShot}>+ Add shot</button>
      </div>

      <div className="shot-list">
        {shots.map(({ location, description }, i) => (
          <div className="shot-item" key={location + i}>
            <div className="shot-item-body">
              <strong>{location}</strong>
              <span>{description}</span>
            </div>
            <button
              className="location-remove"
              aria-label={`Remove ${location}`}
              onClick={() => removeShot(i)}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
