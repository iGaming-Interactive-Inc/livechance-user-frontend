import { setAuthToken, removeAuthToken } from '../../utils/common-services/cookie.services'

export const initializeEmbedAuth = (urlParams) => {
  const token = urlParams?.token
  if (token) {
    setAuthToken(token)
    return true
  }
  // Clear any stale auth token from a previous session
  removeAuthToken()
  return false
}

export const initializeGuestMode = (params) => {
  if (params.guestUsername && !params.token) {
    return {
      isGuestMode: true,
      guestId: 'guest_' + params.guestUsername + '_' + Date.now().toString(36),
      guestUsername: params.guestUsername
    }
  }
  return null
}

export const cleanupEmbedAuth = () => {
  removeAuthToken()
}
