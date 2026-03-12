import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isEmbedMode: false,
  sessionId: null,
  parentOrigin: null,
  themeConfig: {},
  connectionStatus: 'disconnected',
  isGuestMode: false,
  guestId: null,
  guestUsername: null,
  guestWalletBalance: null,
  guestWalletCurrency: null
}

const embedSlice = createSlice({
  name: 'embed',
  initialState,
  reducers: {
    setEmbedMode: (state, action) => {
      state.isEmbedMode = action.payload
    },
    setEmbedSession: (state, action) => {
      state.sessionId = action.payload.sessionId
      state.parentOrigin = action.payload.parentOrigin
    },
    setEmbedThemeConfig: (state, action) => {
      state.themeConfig = action.payload
    },
    setEmbedConnectionStatus: (state, action) => {
      state.connectionStatus = action.payload
    },
    setGuestMode: (state, action) => {
      state.isGuestMode = action.payload.isGuestMode
      state.guestId = action.payload.guestId
      state.guestUsername = action.payload.guestUsername
    },
    setGuestWalletBalance: (state, action) => {
      state.guestWalletBalance = action.payload
    },
    setGuestWalletCurrency: (state, action) => {
      state.guestWalletCurrency = action.payload
    },
    resetEmbedState: () => initialState
  }
})

export const {
  setEmbedMode,
  setEmbedSession,
  setEmbedThemeConfig,
  setEmbedConnectionStatus,
  setGuestMode,
  setGuestWalletBalance,
  setGuestWalletCurrency,
  resetEmbedState
} = embedSlice.actions

export default embedSlice.reducer
