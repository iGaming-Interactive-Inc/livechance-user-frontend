import i18n from 'i18next'
import { createAsyncThunk } from '@reduxjs/toolkit'
import { loginService, signUpService, logoutService, updatePasswordService, forgetPasswordService, forgetVerifyPasswordService, verifyEmailService, recordUserDetails } from '../../../../network/services/auth.service'
import { signIn, signOut } from '../../../../utils/common-services/cookie.services'
import { handleLanguageChange } from '../../../redux-slices/Auth/authSlice'
// import { fetchUserInformation } from '../Users/User'
import { resetUserStates, setLoader } from '../../../redux-slices/Users/user'
import { LOADER_HANDLER_TYPES, METHOD_TYPES, ROUTE_PATHS } from '../../../../utils/constants'
import { resetUnfinishedBet } from '../../../redux-slices/Games/blackjack'
import { closeBootStrapModal } from '../../../../utils/helper'
import axiosInstanceService, { microServices } from '../../../../network/apis'
import { SuccessMessage } from '../../../../helpers/messages'
import { setShowsignUpPopup } from '../../../redux-slices/gameSetting'
import { setSumsubToken } from '../../../redux-slices/sumsub.slice'
/**
 * User Login Thunk
 */

export const userLogin = createAsyncThunk('user/login', async ({ userNameOrEmail, password, onLoginSuccess, OnLoginError }, thunkApi) => {
  try {
    const res = await loginService({ userNameOrEmail, password })
    signIn({
      token: res.accessToken
    })
    onLoginSuccess()
    // thunkApi.dispatch(fetchUserInformation())
    thunkApi.dispatch(setLoader(false))
    return res
  } catch (error) {
    OnLoginError(error)
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const gameCloseService = () => {
  return axiosInstanceService(METHOD_TYPES.post, 'user/game-close', {}, {
    server: microServices.USER_URL,
    handlerEnabled: false,
    loader: LOADER_HANDLER_TYPES.submit,
    successMessage: SuccessMessage.gameClose
  })
}

export const gameClose = createAsyncThunk('user/game-close', async (data, thunkApi) => {
  try {
    const res = await gameCloseService()
    if (res) {
      signOut()
    }
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const userSignUp = createAsyncThunk('user/signUp', async ({ userDetails, addToast, setShowPopup, history, setError, setOpenPromo }, thunkApi) => {
  try {
    const res = await signUpService(userDetails)
    thunkApi.dispatch(setLoader(false))
    addToast({ message: 'Email Verification Link Sent.', appearance: 'success' })
    closeBootStrapModal('#registerModal')
    window.$('#verificationLinkSent').modal('show')

    if (res && userDetails.affiliatedBy) {
      thunkApi.dispatch(setShowsignUpPopup(false))
      history.push('/')
    }
    // setShowPopup(true)
    if (res?.additionalInfo && Object.keys(res.additionalInfo).length) {
      i18n.changeLanguage(res.additionalInfo.languageCode)
      thunkApi.dispatch(handleLanguageChange(res.additionalInfo.languageCode))
    }
    return res
  } catch (error) {
    thunkApi.dispatch(setLoader(false))
    // Ensure the Register modal stays open or is reopened on any signup error
    try {
      thunkApi.dispatch(setShowsignUpPopup(true))
      // if (typeof window !== 'undefined' && window.$) {
      //   window.$('#registerModal').modal('show')
      // }
    } catch (e) {
      // no-op: guard for environments without jQuery/Bootstrap
    }

    let errorDescription = ''
    if (typeof error === 'string') {
      errorDescription = error
    } else if (Array.isArray(error)) {
      errorDescription = error[0]?.description
    } else {
      errorDescription = 'Something went wrong'
    }

    if (error && Array.isArray(error) && error[0]?.name === 'InvalidReferralCode') {
      // Show field-level error under promo code and ensure section is open
      if (typeof setOpenPromo === 'function') setOpenPromo(true)
      if (typeof setError === 'function') {
        setError('referrerCode', { type: 'server', message: error[0]?.description || 'Invalid Referral Code' })
      }
      return thunkApi.rejectWithValue(errorDescription)
    }

    addToast({ message: errorDescription, appearance: 'error' })
    return thunkApi.rejectWithValue(errorDescription)
  }
})

/**
 * Operator Logout Thunk
 */
export const userLogout = createAsyncThunk('user/logout', async ({ history, addToast }, thunkApi) => {
  try {
    const res = await logoutService()
    signOut()
    addToast({ message: 'User Logout Successfully', appearance: 'success' })
    // if (ethereumClient) {
    //   ethereumClient.disconnect()
    // }
    thunkApi.dispatch(resetUserStates(null))
    thunkApi.dispatch(resetUnfinishedBet())
    thunkApi.dispatch(setSumsubToken(null))
    history.push(ROUTE_PATHS.HOME)
    return res
  } catch (error) {
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})

/**
 * Operator Change Password Thunk
 */
export const updatePassword = createAsyncThunk('update/password', async ({ oldPassword, newPassword, addToast }, thunkApi) => {
  try {
    const res = await updatePasswordService({ oldPassword, newPassword })
    thunkApi.dispatch(setLoader(false))
    addToast({ message: 'Password has been changed successfully', appearance: 'success' })
    return res
  } catch (error) {
    thunkApi.dispatch(setLoader(false))
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const forgetPassword = createAsyncThunk('forget/password', async ({ userNameOrEmail, addToast, onForgetPasswordSuccess }, thunkApi) => {
  try {
    thunkApi.dispatch(setLoader(true))
    const res = await forgetPasswordService({ userNameOrEmail })
    thunkApi.dispatch(setLoader(false))
    addToast({ message: 'Token has been sent to your Email, please verify', appearance: 'success' })
    onForgetPasswordSuccess()
    return res
  } catch (error) {
    thunkApi.dispatch(setLoader(false))
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const VerifyPasswordToken = createAsyncThunk('verifyforget/password', async ({ params, addToast, onResetPasswordSuccess }, thunkApi) => {
  try {
    const res = await forgetVerifyPasswordService(params)
    thunkApi.dispatch(setLoader(false))
    addToast({ message: 'Password has been changed', appearance: 'success' })
    // thunkApi.dispatch(setShowLoginPopup(true))
    onResetPasswordSuccess()
    return res
  } catch (error) {
    thunkApi.dispatch(setLoader(false))
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const verifyEmail = createAsyncThunk('verifyforget/password', async ({ param, addToast, history }, thunkApi) => {
  try {
    const res = await verifyEmailService(param)
    addToast({ message: 'Email has been verified', appearance: 'success' })
    signIn({
      token: res?.accessToken
    })
    // history.push('/')
    return res
  } catch (error) {
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const updateUserEmail = createAsyncThunk('user/record-user-detail', async ({ param, addToast, reset }, thunkApi) => {
  try {
    const res = await recordUserDetails(param)
    addToast({ message: 'Early admission done.', appearance: 'success' })
    reset()
    return res
  } catch (error) {
    addToast({ message: error[0].description, appearance: 'error' })
    return thunkApi.rejectWithValue(error[0].description)
  }
})
