export async function checkIfLocationInGeoFence () {
  const radarPublishableKey = process.env.REACT_APP_RADAR_PUBLISHABLE_KEY
  const allowedCountries = ['US', 'IN']

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async () => {
        try {
          const response = await fetch('https://api.radar.io/v1/geocode/ip', {
            method: 'GET',
            headers: {
              Authorization: radarPublishableKey
            }
          })

          if (!response.ok) {
            throw new Error(`Radar API error: ${response.status}`)
          }

          const data = await response.json()
          const isAllowed = allowedCountries.includes(data?.address?.countryCode)
          resolve(isAllowed)
        } catch (err) {
          console.error('❌ Error calling Radar Context API:', err)
          reject(new Error('Geolocation error'))
        }
      },
      (err) => {
        console.error('❌ Geolocation error:', err)
        reject(new Error('Geolocation error'))
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    )
  })
}
