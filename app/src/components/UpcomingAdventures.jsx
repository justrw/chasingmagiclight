const base = import.meta.env.BASE_URL

const destinations = [
  { name: 'Canyonlands', date: 'Apr 18, 2026', img: `${base}images/destinations/canyonlands.JPG` },
  { name: 'Alaska',      date: 'Jun 12, 2026', img: `${base}images/destinations/alaska.jpg` },
]

export default function UpcomingAdventures() {
  return (
    <div className="card">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="3 11 22 2 13 21 11 13 3 11"/>
        </svg>
        <h3>Upcoming Adventures</h3>
        <span className="card-header-tag">Gallery view</span>
      </div>
      <div className="upcoming-grid">
        {destinations.map(({ name, date, img }) => (
          <div className="upcoming-card" key={name}>
            <div className="upcoming-img" style={{ backgroundImage: `url('${img}')` }} />
            <div className="upcoming-info">
              <div className="upcoming-place">{name}</div>
              <div className="upcoming-date">{date}</div>
            </div>
          </div>
        ))}
        <div className="upcoming-add">
          <div className="upcoming-add-inner">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            <span>Add destination</span>
          </div>
        </div>
      </div>
    </div>
  )
}
