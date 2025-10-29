import { useEffect } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setReferralCode } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import { setShowsignUpPopup } from '../../redux-store/redux-slices/gameSetting'

const InviteRedirect = () => {
  const { refId } = useParams()
  const history = useHistory()
  const dispatch = useDispatch()

  useEffect(() => {
    if (refId) {
      setReferralCode(refId)
      // Open the signup popup for users arriving via invite link
      dispatch(setShowsignUpPopup(true))
    }

    history.replace(ROUTE_PATHS.HOME)
  }, [refId])

  return null
}

export default InviteRedirect
