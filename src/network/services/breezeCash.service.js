import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants'
import axiosInstanceService, { microServices } from '../apis'

export const createBreezeCashService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/breeze/create-payment-page', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const createBreezeCashPayoutService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/breeze/create-payout-page', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const breezeCashDepositCallBackService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, '/breeze/callback', payload, {
    server: microServices.SERVICE_URL_1,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

// export const createBreezeCustomerService = (payload) => {
//   return axiosInstanceService(METHOD_TYPES.post, '/breeze/customer', {
//     server: microServices.SERVICE_URL_1
//   })
// }
