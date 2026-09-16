const TRIP_ITEMS = [
  { label: 'Calendar', icon: 'calendar', target: 'section-calendar' },
  { label: 'Map & Locations', icon: 'map', target: 'section-map' },
  { label: 'Shot List', icon: 'camera', target: 'section-shots' },
  { label: 'Gear & Packing', icon: 'backpack', target: 'section-gear' },
  { label: 'To-Do', icon: 'checklist', target: 'section-todo' },
]

const icons = {
  calendar: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  map: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
      <line x1="8" y1="2" x2="8" y2="18"/>
      <line x1="16" y1="6" x2="16" y2="22"/>
    </svg>
  ),
  camera: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  ),
  backpack: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 8V6a4 4 0 0 1 8 0v2"/>
      <rect x="4" y="8" width="16" height="13" rx="2"/>
      <path d="M4 13h16"/>
      <path d="M10 8v-1a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1"/>
    </svg>
  ),
  checklist: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 11 12 14 22 4"/>
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
    </svg>
  ),
  dashboard: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  login: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
      <polyline points="10 17 15 12 10 7"/>
      <line x1="15" y1="12" x2="3" y2="12"/>
    </svg>
  ),
  logout: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
}

export default function Sidebar({ loggedIn, onLogout }) {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {loggedIn ? (
          <button className="sidebar-item" onClick={onLogout}>
            {icons.logout}
            <span>Logout</span>
          </button>
        ) : (
          <a href="/login" className="sidebar-item">
            {icons.login}
            <span>Login</span>
          </a>
        )}

        <button className="sidebar-item active">
          {icons.dashboard}
          <span>Dashboard</span>
        </button>

        <div>
          <div className="sidebar-section-label">Trip Planning</div>
          {TRIP_ITEMS.map(({ label, icon, target }) => (
            <a key={label} href={`#${target}`} className="sidebar-item">
              {icons[icon]}
              <span>{label}</span>
            </a>
          ))}
        </div>
      </nav>

      <div className="sidebar-passport">
        <div className="passport-label">Passport</div>
        <div className="passport-name">Magic Light</div>
        <div className="passport-pages">34 countries</div>
      </div>
    </aside>
  )
}
