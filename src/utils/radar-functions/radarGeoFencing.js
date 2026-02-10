import Radar from 'radar-sdk-js'

export async function checkIfLocationInGeoFence () {
  const publishableKey = process.env.REACT_APP_RADAR_PUBLISHABLE_KEY
  const allowedCountries = (process.env.REACT_APP_ALLOWED_COUNTRIES)
    .split(',')
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)

  try {
    if (publishableKey) {
      Radar.initialize(publishableKey)
      const ctx = await Radar.ipGeocode()
      const countryCode = ctx?.address?.countryCode || null
      if (countryCode) {
        return allowedCountries.includes(countryCode)
      }
    }
  } catch (err) {
    console.error('❌ Radar ipGeocode failed, falling back:', err)
  }

  // Fallback to a CORS-friendly IP geolocation API
  try {
    const resp = await fetch('https://ipapi.co/json/')
    if (resp.ok) {
      const data = await resp.json()
      const countryCode = (data?.country_code || '').toUpperCase()
      return allowedCountries.includes(countryCode)
    }
  } catch (err) {
    console.error('❌ Fallback IP geolocation failed:', err)
  }

  throw new Error('Geolocation error')
}
