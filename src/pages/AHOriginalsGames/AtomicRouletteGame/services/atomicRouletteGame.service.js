import { SuccessMessage } from '../../../../helpers/messages'
import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../../../utils/constants'
import axiosInstanceService, { microServices } from '../../../../network/apis'

export const placeBetAtomicRouletteGameService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'atomic-roulette/place-bet', data, {
    server: microServices.USER_URL
  })
}
export const hostPlaceBetAtomicRouletteGameService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'atomic-roulette/host-place-bet', data, {
    server: microServices.USER_URL
  })
}

export const getLiveStreamingListingService = () => {
  return axiosInstanceService(METHOD_TYPES.get, 'system/host/list?isLiveStreamingActive=true', {}, {
    server: microServices.USER_URL
  })
}
export const getZegoCloudTokenService = () => {
  return axiosInstanceService(METHOD_TYPES.get, 'user-host/get-zego-token', {}, {
    server: microServices.USER_URL
  })
}

export const sendHostTipService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'atomic-roulette/send-tip', data, {
    server: microServices.USER_URL
  })
}

export const getRoundTopWinsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'atomic-roulette/top-wins', {}, {
    server: microServices.USER_URL,
    params: data
  })
}
export const getUserTopBetsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'atomic-roulette/top-bets', {}, {
    server: microServices.USER_URL,
    params: data
  })
}

export const closeLiveStreamOfHostService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/end-stream', data, {
    server: microServices.USER_URL
  })
}
export const getAtomicRouletteLobbyListingService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'user-host/live-stream-details', {}, {
    server: microServices.USER_URL,
    params: data
  })
}

export const checkIfUserLikedStreamService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'user-host/stream-is-like', {}, {
    server: microServices.USER_URL,
    params: data
  })
}

export const likeDislikeStreamService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/live-stream-feedback', data, {
    server: microServices.USER_URL
  })
}

export const getAtomicRouletteLastRoundsDetailsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'user-host/bet-details', {}, {
    server: microServices.USER_URL,
    params: data
  })
}

export const getAtomicRouletteDefaultGameDetailsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, '/user/bet-setting', {}, {
    server: microServices.USER_URL,
    params: data
  })
}

export const saveAtomicRouletteDefaultGameDetailsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user/default-bet-setting', data, {
    server: microServices.USER_URL
  })
}

export const saveAtomicRouletteDefaultGameDetailsForPlayerService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user/default-player-bet-setting', data, {
    server: microServices.USER_URL
  })
}

export const getAtomicRouletteDefaultGameDetailsForPlayerService = (data) => {
  return axiosInstanceService(METHOD_TYPES.get, 'user/player-bet-details', {}, {
    server: microServices.USER_URL
  })
}

/**
 * Service to add stream poster/ banner
 */
export const addStreamPosterService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/upload-stream-profile', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.streamPoster
  })
}

/**
 * Service to publish Stream
 */
export const hostPublishStreamService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/publish-stream', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const checkFairnessService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'atomic-roulette/check-fairness', data, {
    server: microServices.USER_URL
  })
}

export const updateLiveStreamDetailsService = (data) => {
  return axiosInstanceService(METHOD_TYPES.put, 'user-host/update-live-stream-details', data, {
    server: microServices.USER_URL
  })
}

export const createUserReportService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'reporting/report', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const selectGameService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/select-game', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const deselectGameService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, 'user-host/deselect-game', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const getStreamByUsernameService = (username) => {
  return axiosInstanceService(METHOD_TYPES.get, `user-host/stream-by-username/${username}`, {}, {
    server: microServices.USER_URL
  })
}

export const getStreamStateByMeetingIdService = (meetingId) => {
  return axiosInstanceService(METHOD_TYPES.get, `user-host/stream-state/${meetingId}`, {}, {
    server: microServices.USER_URL
  })
}
