import { useState } from 'react'

const initialGear = [
  { label: 'Sony A7R V + 24-70mm',    checked: true  },
  { label: 'Tripod + remote shutter',  checked: true  },
  { label: 'ND filters (3-stop, 6-stop)', checked: true },
  { label: 'Extra batteries × 4',      checked: false },
  { label: 'Headlamp + red light',     checked: false },
  { label: 'Weather-sealed bag cover', checked: false },
]

export default function GearList() {
  const [gear, setGear] = useState(initialGear)

  function toggle(i) {
    setGear(g => g.map((item, idx) => idx === i ? { ...item, checked: !item.checked } : item))
  }

  return (
    <div className="card">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 11 12 14 22 4"/>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
        <h3>Gear &amp; Essentials</h3>
      </div>
      <div className="gear-list">
        {gear.map(({ label, checked }, i) => (
          <label className={`gear-item${checked ? ' checked' : ''}`} key={label}>
            <input type="checkbox" checked={checked} onChange={() => toggle(i)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
