/**
 * Logs a descriptive error message based on Radar error type.
 * @param {Error} err - Error object returned from Radar SDK or fetch
 */
export const handleRadarError = (err) => {
  const errorType = err?.name || err?.code || 'RadarUnknownError'

  switch (errorType) {
    case 'RadarPublishableKeyError':
      console.error('❌ Radar SDK not initialized. Make sure to call Radar.initialize().')
      break

    case 'RadarLocationPermissionsError':
      console.error('❌ Location permissions not granted by the user.')
      break

    case 'RadarLocationError':
      console.error('❌ Location services error or timeout (10 seconds).')
      break

    case 'RadarTimeoutError':
      console.error('❌ Network timeout when connecting to Radar (10 seconds).')
      break

    case 'RadarBadRequestError':
      console.error('❌ Bad request sent to Radar. Check parameters.')
      break

    case 'RadarUnknownError':
      console.error('❌ Unauthorized. API key might be invalid or unknown error occurred.')
      break

    case 'RadarPaymentRequiredError':
      console.error('❌ Payment required. Org disabled or usage exceeded.')
      break

    case 'RadarForbiddenError':
      console.error('❌ Forbidden. You may not have permission or need beta access.')
      break

    case 'RadarNotFoundError':
      console.error('❌ Not found. Resource does not exist.')
      break

    case 'RadarRateLimitError':
      console.error('❌ Too many requests. Rate limit exceeded.')
      break

    case 'RadarServerError':
      console.error('❌ Radar internal server error. Try again later.')
      break

    default:
      console.error(`❌ Unknown Radar error: ${errorType}`, err)
  }
}
