import { useEffect, useState } from 'react'
import { APIProvider } from '@vis.gl/react-google-maps'
import HeroStrip from './components/HeroStrip'
import JournalTitle from './components/JournalTitle'
import Sidebar from './components/Sidebar'
import TravelCalendar from './components/TravelCalendar'
import MapCard from './components/MapCard'
import ShotList from './components/ShotList'
import GearPacking from './components/GearPacking'
import TodoList from './components/TodoList'
import { api } from './api'
import { GOOGLE_MAPS_API_KEY } from './googleMaps'

export default function App() {
  const [status, setStatus] = useState('loading') // loading | anonymous | ready | error
  const [tripId, setTripId] = useState(null)
  const [shots, setShots] = useState([])
  const [eventsVersion, setEventsVersion] = useState(0)

  useEffect(() => {
    let cancelled = false

    api.me()
      .then(() => api.listTrips())
      .then(async (trips) => {
        if (cancelled) return
        const trip = trips[0] ?? await api.createTrip({ title: 'My Trip' })
        if (cancelled) return
        setTripId(trip.id)
        setStatus('ready')
      })
      .catch((err) => {
        if (cancelled) return
        setStatus(err.status === 401 ? 'anonymous' : 'error')
      })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!tripId) return
    let cancelled = false
    api.list(tripId, 'shots').then(items => { if (!cancelled) setShots(items) })
    return () => { cancelled = true }
  }, [tripId])

  async function addShot({ location, description, lat, lng, date, time }) {
    const created = await api.create(tripId, 'shots', {
      location,
      description,
      lat: lat ?? null,
      lng: lng ?? null,
      date: date ?? null,
      time: time ?? null,
      visibility: 'shared',
    })
    setShots(prev => [...prev, created])

    if (date) {
      await api.create(tripId, 'events', {
        title: location,
        type: 'shoot',
        start: time ? `${date}T${time}` : date,
        location,
        notes: description,
        visibility: 'shared',
      })
      setEventsVersion(v => v + 1)
    }
  }

  async function handleLogout() {
    await api.logout()
    window.location.reload()
  }

  async function removeShot(id) {
    await api.remove('shots', id)
    setShots(prev => prev.filter(s => s.id !== id))
  }

  return (
    <>
      <HeroStrip />
      <JournalTitle />

      <div className="content-layout">
        <Sidebar loggedIn={status === 'ready'} onLogout={handleLogout} />

        <main className="journal-main">
          {status === 'anonymous' && (
            <div className="card">
              <p>
                Log in to plan a trip — your calendar, locations, shot list and gear
                are saved per account. <a href="/login">Log in</a>
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="card"><p>Couldn't reach the planner. Try reloading.</p></div>
          )}

          {status === 'ready' && tripId && (() => {
            const shotsWithPosition = shots.filter(s => s.lat != null && s.lng != null)
            const weatherLocation = shotsWithPosition.length > 0
              ? {
                  lat: shotsWithPosition.reduce((sum, s) => sum + s.lat, 0) / shotsWithPosition.length,
                  lng: shotsWithPosition.reduce((sum, s) => sum + s.lng, 0) / shotsWithPosition.length,
                }
              : null

            const tripCards = (
              <>
                {/* Timeline */}
                <TravelCalendar tripId={tripId} refreshKey={eventsVersion} weatherLocation={weatherLocation} />

                {/* Map + locations */}
                <MapCard tripId={tripId} shots={shots} />

                {/* Shot list */}
                <ShotList shots={shots} onAdd={addShot} onRemove={removeShot} />

                {/* Gear & packing */}
                <GearPacking tripId={tripId} />

                {/* To-Do */}
                <TodoList tripId={tripId} />
              </>
            )
            return GOOGLE_MAPS_API_KEY ? (
              <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
                {tripCards}
              </APIProvider>
            ) : tripCards
          })()}
        </main>
      </div>

      <footer className="site-footer">
        <a href="/" className="logo">Chasing Magic Light</a>
        <p>&copy; 2026 Chasing Magic Light. All rights reserved.</p>
        <ul className="footer-links">
          <li><a href="#">Instagram</a></li>
          <li><a href="#">Newsletter</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
      </footer>
    </>
  )
}
