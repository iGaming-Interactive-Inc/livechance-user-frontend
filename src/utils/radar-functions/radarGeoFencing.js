import Radar from 'radar-sdk-js'
import 'radar-sdk-js/dist/radar.css'

export function checkIfLocationInGeoFence () {
  const radarSecretKey = process.env.REACT_APP_RADAR_SECRET_KEY
  const radarPublishableKey = process.env.REACT_APP_RADAR_PUBLISHABLE_KEY

  let isAllowed = false
  let error = null

  const allowedCountries = ['US'] // Example allowed countries

  Radar.initialize(radarSecretKey)

  Radar.initialize(radarPublishableKey, {
    desiredAccuracy: 'high'
  }) // Use your publishable key here

  // Step 1: Get user's current location
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        // Step 2: Make API call to Radar's Context API
        const response = await fetch(
          'https://api.radar.io/v1/geocode/ip',
          {
            method: 'GET',
            headers: {
              Authorization: radarPublishableKey
            }
          }
        )

        if (!response.ok) {
          throw new Error(`Radar API error: ${response.status}`)
        }

        const data = await response.json()
        if (allowedCountries.includes(data?.address?.countryCode) || data?.address?.countryCode === 'IN') {
          isAllowed = true
        } else {
          isAllowed = false
        }
        // console.log('📦 Radar Context API response:', data)
      } catch (err) {
        console.error('❌ Error calling Radar Context API:', err)
        error = err.message || 'Failed to fetch location context.'
      }
    },
    (err) => {
      console.error('❌ Geolocation error:', err)
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  )

  return { isAllowed, error }
}
