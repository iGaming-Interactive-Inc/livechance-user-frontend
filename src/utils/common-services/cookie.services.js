import { CURRENT_SELECTED_CURRENCY, IS_MP4_STREAM, MP4_LINK, TOKEN, ZEGO_CLOUD_TOKEN, REFERRAL_CODE } from '../../utils/constants/index'

export const getAuthToken = () => {
  const tokenString = window.sessionStorage.getItem(TOKEN)
  const userToken = JSON.parse(tokenString)
  return userToken
}

export const setAuthToken = userToken => {
  window.sessionStorage.setItem(TOKEN, JSON.stringify(userToken))
}
export const getZegoCloudToken = () => {
  const tokenString = window.sessionStorage.getItem(ZEGO_CLOUD_TOKEN)
  const userToken = JSON.parse(tokenString)
  return userToken
}

export const setZegoCloudToken = userToken => {
  window.sessionStorage.setItem(ZEGO_CLOUD_TOKEN, JSON.stringify(userToken))
}

export const removeZegoCloudToken = userToken => {
  sessionStorage.removeItem(ZEGO_CLOUD_TOKEN)
}

export const removeStreamingDetails = userToken => {
  sessionStorage.removeItem(MP4_LINK)
  sessionStorage.removeItem(IS_MP4_STREAM)
}

export const removeWelcomBonusFlag = () => {
  sessionStorage.removeItem('isFirstBonusDisplayed')
}

export const getFirstPurchaseBonusFlag = () => {
  return sessionStorage.getItem('isFirstPurchaseBonusDisplayed')
}

export const setFirstPurchaseBonusFlag = () => {
  sessionStorage.setItem('isFirstPurchaseBonusDisplayed', 'true')
}

export const removeFirstPurchaseBonusFlag = () => {
  sessionStorage.removeItem('isFirstPurchaseBonusDisplayed')
}

export const removeAuthToken = () => {
  sessionStorage.removeItem(TOKEN)
}

export const removeMaxBtn = () => {
  localStorage.removeItem('is-max-btn-enable')
}

export const setCurrentSelectedCurrency = (currency) => {
  window.sessionStorage.setItem(CURRENT_SELECTED_CURRENCY, currency)
}

export const getCurrentSelectedCurrency = () => {
  return window.sessionStorage.getItem(CURRENT_SELECTED_CURRENCY)
}

export const setReferralCode = (code) => {
  if (code) {
    window.sessionStorage.setItem(REFERRAL_CODE, code)
  }
}

export const getReferralCode = () => {
  return window.sessionStorage.getItem(REFERRAL_CODE)
}

export const removeReferralCode = () => {
  window.sessionStorage.removeItem(REFERRAL_CODE)
}

/* ==========================================================================
  Signin Action
========================================================================== */
export const signIn = ({ token, operatorId, role }) => {
  setAuthToken(token)
}

/* ==========================================================================
  Signout Action
========================================================================== */
export const signOut = () => {
  removeAuthToken()
  removeMaxBtn()
  removeZegoCloudToken()
  removeStreamingDetails()
  removeWelcomBonusFlag()
  removeFirstPurchaseBonusFlag()
}
