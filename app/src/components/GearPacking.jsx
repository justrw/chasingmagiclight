import { useState } from 'react'

const initialTodos = [
  { label: 'Charge all batteries',            checked: true  },
  { label: 'Download offline maps',           checked: true  },
  { label: 'Check sunrise/sunset & weather',  checked: false },
  { label: 'Confirm park permits & passes',   checked: false },
  { label: 'Format memory cards',             checked: false },
  { label: 'Pack rain cover for bag',         checked: false },
]

const catalog = [
  {
    category: 'Camera Bodies',
    items: ['Sony A7R V', 'Sony A7 IV (backup)'],
  },
  {
    category: 'Lenses',
    items: ['16-35mm f/2.8', '24-70mm f/2.8', '70-200mm f/4', '50mm f/1.4'],
  },
  {
    category: 'Support',
    items: ['Carbon tripod', 'Remote shutter', 'L-bracket'],
  },
  {
    category: 'Filters & Light',
    items: ['ND filters (3/6-stop)', 'Polarizer', 'Headlamp + red light'],
  },
  {
    category: 'Power & Storage',
    items: ['Batteries ×4', 'Charger', 'CFexpress cards ×3', 'Portable SSD'],
  },
]

const initialSelected = new Set([
  'Sony A7R V', '24-70mm f/2.8', 'Carbon tripod', 'Remote shutter',
  'ND filters (3/6-stop)', 'Batteries ×4',
])

export default function GearPacking() {
  const [todos, setTodos] = useState(initialTodos)
  const [selected, setSelected] = useState(initialSelected)
  const [packed, setPacked] = useState(new Set())

  function toggleTodo(i) {
    setTodos(t => t.map((item, idx) => idx === i ? { ...item, checked: !item.checked } : item))
  }

  function toggleItem(name) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  function togglePacked(name) {
    setPacked(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  return (
    <div className="card card-gear-packing">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 11 12 14 22 4"/>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
        <h3>Gear &amp; Packing</h3>
        <span className="card-header-tag">{selected.size} items selected</span>
      </div>

      <div className="gear-packing-grid">
        <div className="gear-packing-col">
          <h4 className="gear-packing-subhead">To-Do</h4>
          <div className="gear-list">
            {todos.map(({ label, checked }, i) => (
              <label className={`gear-item${checked ? ' checked' : ''}`} key={label}>
                <input type="checkbox" checked={checked} onChange={() => toggleTodo(i)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="gear-packing-col">
          <h4 className="gear-packing-subhead">Equipment Picker</h4>
          <div className="equipment-picker">
            {catalog.map(({ category, items }) => (
              <div className="equipment-category" key={category}>
                <div className="equipment-category-label">{category}</div>
                <div className="equipment-chips">
                  {items.map(name => (
                    <button
                      type="button"
                      key={name}
                      className={`equipment-chip${selected.has(name) ? ' selected' : ''}`}
                      onClick={() => toggleItem(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {selected.size > 0 && (
            <div className="equipment-kit">
              <div className="equipment-category-label">Your Kit — check off as packed</div>
              <div className="gear-list">
                {[...selected].map(name => (
                  <label className={`gear-item${packed.has(name) ? ' checked' : ''}`} key={name}>
                    <input type="checkbox" checked={packed.has(name)} onChange={() => togglePacked(name)} />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
