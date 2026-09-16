import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import { useEffect, useState } from 'react'
import { api } from '../api'
import { fetchDailyForecast, weatherIcon, toDateKey, formatTime } from '../weather'

const TYPE_LABELS = { trip: 'Multi-day Trip', shoot: 'Photo Shoot', travel: 'Travel Day' }

function toFullCalendarEvent(item) {
  return {
    id: item.id,
    title: item.title,
    start: item.start,
    end: item.end || undefined,
    color: item.color || '#d98c2b',
    extendedProps: { type: item.type, notes: item.notes, location: item.location, visibility: item.visibility },
  }
}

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

export default function TravelCalendar({ tripId, refreshKey, weatherLocation }) {
  const [events, setEvents] = useState([])
  const [selected, setSelected] = useState(null)
  const [weather, setWeather] = useState({})

  useEffect(() => {
    api.list(tripId, 'events').then(items => setEvents(items.map(toFullCalendarEvent)))
  }, [tripId, refreshKey])

  useEffect(() => {
    if (!weatherLocation) {
      setWeather({})
      return
    }
    let cancelled = false
    fetchDailyForecast(weatherLocation.lat, weatherLocation.lng)
      .then(days => { if (!cancelled) setWeather(days) })
      .catch(() => { if (!cancelled) setWeather({}) })
    return () => { cancelled = true }
  }, [weatherLocation?.lat, weatherLocation?.lng])

  function renderDayCell(arg) {
    const day = weather[toDateKey(arg.date)]
    return (
      <div className="calendar-day-cell">
        <span className="fc-daygrid-day-number">{arg.dayNumberText}</span>
        {day && (
          <div className="calendar-weather" title={`High ${Math.round(day.max)}° / Low ${Math.round(day.min)}°`}>
            <span>{weatherIcon(day.code)}</span>
            <span className="calendar-weather-temp">{Math.round(day.max)}°</span>
          </div>
        )}
        {day && (
          <div className="calendar-sun" title={`Sunrise ${formatTime(day.sunrise)} · Sunset ${formatTime(day.sunset)}`}>
            <span>🌅{formatTime(day.sunrise)}</span>
            <span>🌇{formatTime(day.sunset)}</span>
          </div>
        )}
      </div>
    )
  }

  async function handleDateClick(info) {
    const title = prompt('Add event:')
    if (!title) return
    const shared = confirm('Share this with everyone on the trip? (Cancel = only you see it)')
    const created = await api.create(tripId, 'events', {
      title,
      start: info.dateStr,
      type: 'trip',
      visibility: shared ? 'shared' : 'private',
    })
    setEvents(prev => [...prev, toFullCalendarEvent(created)])
  }

  function handleEventClick(info) {
    setSelected(info.event)
  }

  async function handleEventChange(info) {
    const { id, startStr, endStr } = info.event
    await api.update('events', id, { start: startStr, end: endStr || null })
    setEvents(prev =>
      prev.map(e => e.id === id ? { ...e, start: startStr, end: endStr || undefined } : e)
    )
  }

  async function handleDelete(event) {
    await api.remove('events', event.id)
    setEvents(prev => prev.filter(e => e.id !== event.id))
    setSelected(null)
  }

  return (
    <div className="card card-calendar" id="section-calendar">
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
        dayCellContent={renderDayCell}
        editable
        selectable
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        eventDrop={handleEventChange}
        eventResize={handleEventChange}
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
