import { createSlice } from '@reduxjs/toolkit'
import { loadBreezeCashPurchasePage, loadBreezeCashPayoutPage } from '../../redux/thunk/BreezeCash/BreezeCash'

const initialState = {
  breezeCashDetails: null,
  loading: false,
  error: null,
  closeRedeemModalSignal: 0
}

const { reducer, actions } = createSlice({
  name: 'breezeCash',
  initialState,
  reducers: {
    clearBreezeCashDetails: (state) => {
      state.breezeCashDetails = null
      state.loading = false
      state.error = null
    },
    signalCloseRedeemModal: (state) => {
      state.closeRedeemModalSignal = (state.closeRedeemModalSignal || 0) + 1
    },
    resetSignalCloseRedeemModal: (state) => {
      state.closeRedeemModalSignal = 0
    }
  },
  extraReducers: (builder) => {
    builder
      // Purchase page
      .addCase(loadBreezeCashPurchasePage.pending, (state) => {
        state.loading = true
        state.error = null
        state.breezeCashDetails = null
      })
      .addCase(loadBreezeCashPurchasePage.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        state.breezeCashDetails = action?.payload
      })
      .addCase(loadBreezeCashPurchasePage.rejected, (state, action) => {
        state.loading = false
        state.breezeCashDetails = null
        state.error = action?.payload || action?.error?.message || 'Failed to load purchase page'
      })
      // Payout page
      .addCase(loadBreezeCashPayoutPage.pending, (state) => {
        state.loading = true
        state.error = null
        state.breezeCashDetails = null
      })
      .addCase(loadBreezeCashPayoutPage.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        state.breezeCashDetails = action?.payload
      })
      .addCase(loadBreezeCashPayoutPage.rejected, (state, action) => {
        state.loading = false
        state.breezeCashDetails = null
        state.error = action?.payload || action?.error?.message || 'Failed to load payout page'
      })
  }
})

export const { clearBreezeCashDetails, signalCloseRedeemModal, resetSignalCloseRedeemModal } = actions

export default reducer
