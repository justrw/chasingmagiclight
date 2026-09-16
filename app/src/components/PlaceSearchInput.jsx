import { useEffect, useRef } from 'react'
import { useMapsLibrary } from '@vis.gl/react-google-maps'

// Mounts a Places PlaceAutocompleteElement (the current recommended API —
// the legacy places.Autocomplete class is closed to new API keys as of 2025)
// and reports the selected place as a plain object.
export default function PlaceSearchInput({ onSelect, className }) {
  const placesLib = useMapsLibrary('places')
  const containerRef = useRef(null)

  useEffect(() => {
    if (!placesLib || !containerRef.current) return

    const autocompleteEl = new placesLib.PlaceAutocompleteElement()
    containerRef.current.appendChild(autocompleteEl)

    async function handleSelect({ placePrediction }) {
      const place = placePrediction.toPlace()
      await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] })
      if (!place.location) return
      onSelect({
        name: place.displayName || place.formattedAddress,
        address: place.formattedAddress ?? '',
        position: { lat: place.location.lat(), lng: place.location.lng() },
      })
    }

    autocompleteEl.addEventListener('gmp-select', handleSelect)
    return () => {
      autocompleteEl.removeEventListener('gmp-select', handleSelect)
      containerRef.current?.removeChild(autocompleteEl)
    }
  }, [placesLib, onSelect])

  return <div ref={containerRef} className={className} />
}
