import { useEffect } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { setReferralCode } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'

const InviteRedirect = () => {
  const { refId } = useParams()
  const history = useHistory()

  useEffect(() => {
    if (refId) {
      setReferralCode(refId)
    }

    history.replace(ROUTE_PATHS.HOME)
  }, [refId])

  return null
}

export default InviteRedirect
