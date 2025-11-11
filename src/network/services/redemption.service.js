import { METHOD_TYPES } from '../../utils/constants'
import axiosInstanceService, { microServices } from '../apis'

// Checks redemption eligibility
// Returns the `data` object as-is from API success handler
export const getRedemptionEligibilityService = () => {
  // Endpoint path; base URL provided by microServices.USER_URL
  // Interceptors will attach Authorization header automatically
  return axiosInstanceService(
    METHOD_TYPES.get,
    '/redemption/eligibility',
    {},
    {
      server: microServices.USER_URL,
      handlerEnabled: true
    }
  )
}
