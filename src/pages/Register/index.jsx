import { useCallback } from 'react'
// import { useTranslation } from 'react-i18next'

import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { useLocation } from 'react-use'
import { useToast } from '../../components/CustomAddToast'
import GamePopup from '../../components/GamePopup'
import RegisterPopupContent from '../../components/GamePopupContent/RegisterPopupContent'
import { setLoader } from '../../redux-store/redux-slices/Users/user'
import { usersignUp } from '../../redux-store/redux/thunk/Auth/Auth'
import { closeBootStrapModal } from '../../utils/helper'
import './register.scss'

const Register = ({ setShowPopup, showsignUpPopup, handlesignUpPopClose }) => {
  // const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const history = useHistory()
  const { search } = useLocation()
  const affiliateCode = new URLSearchParams(search).get('affiliateCode')
  const { loading } = useSelector(state => state.user)
  const { siteInfo } = useSelector(state => state.gameSetting)

  const { addToast } = useToast()

  const handleRegisterSubmit = useCallback(async (userDetails, reset, ctx = {}) => {
    if (affiliateCode) {
      userDetails.affiliatedBy = affiliateCode
    }
    try {
      const { setError, setOpenPromo } = ctx
      dispatch(setLoader(true))
      dispatch(
        usersignUp({
          userDetails,
          addToast,
          setShowPopup,
          reset,
          history,
          setError,
          setOpenPromo
        })
      )
    } catch (e) {
      console.log('❌error --->', e)
      addToast({ message: e.message, appearance: 'error' })
    }
  }, [affiliateCode, addToast])

  const handleRedirectToTnC = useCallback(() => {
    const info = siteInfo?.find(info => info?.slug === 'terms-condition')
    if (info) {
      closeBootStrapModal('#registerModal')
      history.push(`/site-info/${info?.slug}`)
    }
  }, [siteInfo])

  return (
    <>
      <GamePopup
        id='registerModal'
        title='Create an account'
        className={`auth-modal-form ${showsignUpPopup ? 'show d-block' : ''}`}
        handleClose={handlesignUpPopClose}
      >
        <RegisterPopupContent
          handleRegisterSubmit={handleRegisterSubmit}
          loading={loading}
          handleRedirectToTnC={handleRedirectToTnC}
        />
      </GamePopup>
    </>
  )
}

export default Register
