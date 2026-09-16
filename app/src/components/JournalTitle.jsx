export default function JournalTitle() {
  return (
    <div className="journal-title">
      <div className="title-logo">
        <img src={`${import.meta.env.BASE_URL}images/cml_logo_notext.png`} alt="Chasing Magic Light logo" />
      </div>
      <div className="title-text">
        <h1>Chasing Magic Light</h1>
        <p>Travel Journal &amp; Photography</p>
      </div>
      <div className="title-stamp">
        <div className="stamp-inner">
          <span>Est.</span>
          <strong>2014</strong>
          <span>World</span>
        </div>
      </div>
    </div>
  )
}
