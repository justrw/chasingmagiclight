const pins = [
  { name: 'Canyonlands, UT', sub: 'Current location' },
  { name: 'Denali, Alaska',  sub: 'June 2026' },
]

const PinIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
  </svg>
)

export default function MapCard() {
  return (
    <div className="card card-map">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
          <line x1="8" y1="2" x2="8" y2="18"/>
          <line x1="16" y1="6" x2="16" y2="22"/>
        </svg>
        <h3>Favorite Spots &amp; Maps</h3>
      </div>
      <div className="map-pins-row">
        {pins.map(({ name, sub }) => (
          <div className="map-pin-tag" key={name}>
            <PinIcon />
            <div>
              <strong>{name}</strong>
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="map-embed">
        <iframe
          title="Destinations map"
          src="https://www.openstreetmap.org/export/embed.html?bbox=-160%2C30%2C-100%2C72&layer=mapnik&marker=38.32%2C-109.87"
          loading="lazy"
        />
      </div>
    </div>
  )
}
