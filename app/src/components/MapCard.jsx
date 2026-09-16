import { useEffect, useState } from 'react'
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps'

const initialLocations = [
  { name: 'Mesa Arch', sub: 'Canyonlands NP, UT — sunrise' },
  { name: 'Dead Horse Point', sub: 'Canyonlands NP, UT — golden hour' },
  { name: 'Grand View Point', sub: 'Canyonlands NP, UT — midday hike' },
  { name: 'Wonder Lake', sub: 'Denali NP, AK — base camp' },
]

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID

const RemoveIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

// Geocodes each location's name/sub into a lat/lng, caching results by query
// so re-renders and repeated names don't re-hit the Geocoding API.
function useGeocodedLocations(locations) {
  const geocodingLib = useMapsLibrary('geocoding')
  const [byQuery, setByQuery] = useState({})

  useEffect(() => {
    if (!geocodingLib) return
    const geocoder = new geocodingLib.Geocoder()

    locations.forEach(({ name, sub }) => {
      const query = [name, sub].filter(Boolean).join(', ')
      if (byQuery[query]) return

      geocoder.geocode({ address: query }, (results, status) => {
        if (status !== 'OK' || !results?.[0]) return
        const { lat, lng } = results[0].geometry.location
        setByQuery(prev => ({ ...prev, [query]: { lat: lat(), lng: lng() } }))
      })
    })
  }, [geocodingLib, locations, byQuery])

  return locations.map(({ name, sub }) => {
    const query = [name, sub].filter(Boolean).join(', ')
    return { name, sub, position: byQuery[query] ?? null }
  })
}

function FitToMarkers({ positions }) {
  const map = useMap()
  const coreLib = useMapsLibrary('core')

  useEffect(() => {
    if (!map || !coreLib || positions.length === 0) return
    if (positions.length === 1) {
      map.setCenter(positions[0])
      map.setZoom(9)
      return
    }
    const bounds = new coreLib.LatLngBounds()
    positions.forEach(pos => bounds.extend(pos))
    map.fitBounds(bounds, 48)
  }, [map, coreLib, positions])

  return null
}

function LocationsMap({ locations }) {
  const geocoded = useGeocodedLocations(locations)
  const positions = geocoded.filter(l => l.position).map(l => l.position)

  return (
    <Map
      mapId={MAP_ID || undefined}
      defaultCenter={{ lat: 45, lng: -110 }}
      defaultZoom={4}
      gestureHandling="greedy"
      disableDefaultUI={false}
    >
      {geocoded.map(({ name, position }) =>
        position ? (
          <AdvancedMarker key={name} position={position} title={name}>
            <Pin background="#d99b4e" borderColor="#8a5a24" glyphColor="#3a2410" />
          </AdvancedMarker>
        ) : null
      )}
      <FitToMarkers positions={positions} />
    </Map>
  )
}

export default function MapCard() {
  const [locations, setLocations] = useState(initialLocations)

  function addLocation() {
    const name = prompt('Add location:')
    if (!name) return
    setLocations(prev => [...prev, { name, sub: '' }])
  }

  function removeLocation(name) {
    setLocations(prev => prev.filter(l => l.name !== name))
  }

  return (
    <div className="card card-map">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
          <line x1="8" y1="2" x2="8" y2="18"/>
          <line x1="16" y1="6" x2="16" y2="22"/>
        </svg>
        <h3>Shot Locations &amp; Map</h3>
        <button className="card-header-action" onClick={addLocation}>+ Add location</button>
      </div>

      <div className="map-layout">
        <div className="map-embed">
          {API_KEY ? (
            <APIProvider apiKey={API_KEY}>
              <LocationsMap locations={locations} />
            </APIProvider>
          ) : (
            <div className="map-embed-placeholder">
              Set <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>app/.env.local</code> to show the map
              (see <code>app/.env.example</code>).
            </div>
          )}
        </div>

        <ul className="location-list">
          {locations.map(({ name, sub }, i) => (
            <li className="location-item" key={name}>
              <span className="location-index">{i + 1}</span>
              <div className="location-info">
                <strong>{name}</strong>
                {sub && <span>{sub}</span>}
              </div>
              <button
                className="location-remove"
                aria-label={`Remove ${name}`}
                onClick={() => removeLocation(name)}
              >
                <RemoveIcon />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
