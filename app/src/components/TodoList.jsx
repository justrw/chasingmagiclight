import { useEffect, useState } from 'react'
import { api } from '../api'

const RemoveIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

export default function TodoList({ tripId }) {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')

  useEffect(() => {
    if (!tripId) return
    api.list(tripId, 'todos').then(setTodos)
  }, [tripId])

  async function addTodo() {
    const label = newTodo.trim()
    if (!label) return
    const created = await api.create(tripId, 'todos', { label, checked: false, visibility: 'shared' })
    setTodos(prev => [...prev, created])
    setNewTodo('')
  }

  async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id)
    if (!todo) return
    const updated = await api.update('todos', id, { checked: !todo.checked })
    setTodos(prev => prev.map(t => t.id === id ? updated : t))
  }

  async function removeTodo(id) {
    await api.remove('todos', id)
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="card card-todo" id="section-todo">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 11 12 14 22 4"/>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
        <h3>To-Do</h3>
        <span className="card-header-tag">{todos.filter(t => !t.checked).length} remaining</span>
      </div>

      <div className="gear-list">
        {todos.map(({ id, label, checked }) => (
          <div className={`gear-item${checked ? ' checked' : ''}`} key={id}>
            <input type="checkbox" checked={!!checked} onChange={() => toggleTodo(id)} />
            <span className="gear-item-label">{label}</span>
            <button
              type="button"
              className="equipment-chip-remove"
              aria-label={`Remove ${label}`}
              onClick={() => removeTodo(id)}
            >
              <RemoveIcon />
            </button>
          </div>
        ))}
      </div>
      <div className="equipment-add">
        <input
          type="text"
          placeholder="Add a to-do…"
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
        />
        <button type="button" className="card-header-action" onClick={addTodo}>Add</button>
      </div>
    </div>
  )
}
