import Radar from 'radar-sdk-js'
import 'radar-sdk-js/dist/radar.css'

// Country-only check using Radar SDK (client-side only)
export async function checkIfLocationInGeoFence () {
  const publishableKey = process.env.REACT_APP_RADAR_PUBLISHABLE_KEY
  const allowedCountries = (process.env.REACT_APP_ALLOWED_COUNTRIES)
    .split(',')
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)

  try {
    if (publishableKey) {
      Radar.initialize(publishableKey)
      const result = await Radar.ipGeocode()
      const countryCode = result?.address?.countryCode || null
      if (countryCode) {
        return allowedCountries.includes(countryCode.toUpperCase())
      }
    }
  } catch (err) {
    console.error('❌ Radar ipGeocode failed, falling back:', err)
  }

  // Fallback to a CORS-friendly public IP geolocation API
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

// Fraud + jurisdiction verification using Radar SDK (client-side only)
export async function checkFraudVerification () {
  const publishableKey = process.env.REACT_APP_RADAR_PUBLISHABLE_KEY
  const skipVerifyApp = String(process.env.REACT_APP_RADAR_SKIP_VERIFY_APP || 'true').toLowerCase() === 'true'

  if (!publishableKey) {
    console.warn('Radar publishable key not set; fraud verification unavailable')
    return { passed: false, failureReasons: ['missing_publishable_key'] }
  }

  try {
    Radar.initialize(publishableKey)
    const token = await Radar.trackVerified({ skipVerifyApp })
    return {
      passed: !!token?.passed,
      failureReasons: token?.failureReasons || [],
      user: token?.user || null,
      token
    }
  } catch (err) {
    console.error('❌ Radar trackVerified error:', err)
    return { passed: false, failureReasons: ['fraud_verification_error'] }
  }
}
