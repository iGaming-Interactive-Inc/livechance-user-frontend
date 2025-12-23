import { createSlice } from '@reduxjs/toolkit'
import { getWinningBetTypes } from '../../game-helper'
import { DEFAULT_PAGE_CALLS } from '../../utils/constants'
import { checkIfUserLikedStream, getAtomicRouletteDefaultGameDetails, getAtomicRouletteDefaultGameDetailsForPlayer, getAtomicRouletteLastRoundsDetails, getAtomicRouletteLobbyListing, getLiveStreamingListing, getRoundTopWins, getUserTopBets, placedBetAtomicRouletteGame } from '../thunk/atomicRouletteGame'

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
  likedStream: null,
  hostAllRoundDetails: null,
  defaultGameDetails: null,
  defaultPlayerGameDetails: null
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
    setLikedStream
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
        hostAllRoundDetails: null
      }
    },
    setLikedStream: (state, action) => {
      return {
        ...state,
        likedStream: !state.likedStream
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
      .addCase(getAtomicRouletteLobbyListing.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteRunningRounds: action?.payload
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
  }
})

export {
  appendMyBetsRoulette,
  resetNetProfitLoss, resetRouletteRoundDetails, setAtomicRouletteRoundResults, setBetLockFalse, setBetLockTrue, setCurrentRouletteRound, setDefaultSetting, setLikedStream, setRecentWinnings, setRouletteRoundEnd
}

export default reducer
