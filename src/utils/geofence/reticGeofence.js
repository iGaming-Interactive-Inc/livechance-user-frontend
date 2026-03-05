import { Retic } from '@retic/geofence-sdk'

let retic = null

export async function checkGeofence () {
  const key = process.env.REACT_APP_RETIC_PUBLISHABLE_KEY
  if (!key) {
    console.warn('[Geofence] No REACT_APP_RETIC_PUBLISHABLE_KEY set')
    return false
  }

  if (!retic) {
    retic = Retic.initialize(key)
  }

  console.log('[Geofence] Calling trackOnce...')
  const result = await retic.trackOnce()
  console.log('[Geofence] trackOnce result:', result)
  return result.rules.allowed && result.user.fraud.passed
}
