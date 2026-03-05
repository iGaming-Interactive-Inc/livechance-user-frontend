import { createSlice } from '@reduxjs/toolkit'
import {
  betBehindOptIn,
  betBehindOptOut,
  betBehindUpdateBetAmount,
  betBehindGetSession,
  betBehindSelectGame,
  betBehindDeselectGame
} from '../thunk/betBehind'

const initialState = {
  session: null,
  isOptedIn: false,
  betAmount: 0,
  currentRound: null,
  recentRounds: [],
  activeViewerCount: 0,
  casinoGame: null, // { gameCode, provider, isScreenSharing }
  launchData: null, // from selectGame response (contains launchUrl for iframe)
  loading: false,
  error: null
}

const betBehindSlice = createSlice({
  name: 'betBehind',
  initialState,
  reducers: {
    // Socket event handlers
    setRoundStarted: (state, action) => {
      state.currentRound = {
        ...action.payload,
        status: 'pending'
      }
      // Increment local rounds counter for display (backend enforces the real limit)
      if (state.isOptedIn && state.session?.maxRounds) {
        const played = (state.session.roundsPlayed || 0) + 1
        if (played <= state.session.maxRounds) {
          state.session = {
            ...state.session,
            roundsPlayed: played
          }
        }
      }
    },
    setRoundResolved: (state, action) => {
      const resolved = action.payload
      state.currentRound = {
        ...state.currentRound,
        ...resolved,
        status: 'resolved'
      }
      // Prepend to recent rounds
      state.recentRounds = [
        { ...state.currentRound, ...resolved },
        ...state.recentRounds
      ].slice(0, 10)
    },
    setRoundRefunded: (state, action) => {
      const refunded = action.payload
      state.currentRound = {
        ...state.currentRound,
        ...refunded,
        status: 'refunded'
      }
      state.recentRounds = [
        { ...state.currentRound, ...refunded, status: 'refunded' },
        ...state.recentRounds
      ].slice(0, 10)
    },
    setViewerCount: (state, action) => {
      state.activeViewerCount = action.payload
    },
    setCasinoGame: (state, action) => {
      state.casinoGame = action.payload
    },
    clearCasinoGame: (state) => {
      state.casinoGame = null
      state.launchData = null
      state.session = null
      state.isOptedIn = false
      state.currentRound = null
      state.activeViewerCount = 0
    },
    setInsufficientFunds: (state) => {
      state.error = 'insufficient_funds'
      // Viewer was skipped — undo the optimistic roundsPlayed increment from setRoundStarted
      if (state.session?.maxRounds && state.session.roundsPlayed > 0) {
        state.session = {
          ...state.session,
          roundsPlayed: state.session.roundsPlayed - 1
        }
      }
    },
    setAutoOptedOut: (state) => {
      state.isOptedIn = false
      state.error = null
    },
    clearError: (state) => {
      state.error = null
    },
    resetBetBehind: () => initialState
  },
  extraReducers: (builder) => {
    // Opt In
    builder.addCase(betBehindOptIn.fulfilled, (state, action) => {
      state.session = action.payload?.session
      state.isOptedIn = true
      state.betAmount = parseFloat(action.payload?.session?.betAmount || 0)
      state.activeViewerCount = action.payload?.activeViewerCount || state.activeViewerCount
      state.loading = false
    })
    builder.addCase(betBehindOptIn.pending, (state) => { state.loading = true })
    builder.addCase(betBehindOptIn.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })

    // Opt Out
    builder.addCase(betBehindOptOut.fulfilled, (state, action) => {
      state.isOptedIn = false
      state.activeViewerCount = action.payload?.activeViewerCount || state.activeViewerCount
      state.loading = false
    })
    builder.addCase(betBehindOptOut.pending, (state) => { state.loading = true })
    builder.addCase(betBehindOptOut.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })

    // Update bet amount
    builder.addCase(betBehindUpdateBetAmount.fulfilled, (state, action) => {
      state.betAmount = parseFloat(action.payload?.session?.betAmount || state.betAmount)
      state.loading = false
    })

    // Get session
    builder.addCase(betBehindGetSession.fulfilled, (state, action) => {
      const data = action.payload
      state.session = data?.session
      state.isOptedIn = data?.session?.isActive || false
      state.betAmount = parseFloat(data?.session?.betAmount || 0)
      state.casinoGame = data?.casinoGame?.gameCode ? data.casinoGame : null
      state.recentRounds = data?.recentRounds || []
      state.activeViewerCount = data?.activeViewerCount || 0
      state.loading = false
    })
    builder.addCase(betBehindGetSession.pending, (state) => { state.loading = true })

    // Select game (streamer)
    builder.addCase(betBehindSelectGame.fulfilled, (state, action) => {
      state.launchData = action.payload?.launchData
      state.casinoGame = {
        gameCode: action.payload?.launchData?.gameCode,
        provider: action.payload?.provider || 'tequity',
        isScreenSharing: false
      }
      state.loading = false
    })
    builder.addCase(betBehindSelectGame.pending, (state) => { state.loading = true })
    builder.addCase(betBehindSelectGame.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })

    // Deselect game (streamer)
    builder.addCase(betBehindDeselectGame.fulfilled, (state) => {
      state.casinoGame = null
      state.launchData = null
      state.loading = false
    })
    builder.addCase(betBehindDeselectGame.pending, (state) => { state.loading = true })
    builder.addCase(betBehindDeselectGame.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })
  }
})

export const {
  setRoundStarted,
  setRoundResolved,
  setRoundRefunded,
  setViewerCount,
  setCasinoGame,
  clearCasinoGame,
  setInsufficientFunds,
  setAutoOptedOut,
  clearError,
  resetBetBehind
} = betBehindSlice.actions

export default betBehindSlice.reducer
