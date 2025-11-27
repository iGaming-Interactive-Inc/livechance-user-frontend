import { createSlice } from '@reduxjs/toolkit'
import { userLogin } from '../../redux/thunk/Auth/Auth'
import { fetchUserInformation } from '../../redux/thunk/Users/User'
import { getPayloadFromToken } from '../../../utils/common-functions'

const defaultAuthState = {
  creditWalletWaitQueue: [],
  userInfo: null,
  userDetails: null,
  currencyId: null,
  currencyCode: null,
  isLoggedIn: false,
  serverSeedHashes: null
}

const userSlice = createSlice({
  name: 'userSlice',
  initialState: defaultAuthState,
  reducers: {
    appendCreditWalletWaitQueue: (state, action) => {
      return {
        ...state,
        creditWalletWaitQueue: [action.payload, ...state.creditWalletWaitQueue]
      }
    },
    updateCreditWalletWaitQueue: (state, action) => {
      let _creditWalletWaitQueue = state.creditWalletWaitQueue
      const _userInfoWallet = _creditWalletWaitQueue[_creditWalletWaitQueue.length - 1] ?? state.userInfo.wallet
      _creditWalletWaitQueue = _creditWalletWaitQueue?.slice(0, _creditWalletWaitQueue.length - 1)
      return {
        ...state,
        creditWalletWaitQueue: _creditWalletWaitQueue,
        userInfo: {
          ...state.userInfo,
          wallet: _userInfoWallet
        }
      }
    },
    setUserInfo: (state, action) => ({
      ...state,
      userInfo: {
        ...state.userInfo,
        wallet: action.payload
      }
    }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(userLogin.fulfilled, (state, action) => {
        const { user, wallet, accessToken } = action.payload
        const payload = getPayloadFromToken(accessToken)
        const currencyId = payload?.currencyId
        const currencyCode = payload?.currencyCode
        return {
          ...state,
          currencyId,
          currencyCode,
          userInfo: { user, wallet },
          isLoggedIn: true,
        }
      })
      .addCase(fetchUserInformation.fulfilled, (state, action) => {
        return {
          ...state,
          userDetails: action.payload.user,
          serverSeedHashes: action.payload.serverSeedHash
        }
      })
  }
})

export const { setUserInfo, appendCreditWalletWaitQueue, updateCreditWalletWaitQueue } = userSlice.actions

export default userSlice.reducer
