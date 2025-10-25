import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants'
import axiosInstanceService, { microServices } from '../apis'

export const getSweepPackagesService = (params = {}) => {
  return axiosInstanceService(METHOD_TYPES.get, '/sweep-package/list', {}, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.page,
    params
  })
}
