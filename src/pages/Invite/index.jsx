import { useEffect } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { getAuthToken, setReferralCode } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import { setShowsignUpPopup } from '../../redux-store/redux-slices/gameSetting'

const InviteRedirect = () => {
  const params = useParams()
  const { refId, hostId } = params
  const history = useHistory()
  const dispatch = useDispatch()
  const token = !!getAuthToken()

  useEffect(() => {
    if (refId) {
      setReferralCode(refId)
      // Open the signup popup for users arriving via invite link if not logged in
      if (!token) {
        dispatch(setShowsignUpPopup(true))
      }
      // Mark that we should redirect to join-stream after the purchase flow
      sessionStorage.setItem('pendingInviteRedirect', 'true')
      sessionStorage.setItem('pendingInviteHostName', hostId || refId)
    }

    history.replace(ROUTE_PATHS.HOME)
  }, [refId, hostId, token])

  return null
}

export default InviteRedirect
