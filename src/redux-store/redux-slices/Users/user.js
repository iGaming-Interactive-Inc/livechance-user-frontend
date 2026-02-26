import { createSlice } from '@reduxjs/toolkit'
import { getLocalWalletSetting, setLocalWalletSetting } from '../../../utils/common-services/localstorage.services'
import { fetchUserInformation, getActiveJoiningBonus, getActiveReferralBonus, getBonusTransactions, getStreamerTransactions, getLiveWins, getUserPlacedBets, getWithdrawRequest, updateProfilePic, getReferralTransactions, fetchUserReferralDetails, fetchStreamerWalletBalance, fetchStreamerWalletTransactions, createStreamerWithdrawal } from '../../redux/thunk/Users/User'

const initialState = {
  user: null,
  selectedWallet: null,
  redirectToAfterLogin: '',
  transactions: {
    rows: [],
    count: 0
  },
  bonusTransactions: null,
  streamerTransactions: null,
  topBetTransactions: {
    rows: [],
    count: 0
  },
  withdrawRequestData: null,
  loading: false,
  qrCodeURl: null,
  showLoginOtp: false,
  roundData: null,
  showRoundHistoryModel: false,
  hideZeroCurrency: getLocalWalletSetting()?.hideZeroCurrency || false,
  displayFiatCurrency: getLocalWalletSetting()?.displayFiatCurrency || false,
  selectedFiat: getLocalWalletSetting()?.selectedFiat || 'USD',
  activeJoiningBonus: null,
  activeReferralBonus: null,
  emailVerificationError: null,
  serverSeedHashes: null,
  liveWins: [],
  referralDetails: {
    data: null,
    loading: false,
    error: null
  },
  streamerWalletBalance: null,
  streamerWithdrawLoading: false,
  sumsubKycStatus: {
    basicKyc: '',
    advancedKyc: ''
  },
  isRegionRestricted: null
}
const {
  actions: {
    resetUserStates, setUserData, setQrcodeUrl, setLoader, setSelectedWallet, setRedirectToAfterLogin, setAfterResetPassword, setTransactions, showLoginOtpHandle, setRoundData, setWalletSetting, setTopBetTransactions,
    setSumsubKycStatus, setRegionRestricted
  },
  reducer
} = createSlice({
  name: 'user',
  initialState,
  reducers: {
    resetUserStates: (state, action) => ({
      ...initialState,
      isRegionRestricted: state.isRegionRestricted
    }),
    setUserData: (state, action) => ({
      ...state,
      user: action.payload
    }),
    setQrcodeUrl: (state, action) => ({
      ...state,
      qrCodeURl: action.payload
    }),
    setSelectedWallet: (state, action) => ({
      ...state,
      selectedWallet: action.payload
    }),
    setRedirectToAfterLogin: (state, action) => ({
      ...state,
      redirectToAfterLogin: action.payload
    }),
    setAfterResetPassword: (state, action) => ({
      ...state,
      afterResetPassword: action.payload
    }),
    setLoader: (state, action) => ({
      ...state,
      loading: action.payload
    }),
    showLoginOtpHandle: (state, action) => ({
      ...state,
      showLoginOtp: action.payload
    }),
    setTransactions: (state, action) => ({
      ...state,
      transactions: action.payload
    }),
    setTopBetTransactions: (state, action) => ({
      ...state,
      topBetTransactions: action.payload
    }),
    setRoundData: (state, action) => ({
      ...state,
      roundData: action.payload,
      showRoundHistoryModel: !!action.payload
    }),
    setWalletSetting: (state, action) => {
      setLocalWalletSetting({
        hideZeroCurrency: action.payload.hideZero,
        displayFiatCurrency: action.payload.displayFiat,
        selectedFiat: action.payload.selectedFiatCurrency
      })
      return ({
        ...state,
        hideZeroCurrency: action.payload.hideZero,
        displayFiatCurrency: action.payload.displayFiat,
        selectedFiat: action.payload.selectedFiatCurrency
      })
    },
    setSumsubKycStatus: (state, action) => ({
      ...state,
      sumsubKycStatus: action.payload
    }),
    setRegionRestricted: (state, action) => ({
      ...state,
      isRegionRestricted: action.payload
    })
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserInformation.pending, (state, action) => ({
        ...state,
        fetchingUserInfo: true
      }))
      .addCase(fetchUserInformation.fulfilled, (state, action) => {
        return {
          ...state,
          fetchingUserInfo: false,
          user: action.payload.user,
          serverSeedHashes: action.payload.serverSeedHash,
          welcomeBonus: action.payload.welcomeBonus,
          // selectedWallet: action.payload.user.wallets.find(ele => ele.primary) || action.payload.user.wallets[0],
          loading: false,
          sumsubKycStatus: {
            ...state.sumsubKycStatus,
            ...action.payload.user.sumsubKycStatus
          }
        }
      })
      .addCase(fetchUserInformation.rejected, (state) => ({
        ...state,
        fetchingUserInfo: false
      }))
      .addCase(updateProfilePic.fulfilled, (state, action) => {
        return {
          ...state,
          user: { ...state.user, profileImageUrl: action.payload.location },
          loading: false
        }
      })

      .addCase(updateProfilePic.pending, (state, action) => {
        return {
          ...state,
          loading: true
        }
      })

      .addCase(updateProfilePic.rejected, (state, action) => {
        return {
          ...state,
          loading: false
        }
      })

    // .addCase(userLogout.fulfilled, (state, action) => {
    //   return {
    //     ...state,
    //     loading: false
    //   }
    // })

      .addCase(getUserPlacedBets.fulfilled, (state, action) => {
        return {
          ...state,
          transactions: action.payload,
          transactionLoading: false

        }
      })

      .addCase(getUserPlacedBets.pending, (state, action) => {
        return {
          ...state,
          transactions: [],
          transactionLoading: true

        }
      })

      .addCase(getUserPlacedBets.rejected, (state, action) => {
        return {
          ...state,
          transactions: [],
          transactionLoading: false

        }
      })

      .addCase(getWithdrawRequest.fulfilled, (state, action) => {
        return {
          ...state,
          withdrawRequestData: action.payload,
          loading: false
        }
      })

      // .addCase(verifyEmail.fulfilled, (state, action) => {
      //   return {
      //     ...state,
      //     loading: false
      //   }
      // })
      // .addCase(verifyEmail.rejected, (state, action) => {
      //   return {
      //     ...state,
      //     emailVerificationError: action.payload,
      //     loading: false
      //   }
      // })
      .addCase(getActiveJoiningBonus.fulfilled, (state, action) => {
        return {
          ...state,
          activeJoiningBonus: action.payload
        }
      })
      .addCase(getActiveReferralBonus.fulfilled, (state, action) => {
        return {
          ...state,
          activeReferralBonus: action.payload
        }
      })
      .addCase(getBonusTransactions.fulfilled, (state, action) => {
        return {
          ...state,
          bonusTransactions: action.payload
        }
      })
      .addCase(getStreamerTransactions.fulfilled, (state, action) => {
        return {
          ...state,
          streamerTransactions: action.payload
        }
      })
      .addCase(getReferralTransactions.fulfilled, (state, action) => {
        return {
          ...state,
          referralTransactions: action.payload
        }
      })
      .addCase(getLiveWins.fulfilled, (state, action) => {
        return {
          ...state,
          liveWins: action.payload
        }
      })
      // Referral details reducers
      .addCase(fetchUserReferralDetails.pending, (state) => {
        return {
          ...state,
          referralDetails: { data: state.referralDetails.data, loading: true, error: null }
        }
      })
      .addCase(fetchUserReferralDetails.fulfilled, (state, action) => {
        return {
          ...state,
          referralDetails: { data: action.payload, loading: false, error: null },
          // also store summary under user if desired
          user: state.user ? { ...state.user, referralDetails: action.payload } : state.user
        }
      })
      .addCase(fetchUserReferralDetails.rejected, (state, action) => {
        return {
          ...state,
          referralDetails: { data: state.referralDetails.data, loading: false, error: action.payload || true }
        }
      })
      // Streamer wallet balance
      .addCase(fetchStreamerWalletBalance.fulfilled, (state, action) => {
        return {
          ...state,
          streamerWalletBalance: action.payload?.balance ?? null
        }
      })
      // Streamer wallet transactions (reuses streamerTransactions state)
      .addCase(fetchStreamerWalletTransactions.fulfilled, (state, action) => {
        return {
          ...state,
          streamerTransactions: action.payload
        }
      })
      // Streamer withdrawal
      .addCase(createStreamerWithdrawal.pending, (state) => {
        return {
          ...state,
          streamerWithdrawLoading: true
        }
      })
      .addCase(createStreamerWithdrawal.fulfilled, (state, action) => {
        return {
          ...state,
          streamerWithdrawLoading: false,
          streamerWalletBalance: action.payload?.currentBalance ?? state.streamerWalletBalance
        }
      })
      .addCase(createStreamerWithdrawal.rejected, (state) => {
        return {
          ...state,
          streamerWithdrawLoading: false
        }
      })
  }
})

export default reducer
export {
  resetUserStates, setAfterResetPassword, setLoader, setQrcodeUrl, setRedirectToAfterLogin, setRoundData, setSelectedWallet, setTopBetTransactions, setTransactions, setUserData, setWalletSetting, showLoginOtpHandle,
  setSumsubKycStatus, setRegionRestricted
}
