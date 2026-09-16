import { useEffect, useState } from 'react'
import { Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps'
import { api } from '../api'
import { GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_MAP_ID } from '../googleMaps'
import PlaceSearchInput from './PlaceSearchInput'

function toLocation(item) {
  return {
    id: item.id,
    name: item.name,
    sub: item.sub,
    position: item.lat != null && item.lng != null ? { lat: item.lat, lng: item.lng } : null,
  }
}

function toShotMarker(item) {
  return {
    id: item.id,
    name: item.location,
    sub: item.description,
    position: item.lat != null && item.lng != null ? { lat: item.lat, lng: item.lng } : null,
  }
}

const RemoveIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const CameraIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3a2410" strokeWidth="2">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
)

// Geocodes items that don't already carry a position, caching results by
// query so re-renders and repeated names don't re-hit the Geocoding API.
// Items added via the Places search already have a position and skip this.
function useGeocodedMarkers(items) {
  const geocodingLib = useMapsLibrary('geocoding')
  const [byQuery, setByQuery] = useState({})

  useEffect(() => {
    if (!geocodingLib) return
    const geocoder = new geocodingLib.Geocoder()

    items.forEach(({ name, sub, position }) => {
      if (position) return
      const query = [name, sub].filter(Boolean).join(', ')
      if (byQuery[query]) return

      geocoder.geocode({ address: query }, (results, status) => {
        if (status !== 'OK' || !results?.[0]) return
        const { lat, lng } = results[0].geometry.location
        setByQuery(prev => ({ ...prev, [query]: { lat: lat(), lng: lng() } }))
      })
    })
  }, [geocodingLib, items, byQuery])

  return items.map(({ id, name, sub, position }) => {
    const query = [name, sub].filter(Boolean).join(', ')
    return { id, name, sub, position: position ?? byQuery[query] ?? null }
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

function LocationsMap({ locations, shots }) {
  const geocodedLocations = useGeocodedMarkers(locations)
  const geocodedShots = useGeocodedMarkers(shots)
  const positions = [...geocodedLocations, ...geocodedShots]
    .filter(l => l.position)
    .map(l => l.position)

  return (
    <Map
      mapId={GOOGLE_MAPS_MAP_ID || undefined}
      defaultCenter={{ lat: 45, lng: -110 }}
      defaultZoom={4}
      gestureHandling="greedy"
      disableDefaultUI={false}
    >
      {geocodedLocations.map(({ id, name, position }) =>
        position ? (
          <AdvancedMarker key={id} position={position} title={name}>
            <Pin background="#d99b4e" borderColor="#8a5a24" glyphColor="#3a2410" />
          </AdvancedMarker>
        ) : null
      )}
      {geocodedShots.map(({ id, name, position }) =>
        position ? (
          <AdvancedMarker key={id} position={position} title={name}>
            <div className="camera-marker"><CameraIcon /></div>
          </AdvancedMarker>
        ) : null
      )}
      <FitToMarkers positions={positions} />
    </Map>
  )
}

function AddLocationControl({ onAdd }) {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button className="card-header-action" onClick={() => setOpen(true)}>
        + Add location
      </button>
    )
  }

  return (
    <div className="location-search">
      <PlaceSearchInput
        className="location-search-el"
        onSelect={place => {
          onAdd({ name: place.name, sub: place.address, position: place.position })
          setOpen(false)
        }}
      />
      <button
        type="button"
        className="location-search-cancel"
        aria-label="Cancel"
        onClick={() => setOpen(false)}
      >
        <RemoveIcon />
      </button>
    </div>
  )
}

function LegacyAddLocationControl({ onAdd }) {
  function addByName() {
    const name = prompt('Add location:')
    if (!name) return
    onAdd({ name, sub: '' })
  }

  return (
    <button className="card-header-action" onClick={addByName}>
      + Add location
    </button>
  )
}

export default function MapCard({ tripId, shots }) {
  const [locations, setLocations] = useState([])

  useEffect(() => {
    api.list(tripId, 'locations').then(items => setLocations(items.map(toLocation)))
  }, [tripId])

  async function addLocation({ name, sub, position }) {
    const created = await api.create(tripId, 'locations', {
      name,
      sub,
      lat: position?.lat ?? null,
      lng: position?.lng ?? null,
      visibility: 'shared',
    })
    setLocations(prev => [...prev, toLocation(created)])
  }

  async function removeLocation(id) {
    await api.remove('locations', id)
    setLocations(prev => prev.filter(l => l.id !== id))
  }

  const shotMarkers = shots.map(toShotMarker)

  return (
    <div className="card card-map" id="section-map">
      <div className="card-header">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
          <line x1="8" y1="2" x2="8" y2="18"/>
          <line x1="16" y1="6" x2="16" y2="22"/>
        </svg>
        <h3>Shot Locations &amp; Map</h3>
        {GOOGLE_MAPS_API_KEY ? (
          <AddLocationControl onAdd={addLocation} />
        ) : (
          <LegacyAddLocationControl onAdd={addLocation} />
        )}
      </div>

      <div className="map-layout">
        <div className="map-embed">
          {GOOGLE_MAPS_API_KEY ? (
            <LocationsMap locations={locations} shots={shotMarkers} />
          ) : (
            <div className="map-embed-placeholder">
              Set <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>app/.env.local</code> to show the map
              (see <code>app/.env.example</code>).
            </div>
          )}
        </div>

        <ul className="location-list">
          {locations.map(({ id, name, sub }, i) => (
            <li className="location-item" key={id}>
              <span className="location-index">{i + 1}</span>
              <div className="location-info">
                <strong>{name}</strong>
                {sub && <span>{sub}</span>}
              </div>
              <button
                className="location-remove"
                aria-label={`Remove ${name}`}
                onClick={() => removeLocation(id)}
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
