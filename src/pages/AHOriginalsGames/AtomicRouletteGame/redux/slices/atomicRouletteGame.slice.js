import { createSlice } from '@reduxjs/toolkit'
import { getWinningBetTypes } from '../../game-helper'
import { DEFAULT_PAGE_CALLS } from '../../utils/constants'
import { checkIfUserLikedStream, getAtomicRouletteDefaultGameDetails, getAtomicRouletteDefaultGameDetailsForPlayer, getAtomicRouletteLastRoundsDetails, getAtomicRouletteLobbyListing, getLiveStreamingListing, getRoundTopWins, getUserTopBets, placedBetAtomicRouletteGame, updateStreamDetails } from '../thunk/atomicRouletteGame'

// Local persistence for creator mode
const CREATOR_MODE_STORAGE_KEY = 'atomicRouletteCreatorModeState'

const DEFAULT_CREATOR_MODE_STATE = {
  isCreatorModeEnabled: false,
  selectedWallet: { currencyId: '2', amount: 10000, currencyCode: 'GC' },
  liveCashWallet: { currencyId: '1', amount: 500, currencyCode: 'SC' },
  blueChipWallet: { currencyId: '2', amount: 10000, currencyCode: 'GC' },
  liveCashTransactions: [],
  blueChipTransactions: [],
  hostPlacedBetsByRoundId: {},
  currentRoundId: null
}

const loadCreatorModeState = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const data = window.localStorage.getItem(CREATOR_MODE_STORAGE_KEY)
      if (data) {
        const parsed = JSON.parse(data)
        // Shallow merge but always use default for isCreatorModeEnabled
        return { ...DEFAULT_CREATOR_MODE_STATE, ...parsed, isCreatorModeEnabled: DEFAULT_CREATOR_MODE_STATE.isCreatorModeEnabled }
      }
    }
  } catch (e) {
    // ignore parse/storage errors and fallback to defaults
  }
  return DEFAULT_CREATOR_MODE_STATE
}

const initialState = {
  placedBetData: null,
  betLock: true,
  betLoading: false,
  myRouletteBetsData: { count: 0, rows: [] },
  myRouletteBetsLoading: false,
  showWin: false,
  recentWinning: null,
  winTypesContent: null,
  netProfitLoss: 0,
  defaultSetting: null,
  liveStreamingListing: null,
  liveStreamingListingLoading: true,
  currentRouletteRound: [],
  recentRoundResults: [],
  atomicRouletteTopBets: null,
  atomicRouletteTopWins: null,
  atomicRouletteRunningRounds: [],
  atomicRouletteRunningRoundsLoading: false,
  likedStream: null,
  hostAllRoundDetails: null,
  defaultGameDetails: null,
  defaultPlayerGameDetails: null,
  creatorModeState: loadCreatorModeState()
}

const {
  actions: {
    setBetLockTrue,
    setBetLockFalse,
    setRouletteRoundEnd,
    appendMyBetsRoulette,
    resetNetProfitLoss,
    setDefaultSetting,
    setRecentWinnings,
    setCurrentRouletteRound,
    setAtomicRouletteRoundResults,
    resetRouletteRoundDetails,
    setLikedStream,
    setCreatorMode,
    setCreatorModeCurrentRoundId,
    setCreatorModeHostPlacedBetsByRoundId,
    updateCreatorModeBlueChipWallet,
    updateCreatorModeLiveCashWallet,
    setCreatorModeSelectedWallet,
    resetCreatorMode
  },
  reducer
} = createSlice({
  name: 'atomicRouletteGame',
  initialState,
  reducers: {
    setBetLockTrue: (state, action) => {
      return {
        ...state,
        betLock: true
      }
    },
    setBetLockFalse: (state, action) => {
      return {
        ...state,
        betLock: false
      }
    },
    setRouletteRoundEnd: (state, action) => {
      return {
        ...state,
        showWin: true,
        betLock: false,
        recentWinning: [state.placedBetData, ...state.recentWinning].slice(0, 4)
      }
    },
    appendMyBetsRoulette: (state, action) => {
      const { nextServerSeedHash, ...data } = state.placedBetData || { nextServerSeedHash: '', data: {} }
      if (nextServerSeedHash) {
        const myBetsDataRows = [data, ...state.myRouletteBetsData?.rows]
        if (myBetsDataRows.length > DEFAULT_PAGE_CALLS) {
          myBetsDataRows.pop()
        }
        return {
          ...state,
          myRouletteBetsData: {
            count: state.myRouletteBetsData?.count + 1,
            rows: myBetsDataRows
          }
        }
      }
      return state
    },
    resetNetProfitLoss: (state, action) => ({
      ...state,
      netProfitLoss: 0
    }),
    setDefaultSetting: (state, action) => ({
      ...state,
      defaultSetting: action.payload
    }),
    setRecentWinnings: (state, action) => {
      const recentWinning = [...state.recentWinning, action.payload]
      return {
        ...state,
        recentWinning: recentWinning
      }
    },
    setCurrentRouletteRound: (state, action) => {
      return {
        ...state,
        currentRouletteRound: action.payload
      }
    },
    setAtomicRouletteRoundResults: (state, action) => {
      return {
        ...state,
        recentRoundResults: [...state.recentRoundResults, action.payload]
      }
    },
    resetRouletteRoundDetails: (state, action) => {
      return {
        placedBetData: null,
        betLock: true,
        betLoading: false,
        myRouletteBetsData: { count: 0, rows: [] },
        myRouletteBetsLoading: false,
        showWin: false,
        recentWinning: null,
        winTypesContent: null,
        netProfitLoss: 0,
        defaultSetting: null,
        liveStreamingListing: null,
        liveStreamingListingLoading: true,
        currentRouletteRound: [],
        recentRoundResults: [],
        atomicRouletteTopBets: null,
        atomicRouletteTopWins: null,
        atomicRouletteRunningRounds: [],
        likedStream: null,
        hostAllRoundDetails: null,
        creatorModeState: DEFAULT_CREATOR_MODE_STATE
      }
    },
    setLikedStream: (state, action) => {
      return {
        ...state,
        likedStream: !state.likedStream
      }
    },
    setCreatorMode: (state, action) => {
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          isCreatorModeEnabled: action.payload
        }
      }
    },
    setCreatorModeCurrentRoundId: (state, action) => {
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          currentRoundId: action.payload
        }
      }
    },
    setCreatorModeHostPlacedBetsByRoundId: (state, action) => {
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          hostPlacedBetsByRoundId: {
            ...state?.creatorModeState?.hostPlacedBetsByRoundId,
            ...action.payload
          }
        }
      }
    },
    updateCreatorModeLiveCashWallet: (state, action) => {
      let updatedSelectedWallet = state?.creatorModeState?.selectedWallet
      if (updatedSelectedWallet?.currencyId === '1') {
        updatedSelectedWallet = {
          ...updatedSelectedWallet,
          amount: updatedSelectedWallet.amount + action.payload
        }
      }
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          selectedWallet: updatedSelectedWallet,
          liveCashWallet: {
            ...state?.creatorModeState?.liveCashWallet,
            amount: state?.creatorModeState?.liveCashWallet.amount + action.payload
          }
        }
      }
    },
    updateCreatorModeBlueChipWallet: (state, action) => {
      let updatedSelectedWallet = state?.creatorModeState?.selectedWallet
      if (updatedSelectedWallet?.currencyId === '2') {
        updatedSelectedWallet = {
          ...updatedSelectedWallet,
          amount: updatedSelectedWallet.amount + action.payload
        }
      }
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          selectedWallet: updatedSelectedWallet,
          blueChipWallet: {
            ...state?.creatorModeState?.blueChipWallet,
            amount: state?.creatorModeState?.blueChipWallet.amount + action.payload
          }
        }
      }
    },
    setCreatorModeSelectedWallet: (state, action) => {
      return {
        ...state,
        creatorModeState: {
          ...state.creatorModeState,
          selectedWallet: action.payload
        }
      }
    },
    resetCreatorMode: (state, action) => {
      return {
        ...state,
        creatorModeState: {
          isCreatorModeEnabled: true,
          selectedWallet: { currencyId: '2', amount: 10000, currencyCode: 'GC' },
          liveCashWallet: { currencyId: '1', amount: 500, currencyCode: 'SC' },
          blueChipWallet: { currencyId: '2', amount: 10000, currencyCode: 'GC' },
          liveCashTransactions: [],
          blueChipTransactions: [],
          hostPlacedBetsByRoundId: {},
          currentRoundId: null
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placedBetAtomicRouletteGame.pending, (state, action) => {
        return {
          ...state,
          showWin: false,
          betLoading: true,
          winTypesContent: null
        }
      })
      .addCase(placedBetAtomicRouletteGame.fulfilled, (state, action) => {
        const { winningNumber, betAmount, winningAmount } = action.payload || { winningNumber: 0 }

        const winTypesContent = getWinningBetTypes(winningNumber)
        const newNetGain = state.netProfitLoss + parseFloat(winningAmount) - parseFloat(betAmount)
        return {
          ...state,
          winTypesContent,
          placedBetData: action.payload,
          betLoading: false,
          netProfitLoss: newNetGain
        }
      })
      .addCase(placedBetAtomicRouletteGame.rejected, (state, action) => {
        return {
          ...state,
          betLock: false,
          betLoading: false
        }
      })
      // .addCase(getMyBetsRoulette.pending, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsData: action.payload,
      //     myRouletteBetsLoading: true,
      //     betsLoading: true
      //   }
      // })
      // .addCase(getMyBetsRoulette.fulfilled, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsData: action.payload,
      //     myRouletteBetsLoading: false,
      //     betsLoading: false
      //   }
      // })
      // .addCase(getMyBetsRoulette.rejected, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsLoading: false,
      //     betsLoading: false
      //   }
      // })
      .addCase(getLiveStreamingListing.pending, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: true
        }
      })
      .addCase(getLiveStreamingListing.fulfilled, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: false,
          liveStreamingListing: action?.payload
        }
      })
      .addCase(getLiveStreamingListing.rejected, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: true
        }
      })
      .addCase(getUserTopBets.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteTopBets: action?.payload
        }
      })
      .addCase(getRoundTopWins.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteTopWins: action?.payload
        }
      })
      .addCase(getAtomicRouletteLobbyListing.pending, (state, action) => {
        return {
          ...state,
          atomicRouletteRunningRoundsLoading: true
        }
      })
      .addCase(getAtomicRouletteLobbyListing.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteRunningRoundsLoading: false,
          atomicRouletteRunningRounds: action?.payload
        }
      })
      .addCase(getAtomicRouletteLobbyListing.rejected, (state, action) => {
        return {
          ...state,
          atomicRouletteRunningRoundsLoading: false
        }
      })
      .addCase(checkIfUserLikedStream.fulfilled, (state, action) => {
        return {
          ...state,
          likedStream: action?.payload?.data?.isLike
        }
      })
      .addCase(getAtomicRouletteLastRoundsDetails.fulfilled, (state, action) => {
        return {
          ...state,
          hostAllRoundDetails: action?.payload
        }
      })
      .addCase(getAtomicRouletteDefaultGameDetails.fulfilled, (state, action) => {
        return {
          ...state,
          defaultGameDetails: action?.payload?.AtomicRouletteBetSettings
        }
      })
      .addCase(getAtomicRouletteDefaultGameDetailsForPlayer.fulfilled, (state, action) => {
        return {
          ...state,
          defaultPlayerGameDetails: action?.payload
        }
      })
      .addCase(updateStreamDetails.fulfilled, (state, action) => {
        return state
      })
  }
})

export {
  appendMyBetsRoulette,
  resetNetProfitLoss,
  resetRouletteRoundDetails,
  setAtomicRouletteRoundResults,
  setBetLockFalse,
  setBetLockTrue,
  setCurrentRouletteRound,
  setDefaultSetting,
  setLikedStream,
  setRecentWinnings,
  setRouletteRoundEnd,
  setCreatorMode,
  setCreatorModeCurrentRoundId,
  setCreatorModeHostPlacedBetsByRoundId,
  updateCreatorModeBlueChipWallet,
  updateCreatorModeLiveCashWallet,
  setCreatorModeSelectedWallet,
  resetCreatorMode
}

export default reducer
