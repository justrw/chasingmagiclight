import { useEffect, useState } from 'react'
import HeroStrip from './components/HeroStrip'
import JournalTitle from './components/JournalTitle'
import Sidebar from './components/Sidebar'
import TravelCalendar from './components/TravelCalendar'
import MapCard from './components/MapCard'
import ShotList from './components/ShotList'
import GearPacking from './components/GearPacking'
import { api } from './api'

export default function App() {
  const [status, setStatus] = useState('loading') // loading | anonymous | ready | error
  const [tripId, setTripId] = useState(null)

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

  return (
    <>
      <HeroStrip />
      <JournalTitle />

      <div className="content-layout">
        <Sidebar />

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

          {status === 'ready' && tripId && (
            <>
              {/* Timeline */}
              <TravelCalendar tripId={tripId} />

              {/* Map + locations */}
              <MapCard tripId={tripId} />

              {/* Shot list */}
              <ShotList tripId={tripId} />

              {/* Gear & packing */}
              <GearPacking tripId={tripId} />
            </>
          )}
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
