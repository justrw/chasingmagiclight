const base = import.meta.env.BASE_URL

const entries = [
  {
    title: 'Canyonlands at Dawn',
    date: 'Apr 1, 2026',
    img: `${base}images/destinations/canyonlands.JPG`,
    excerpt: 'The canyon walls turned copper as the first light crept over the mesa edge...',
  },
  {
    title: 'Alaska Wilderness',
    date: 'Jun 12, 2026',
    img: `${base}images/destinations/alaska.jpg`,
    excerpt: 'Three days without seeing another soul, the glacier moving imperceptibly...',
  },
  null,
  null,
]

export default function ExplorationJournal() {
  return (
    <div className="card">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9"/>
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
        </svg>
        <h3>Exploration Journal</h3>
        <span className="card-header-tag">Gallery view</span>
      </div>
      <div className="exploration-grid">
        {entries.map((entry, i) =>
          entry ? (
            <article className="journal-entry" key={entry.title}>
              <div className="journal-img" style={{ backgroundImage: `url('${entry.img}')` }}>
                <div className="journal-img-overlay" />
                <span className="journal-date">{entry.date}</span>
              </div>
              <div className="journal-entry-body">
                <h4>{entry.title}</h4>
                <p>{entry.excerpt}</p>
              </div>
            </article>
          ) : (
            <article className="journal-entry journal-entry-placeholder" key={i}>
              <div className="journal-img-empty">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
              </div>
              <div className="journal-entry-body">
                <h4>Next Story</h4>
                <p>Your next entry goes here...</p>
              </div>
            </article>
          )
        )}
      </div>
    </div>
  )
}
