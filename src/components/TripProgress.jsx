const CIRCUMFERENCE = 2 * Math.PI * 32 // r=32

export default function TripProgress({ destination = 'Canyonlands, Utah', daysLeft = 5, pct = 65, stats = [] }) {
  const offset = CIRCUMFERENCE * (1 - pct / 100)

  return (
    <div className="card">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
        <h3>Trip Progress</h3>
      </div>
      <div className="trip-progress-body">
        <div className="trip-info">
          <div className="trip-label">Current Trip</div>
          <div className="trip-destination">{destination}</div>
          <div className="trip-days">{daysLeft} days left</div>
          <div className="trip-stats">
            {stats.map(({ label, value }) => (
              <div className="trip-stat" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="trip-ring">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="none" stroke="#EAE4D8" strokeWidth="6"/>
            <circle cx="40" cy="40" r="32" fill="none" stroke="#677D6A" strokeWidth="6"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 40 40)"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
            <text x="40" y="37" textAnchor="middle" fontSize="15" fontWeight="600"
              fill="#1A3636" fontFamily="Cormorant Garamond,serif">{pct}%</text>
            <text x="40" y="50" textAnchor="middle" fontSize="7.5" fill="#7a7570"
              fontFamily="Jost,sans-serif" letterSpacing="0.05em">DONE</text>
          </svg>
        </div>
      </div>
    </div>
  )
}
