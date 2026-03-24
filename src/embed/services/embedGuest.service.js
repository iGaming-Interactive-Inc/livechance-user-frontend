import axiosInstanceService, { microServices } from '../../network/apis'
import { METHOD_TYPES } from '../../utils/constants'

export const getGuestZegoTokenService = ({ guestId }) => {
  return axiosInstanceService(METHOD_TYPES.get, 'user-host/get-guest-zego-token', {}, {
    server: microServices.USER_URL,
    params: { guestId },
    handlerEnabled: false
  })
}

export const guestPublishStreamService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/guest-publish-stream', data, {
    server: microServices.USER_URL,
    handlerEnabled: false
  })
}

export const guestSelectGameService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/guest-select-game', data, {
    server: microServices.USER_URL,
    handlerEnabled: false
  })
}

export const guestEndStreamService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/guest-end-stream', data, {
    server: microServices.USER_URL,
    handlerEnabled: false
  })
}

export const guestUpdateLiveStreamDetailsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.put, 'user-host/guest-update-live-stream-details', data, {
    server: microServices.USER_URL,
    handlerEnabled: false
  })
}

export const guestStreamHeartbeatService = (data) => {
  return axiosInstanceService(METHOD_TYPES.put, 'user-host/guest-stream-heartbeat', data, {
    server: microServices.USER_URL,
    handlerEnabled: false
  })
}
