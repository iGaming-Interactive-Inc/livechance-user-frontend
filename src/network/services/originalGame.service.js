import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants'
import axiosInstance, { microServices } from '../apis'

export const launchTequityGameService = (data) => {
  return axiosInstance(METHOD_TYPES.post, 'tequity-originals/launch', data, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}
