import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'
import { useToast } from '../../components/CustomAddToast'
import GamePopup from '../../components/GamePopup'
import LoginPopupContent from '../../components/GamePopupContent/LoginPopupContent'
import { setShowLoginPopup, setShowsignUpPopup } from '../../redux-store/redux-slices/gameSetting'
import { setLoader, setRedirectToAfterLogin, showLoginOtpHandle } from '../../redux-store/redux-slices/Users/user'
import { userLogin } from '../../redux-store/redux/thunk/Auth/Auth'
import { ROUTE_PATHS } from '../../utils/constants'
import { closeBootStrapModal } from '../../utils/helper'
import './login.scss'

const Login = ({ showLoginPopUp, handleLogInPopClose, handleSwitchToRegister }) => {
  const { t } = useTranslation('home')

  const { siteInfo } = useSelector(state => state.gameSetting)
  const { redirectToAfterLogin } = useSelector(state => state.user)

  const location = useLocation()
  const history = useHistory()
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { state } = useLocation()

  const onLoginSuccess = () => {
    // Determine where to redirect the user after a successful login
    const from = location?.state?.from

    let targetPath = null

    if (redirectToAfterLogin) {
      targetPath = redirectToAfterLogin
      dispatch(setRedirectToAfterLogin(''))
    } else if (location.pathname === ROUTE_PATHS.DICE_GAME_DEMO) {
      // Preserve existing demo flow: if logged in from demo page, go to real game
      targetPath = ROUTE_PATHS.DICE_GAME
    } else if (from) {
      // Redirect back to the originally intended private route
      if (typeof from === 'string') {
        targetPath = from
      } else {
        const pathname = from?.pathname || '/'
        const search = from?.search || ''
        const hash = from?.hash || ''
        targetPath = `${pathname}${search}${hash}`
      }
    }

    dispatch(setShowLoginPopup(false))
    closeBootStrapModal('#loginModal')
    addToast({ message: t('signin.successfullyLoggedIn'), appearance: 'success' })

    if (targetPath) {
      // Replace the current /login entry with the intended target
      if (targetPath.includes('/casino/game/atomic-roulette/join-stream')) {
        history.replace(targetPath, state?.from?.state || {})
      } else {
        history.replace(targetPath)
      }
    } else if (location.pathname === ROUTE_PATHS.LOGIN) {
      // Fallback: if we are on /login without a target, go to home
      history.push(ROUTE_PATHS.HOME)
    }
  }
  const OnLoginError = (error) => {
    dispatch(setLoader(false))
    if (error[0].description === 'otp required') {
      handleLogInPopClose()
      dispatch(showLoginOtpHandle(true))
    }
    addToast({ message: error[0].description, appearance: 'error' })
  }
  const handleLoginSubmit = useCallback(async loginDetails => {
    dispatch(setLoader(true))
    dispatch(
      userLogin({
        userNameOrEmail: loginDetails.userNameOrEmail,
        password: loginDetails.password,
        onLoginSuccess,
        OnLoginError
      })
    )
  }, [onLoginSuccess, OnLoginError, dispatch])

  const handleRedirectToTnC = useCallback(() => {
    const info = siteInfo?.find(info => info?.slug === 'terms-condition')
    if (info) {
      closeBootStrapModal('#loginModal')
      history.push(`/site-info/${info?.slug}`)
    }
  }, [siteInfo])

  const modalCloseHandler = () => {
    dispatch(setShowLoginPopup(false))
    dispatch(setShowsignUpPopup(false))
  }
  return (
    <>
      {/* <!-- LOGIN MODAL START --> */}
      <GamePopup
        id='loginModal'
        title={t('signin.title')}
        className={`auth-modal-form ${showLoginPopUp ? 'show d-block' : ''}`}
        modalContentClass='login-modal'
        handleClose={(e) => {
          handleLogInPopClose(e)
        }}
        handleCloseModal={(e) => {
          // modalCloseHandler(e)
        }}
      >
        <LoginPopupContent
          id='loginModal'
          handleLoginSubmit={handleLoginSubmit}
          handleRedirectToTnC={handleRedirectToTnC}
          handleSwitchToRegister={handleSwitchToRegister}
        />
      </GamePopup>
    </>
  )
}

export default Login
