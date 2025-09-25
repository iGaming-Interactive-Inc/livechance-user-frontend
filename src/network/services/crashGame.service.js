import axiosInstance, { microServices } from '../../network/apis/index'
import { SuccessMessage } from '../../helpers/messages'
import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants/index'

export const placeBetCrashGameService = (data) => {
  return axiosInstance(METHOD_TYPES.post, 'crash-game/place-bet-crash-game', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword
  })
}
export const escapeCrashBetService = (data) => {
  return axiosInstance(METHOD_TYPES.post, 'crash-game/player-escape-crashGame', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword
  })
}

export const cancelCrashBetService = (data) => {
  return axiosInstance(METHOD_TYPES.post, 'crash-game/cancel-bet-crash-game', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword
  })
}
export const getAllRoundHistoryService = (params) => {
  return axiosInstance(METHOD_TYPES.get, '/crash-game/get-crash-game-history', {}, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword,
    params
  })
}

export const CrashCheckFairness = ({ data }) => {
  return axiosInstance(METHOD_TYPES.post, 'crash-game/check-fairness', data, {
    server: microServices.USER_URL
    // headers: { 'demo-game': isDemoGame }
  })
}

export const allRoundPlacedBets = ({ params }) => {
  return axiosInstance(METHOD_TYPES.get, 'crash-game/get-all-round-placed-bets', {}, {
    server: microServices.USER_URL,
    params
    // headers: { 'demo-game': isDemoGame }
  })
}

export const getHighrollerCrashService = (params) => {
  return axiosInstance(METHOD_TYPES.get, '/crash-game/top-bets', {}, {
    server: microServices.USER_URL,
    params
  })
}

export const getCrashGameRoundDetailService = (data) => {
  return axiosInstance(METHOD_TYPES.get, '/crash-game/get-crash-game-round-detail', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword
  })
}

export const getMyBetsService = (data) => {
  return axiosInstance(METHOD_TYPES.get, '/crash-game/get-crash-game-status', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.changePassword
  })
}
