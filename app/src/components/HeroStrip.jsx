export default function HeroStrip() {
  return (
    <div className="hero-strip">
      <img src={`${import.meta.env.BASE_URL}images/hero/switchbacks.jpg`} alt="Switchbacks mountain road" />
      <div className="hero-strip-overlay" />
    </div>
  )
}
