import { createSlice } from '@reduxjs/toolkit'
import { diceGamePlacedBet, getDiceGameBetRecord, getDiceGameHighRollerTransactions } from '../../redux/thunk/Games/diceGame'

const initialState = {
  loading: false,
  diceBetHistory: null,
  betResult: null,
  wins: 0,
  losses: 0,
  profit: 0,
  wagered: 0,
  diceHighRollerTransactions: null,
  showDiceSelectBetHistory: false,
  selectedBetDetailForFairness: null
}

const {
  actions: {
    setDiceBetHistory,
    resetDiceGameResult,
    setDiceLossCount,
    setDiceWinsCount,
    setProfit,
    setWagered,
    setShowDiceSelectBetHistory,
    setSelectedBetDetailForFairness
  },
  reducer
} = createSlice({
  name: 'diceGame',
  initialState,
  reducers: {
    setSelectedBetDetailForFairness: (state, action) => ({
      ...state,
      selectedBetDetailForFairness: action?.payload
    }),
    setShowDiceSelectBetHistory: (state, action) => ({
      ...state,
      showDiceSelectBetHistory: action?.payload
    }),
    setDiceBetHistory: (state, action) => ({
      ...state,
      diceBetHistory: action?.payload
    }),
    resetDiceGameResult: (state, action) => ({
      ...state,
      betResult: null
    }),
    setDiceWinsCount: (state, action) => {
      if (action.payload) {
        return {
          ...state,
          wins: action.payload.reset
        }
      }
      return {
        ...state,
        wins: state.wins + 1
      }
    },
    setDiceLossCount: (state, action) => {
      if (action.payload) {
        return {
          ...state,
          losses: action.payload.reset
        }
      }
      return {
        ...state,
        losses: state.losses + 1
      }
    },
    setProfit: (state, action) => {
      return {
        ...state,
        profit: action.payload
      }
    },
    setWagered: (state, action) => {
      return {
        ...state,
        wagered: action.payload
      }
    }

  },
  extraReducers: (builder) => {
    builder
      .addCase(diceGamePlacedBet.pending, (state, action) => {
        return {
          ...state,
          loading: true
        }
      })
      .addCase(diceGamePlacedBet.fulfilled, (state, action) => {
        return {
          ...state,
          loading: false,
          betResult: action?.payload
        }
      })
      .addCase(diceGamePlacedBet.rejected, (state, action) => {
        return {
          ...state,
          loading: false
        }
      })
      .addCase(getDiceGameBetRecord.pending, (state, action) => {
        return {
          ...state,
          loading: true
        }
      })
      .addCase(getDiceGameBetRecord.fulfilled, (state, action) => {
        return {
          ...state,
          loading: false,
          diceBetHistory: action?.payload
        }
      })
      .addCase(getDiceGameBetRecord.rejected, (state, action) => {
        return {
          ...state,
          loading: false
        }
      })
      .addCase(getDiceGameHighRollerTransactions.pending, (state, action) => {
        return {
          ...state,
          betsLoading: true
        }
      })
      .addCase(getDiceGameHighRollerTransactions.fulfilled, (state, action) => {
        return {
          ...state,
          diceHighRollerTransactions: action?.payload,
          betsLoading: false
        }
      })
      .addCase(getDiceGameHighRollerTransactions.rejected, (state, action) => {
        return {
          ...state,
          betsLoading: false
        }
      })
  }
})

export {
  setDiceBetHistory,
  resetDiceGameResult,
  setDiceWinsCount,
  setDiceLossCount,
  setProfit,
  setWagered,
  setShowDiceSelectBetHistory,
  setSelectedBetDetailForFairness
}

export default reducer
