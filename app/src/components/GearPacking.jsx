import { useEffect, useState } from 'react'
import { api } from '../api'

const CATEGORIES = ['Camera', 'Lens', 'Support', 'Filter', 'Power']

const RemoveIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

function AddItemForm({ category, onAdd }) {
  const [name, setName] = useState('')

  function submit() {
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(category, trimmed)
    setName('')
  }

  return (
    <div className="equipment-add">
      <input
        type="text"
        placeholder={`Add ${category.toLowerCase()}…`}
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && submit()}
      />
      <button type="button" className="card-header-action" onClick={submit}>Add</button>
    </div>
  )
}

export default function GearPacking({ tripId }) {
  const [catalog, setCatalog] = useState([])
  const [selections, setSelections] = useState([])
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    api.listGearCatalog().then(setCatalog)
  }, [])

  useEffect(() => {
    if (!tripId) return
    api.list(tripId, 'gear-selections').then(setSelections)
  }, [tripId])

  const selectionByItem = new Map(selections.map(s => [s.gear_item, s]))

  async function addItem(category, name) {
    const created = await api.createGearCatalog({ category, name })
    setCatalog(prev => [...prev, created])
  }

  async function removeItem(id) {
    await api.removeGearCatalog(id)
    setCatalog(prev => prev.filter(item => item.id !== id))

    const selection = selectionByItem.get(id)
    if (selection) {
      await api.remove('gear-selections', selection.id)
      setSelections(prev => prev.filter(s => s.id !== selection.id))
    }
  }

  async function toggleItem(id) {
    const selection = selectionByItem.get(id)
    if (selection) {
      await api.remove('gear-selections', selection.id)
      setSelections(prev => prev.filter(s => s.id !== selection.id))
    } else {
      const created = await api.create(tripId, 'gear-selections', {
        gear_item: id,
        packed: false,
        visibility: 'shared',
      })
      setSelections(prev => [...prev, created])
    }
  }

  async function togglePacked(id) {
    const selection = selectionByItem.get(id)
    if (!selection) return
    const updated = await api.update('gear-selections', selection.id, { packed: !selection.packed })
    setSelections(prev => prev.map(s => s.id === selection.id ? updated : s))
  }

  const byId = new Map(catalog.map(item => [item.id, item]))

  return (
    <div className="card card-gear-packing" id="section-gear">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 8V6a4 4 0 0 1 8 0v2"/>
          <rect x="4" y="8" width="16" height="13" rx="2"/>
          <path d="M4 13h16"/>
          <path d="M10 8v-1a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1"/>
        </svg>
        <h3>Gear &amp; Packing</h3>
        <span className="card-header-tag">{selections.length} items selected</span>
      </div>

      <div className="gear-packing-grid">
        <div className="gear-packing-col">
          <div className="gear-packing-subhead-row">
            <h4 className="gear-packing-subhead">Equipment Picker</h4>
            <button className="card-header-action" onClick={() => setEditing(e => !e)}>
              {editing ? 'Done' : 'Edit my equipment'}
            </button>
          </div>

          <div className="equipment-picker">
            {CATEGORIES.map(category => {
              const items = catalog.filter(item => item.category === category)
              return (
                <div className="equipment-category" key={category}>
                  <div className="equipment-category-label">{category}</div>
                  <div className="equipment-chips">
                    {items.map(({ id, name }) =>
                      editing ? (
                        <span className="equipment-chip equipment-chip-editable" key={id}>
                          {name}
                          <button
                            type="button"
                            className="equipment-chip-remove"
                            aria-label={`Remove ${name}`}
                            onClick={() => removeItem(id)}
                          >
                            <RemoveIcon />
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          key={id}
                          className={`equipment-chip${selectionByItem.has(id) ? ' selected' : ''}`}
                          onClick={() => toggleItem(id)}
                        >
                          {name}
                        </button>
                      )
                    )}
                    {items.length === 0 && !editing && (
                      <span className="equipment-empty">No {category.toLowerCase()} added yet</span>
                    )}
                  </div>
                  {editing && <AddItemForm category={category} onAdd={addItem} />}
                </div>
              )
            })}
          </div>
        </div>

        <div className="gear-packing-col">
          <h4 className="gear-packing-subhead">Your Kit — check off as packed</h4>
          {selections.length > 0 ? (
            <div className="gear-list">
              {selections.map(({ id, gear_item, packed }) => {
                const item = byId.get(gear_item)
                if (!item) return null
                return (
                  <label className={`gear-item${packed ? ' checked' : ''}`} key={id}>
                    <input type="checkbox" checked={!!packed} onChange={() => togglePacked(gear_item)} />
                    <span>{item.name}</span>
                  </label>
                )
              })}
            </div>
          ) : (
            <span className="equipment-empty">Pick equipment on the left to build your kit</span>
          )}
        </div>
      </div>
    </div>
  )
}
