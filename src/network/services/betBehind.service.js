import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants'
import axiosInstanceService, { microServices } from '../apis'

export const betBehindOptInService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/bet-behind/opt-in', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const betBehindOptOutService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/bet-behind/opt-out', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const betBehindUpdateBetAmountService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.put, '/bet-behind/bet-amount', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const betBehindSelectGameService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/bet-behind/select-game', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const betBehindDeselectGameService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/bet-behind/deselect-game', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const betBehindGetSessionService = (meetingId) => {
  return axiosInstanceService(METHOD_TYPES.get, `/bet-behind/session/${meetingId}`, null, {
    server: microServices.SERVICE_URL_1
  })
}
