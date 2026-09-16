const items = [
  { time: '5:45 AM', label: 'Sunrise at Mesa Arch',        gold: true  },
  { time: '9:00 AM', label: 'Island in the Sky drive',      gold: false },
  { time: '12:30 PM', label: 'Grand View Point hike',       gold: false },
  { time: '6:00 PM', label: 'Golden hour — Dead Horse Point', gold: true },
  { time: '9:00 PM', label: 'Milky Way shoot',              gold: false },
]

export default function Itinerary() {
  return (
    <div className="card">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <h3>Daily Itinerary</h3>
        <span className="card-header-sub">Thursday, Apr 3</span>
      </div>
      <div className="itinerary-list">
        {items.map(({ time, label, gold }) => (
          <div className="itinerary-item" key={time}>
            <span className="it-time">{time}</span>
            <span className={`it-dot${gold ? ' it-dot-gold' : ''}`} />
            <span className="it-label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
