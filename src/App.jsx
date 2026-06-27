import TopNav from './components/TopNav'
import HeroStrip from './components/HeroStrip'
import JournalTitle from './components/JournalTitle'
import Sidebar from './components/Sidebar'
import TripProgress from './components/TripProgress'
import UpcomingAdventures from './components/UpcomingAdventures'
import ExplorationJournal from './components/ExplorationJournal'
import TravelCalendar from './components/TravelCalendar'
import Itinerary from './components/Itinerary'
import GearList from './components/GearList'
import MapCard from './components/MapCard'

const tripStats = [
  { label: 'Photos', value: '312' },
  { label: 'Miles',  value: '840' },
  { label: 'Sunrises', value: '4' },
]

export default function App() {
  return (
    <>
      <HeroStrip />
      <JournalTitle />

      <div className="content-layout">
        <Sidebar />

        <main className="journal-main">
          {/* Row 1 */}
          <div className="cards-row">
            <TripProgress
              destination="Canyonlands, Utah"
              daysLeft={5}
              pct={65}
              stats={tripStats}
            />
            <UpcomingAdventures />
          </div>

          {/* Exploration Journal */}
          <ExplorationJournal />

          {/* Calendar */}
          <TravelCalendar />

          {/* Row 3 */}
          <div className="cards-row cards-row-secondary">
            <Itinerary />
            <GearList />
          </div>

          {/* Map */}
          <MapCard />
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
