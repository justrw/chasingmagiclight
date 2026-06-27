import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import { useState } from 'react'

const initialEvents = [
  {
    id: '1',
    title: 'Sunrise — Mesa Arch',
    start: '2026-04-03T05:45:00',
    color: '#D6BD98',
    textColor: '#1A3636',
    extendedProps: { type: 'shoot', notes: 'Arrive 30 min early for setup. Bring the 16-35mm wide angle.', location: 'Mesa Arch, Canyonlands NP' },
  },
  {
    id: '2',
    title: 'Golden Hour — Dead Horse Pt',
    start: '2026-04-03T18:00:00',
    color: '#677D6A',
    extendedProps: { type: 'shoot', notes: 'Canyon rim shots. Wind can be brutal — bring weighted bag.', location: 'Dead Horse Point State Park, UT' },
  },
  {
    id: '3',
    title: 'Milky Way Shoot',
    start: '2026-04-03T21:00:00',
    color: '#40534C',
    extendedProps: { type: 'shoot', notes: 'New moon — exceptional conditions. ISO 3200, 20s exposure.', location: 'Canyonlands, remote site' },
  },
  {
    id: '4',
    title: '✈ Fly to Alaska',
    start: '2026-06-12',
    color: '#1A3636',
    extendedProps: { type: 'travel', notes: 'SLC → ANC, departs 7:15 AM. Pack carry-on only.', location: 'Salt Lake City → Anchorage' },
  },
  {
    id: '5',
    title: 'Denali Wilderness',
    start: '2026-06-13',
    end: '2026-06-18',
    color: '#677D6A',
    extendedProps: { type: 'trip', notes: 'Base camp at Wonder Lake. Permit #DEN-2026-441.', location: 'Denali National Park, Alaska' },
  },
  {
    id: '6',
    title: 'Canyonlands Trip',
    start: '2026-04-01',
    end: '2026-04-08',
    color: '#D6BD98',
    textColor: '#1A3636',
    extendedProps: { type: 'trip', notes: 'Full week in canyon country. Base at Moab.', location: 'Moab / Canyonlands, Utah' },
  },
]

const TYPE_LABELS = { trip: 'Multi-day Trip', shoot: 'Photo Shoot', travel: 'Travel Day' }

function formatDate(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function EventPanel({ event, onClose, onDelete }) {
  if (!event) return null
  const { title, startStr, endStr, backgroundColor, extendedProps = {} } = event
  const { type, notes, location } = extendedProps

  return (
    <>
      <div className="event-panel-backdrop" onClick={onClose} />
      <div className="event-panel">
        <div className="event-panel-header" style={{ borderLeftColor: backgroundColor }}>
          <div>
            {type && <span className="event-panel-type">{TYPE_LABELS[type] ?? type}</span>}
            <h2 className="event-panel-title">{title}</h2>
          </div>
          <button className="event-panel-close" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="event-panel-body">
          <div className="event-panel-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <div>
              <div>{formatDate(startStr)}</div>
              {endStr && <div className="event-panel-sub">through {formatDate(endStr)}</div>}
            </div>
          </div>

          {location && (
            <div className="event-panel-row">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{location}</span>
            </div>
          )}

          {notes && (
            <div className="event-panel-notes">
              <div className="event-panel-notes-label">Notes</div>
              <p>{notes}</p>
            </div>
          )}
        </div>

        <div className="event-panel-footer">
          <button className="event-panel-btn event-panel-btn-delete" onClick={() => onDelete(event)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
            </svg>
            Delete
          </button>
        </div>
      </div>
    </>
  )
}

export default function TravelCalendar() {
  const [events, setEvents] = useState(initialEvents)
  const [selected, setSelected] = useState(null)

  function handleDateClick(info) {
    const title = prompt('Add event:')
    if (!title) return
    setEvents(prev => [
      ...prev,
      { id: String(Date.now()), title, start: info.dateStr, color: '#677D6A', extendedProps: { type: 'trip' } },
    ])
  }

  function handleEventClick(info) {
    setSelected(info.event)
  }

  function handleEventDrop(info) {
    setEvents(prev =>
      prev.map(e => e.id === info.event.id
        ? { ...e, start: info.event.startStr, end: info.event.endStr || undefined }
        : e
      )
    )
  }

  function handleDelete(event) {
    setEvents(prev => prev.filter(e => e.id !== event.id))
    setSelected(null)
  }

  return (
    <div className="card card-calendar">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <h3>Travel Calendar</h3>
        <span className="card-header-tag">Click event for details · Drag to move</span>
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,listMonth',
        }}
        events={events}
        editable
        selectable
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        eventDrop={handleEventDrop}
        height="auto"
        buttonText={{ today: 'Today', month: 'Month', week: 'Week', list: 'List' }}
      />

      <EventPanel
        event={selected}
        onClose={() => setSelected(null)}
        onDelete={handleDelete}
      />
    </div>
  )
}
