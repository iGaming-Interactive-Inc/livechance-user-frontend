import Radar from 'radar-sdk-js'

function LocationTracker ({ userId = 'anonymous' }) {
  const radarSecretKey = process.env.REACT_APP_RADAR_SECRET_KEY

  Radar.initialize(radarSecretKey)
  Radar.setUserId(userId) // Use a default user ID if none is provided
  Radar.trackOnce()
    .then(({ location, events }) => {
      console.log('Location:', location)
      if (events.length) {
        console.log('Geo fence events:', events)
      }
    })
    .catch(err => console.error(err))

  return null
}

export default LocationTracker
