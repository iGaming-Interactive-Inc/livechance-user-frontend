import { LOADER_HANDLER_TYPES, METHOD_TYPES } from '../../utils/constants'
import axiosInstanceService, { microServices } from '../apis'

export const getStreamerWalletBalanceService = () => {
  return axiosInstanceService(METHOD_TYPES.get, 'streamer-wallet/balance', {}, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}

export const getStreamerWalletTransactionsService = (params) => {
  return axiosInstanceService(METHOD_TYPES.get, 'streamer-wallet/transactions', {}, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit,
    params
  })
}

export const createStreamerWithdrawalService = (payload) => {
  return axiosInstanceService(METHOD_TYPES.post, 'streamer-wallet/withdraw', payload, {
    server: microServices.USER_URL,
    loader: LOADER_HANDLER_TYPES.submit
  })
}
