export default function TopNav() {
  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="top-nav-left">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            <line x1="2" y1="12" x2="22" y2="12"/>
          </svg>
          <span>chasingmagiclight.com</span>
        </div>
        <nav className="top-nav-links">
          <a href="#">Destinations</a>
          <a href="#">Gallery</a>
          <a href="#">About</a>
          <a href="#" className="nav-cta">Subscribe</a>
        </nav>
      </div>
    </header>
  )
}
