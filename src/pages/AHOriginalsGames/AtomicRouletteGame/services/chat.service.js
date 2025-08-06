import { METHOD_TYPES } from '../../../../utils/constants'
import axiosInstanceService, { microServices } from '../../../../network/apis'

export const getAllChatsService = (params) => {
  return axiosInstanceService(METHOD_TYPES.get, '/user-host/chat', {}, {
    params,
    server: microServices.USER_URL
  })
}

export const sendChatService = (data) => {
  return axiosInstanceService(METHOD_TYPES.post, '/user-host/send-message', data, {
    server: microServices.USER_URL
  })
}
