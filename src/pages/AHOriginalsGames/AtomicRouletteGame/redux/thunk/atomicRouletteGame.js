import { createAsyncThunk } from '@reduxjs/toolkit'
import { pixiResetRoulette } from '../../../../../GamePixiLogic/AtomicRoulette/scripts/bridge'
import { addStreamPosterService, checkIfUserLikedStreamService, closeLiveStreamOfHostService, createUserReportService, deselectGameService, getAtomicRouletteDefaultGameDetailsForPlayerService, getAtomicRouletteDefaultGameDetailsService, getAtomicRouletteLastRoundsDetailsService, getAtomicRouletteLobbyListingService, getLiveStreamingListingService, getRoundTopWinsService, getStreamByUsernameService, getStreamStateByMeetingIdService, getUserTopBetsService, getZegoCloudTokenService, hostPlaceBetAtomicRouletteGameService, hostPublishStreamService, likeDislikeStreamService, placeBetAtomicRouletteGameService, saveAtomicRouletteDefaultGameDetailsForPlayerService, saveAtomicRouletteDefaultGameDetailsService, selectGameService, sendHostTipService, updateLiveStreamDetailsService } from '../../services/atomicRouletteGame.service'
import { setSelectedWallet, setUserData } from '../../../../../redux-store/redux-slices/Users/user'
import { setCurrentSelectedCurrency, setZegoCloudToken } from '../../../../../utils/common-services/cookie.services'
import { delay } from '../../../../../utils/helper'
import { updateCreatorModeLiveCashWallet } from '../slices/atomicRouletteGame.slice'

const updateUserBalanceOnWallet = (thunkApi, payload) => {
  const { user, selectedWallet } = thunkApi?.getState()?.user
  const { betDetails } = payload
  const totalBetAmount = betDetails?.reduce(
    (acc, cur) => acc + +cur.amount,
    0
  )
  const updatedWalletData = {
    id: selectedWallet?.id,
    currencyId: selectedWallet?.currencyId,
    amount: +selectedWallet?.amount - totalBetAmount
  }

  const userWalletData = user?.wallets
  const updatedUserWalletData = userWalletData?.map(ele => {
    if (ele.id === updatedWalletData.id) {
      return { ...ele, amount: updatedWalletData.amount }
    } else {
      return ele
    }
  })
  // if (selectedWallet?.currencyId === updatedWalletData?.currencyId) {
  thunkApi?.dispatch(setSelectedWallet({
    ...selectedWallet,
    amount: updatedWalletData.amount
  }))
  // }
  setCurrentSelectedCurrency(selectedWallet?.currencyId)
  thunkApi?.dispatch(setUserData({
    ...user,
    wallets: updatedUserWalletData
  }))
}

export const placedBetAtomicRouletteGame = createAsyncThunk('atomic-roulette-game/place-bet',
  async ({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet }, thunkApi) => {
    try {
      const res = await placeBetAtomicRouletteGameService(payload)
      if (res?.winningNumber !== undefined) {
        // Avoid updating the wallet for the player. It is getting updated by hook
        // updateUserBalanceOnWallet(thunkApi, payload)
        if (isAutoBet) addToast({ message: 'Auto Bet Started', appearance: 'success' })
        setTimeout(() => {
          addToast({ message: 'Bet Place Successfully', appearance: 'success' })
        }, 4000)
        await delay(1000)
        generateRandomClientSeed()
      } else {
        pixiResetRoulette()
      }
      return { ...res, game: { id: '5', name: 'atomic-roulette' } }
    } catch (error) {
      pixiResetRoulette()
      addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const hostPlacedBetAtomicRouletteGame = createAsyncThunk('atomic-roulette-game/host-place-bet',
  async ({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet }, thunkApi) => {
    try {
      const res = await hostPlaceBetAtomicRouletteGameService(payload)
      if (res?.winningNumber !== undefined) {
        const state = thunkApi?.getState()?.atomicRouletteGame
        const creatorModeState = state?.creatorModeState || {}

        if (creatorModeState?.isCreatorModeEnabled && creatorModeState?.selectedWallet?.currencyId === '1') {
          // Creator mode SC: deduct from fake wallet
          const totalBetAmount = res?.betDetails?.reduce((acc, cur) => acc + +cur.amount, 0)
          thunkApi?.dispatch(updateCreatorModeLiveCashWallet(-Number(totalBetAmount)))
        } else {
          // Everything else (GC, or not in creator mode): normal behavior
          updateUserBalanceOnWallet(thunkApi, payload)
        }

        if (isAutoBet) addToast({ message: 'Auto Bet Started', appearance: 'success' })

        setTimeout(() => {
          addToast({ message: 'Bet Place Successfully', appearance: 'success' })
        }, 4000)
        await delay(1000)
        generateRandomClientSeed()
      } else {
        pixiResetRoulette()
      }
      return { ...res, game: { id: '5', name: 'atomic-roulette' } }
    } catch (error) {
      pixiResetRoulette()
      addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getLiveStreamingListing = createAsyncThunk('atomic-roulette-game/live-streaming-listing', async (_, thunkApi) => {
  try {
    const res = await getLiveStreamingListingService()
    return res
  } catch (error) {
    console.log('❌ error --->', error)
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const fetchZegoCloudToken = createAsyncThunk('live-streaming-listing/get-zego-token', async (_, thunkApi) => {
  try {
    const res = await getZegoCloudTokenService()
    setZegoCloudToken(res?.zegocloudToken)
    return res
  } catch (error) {
    console.log('❌ error --->', error)
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const sendHostTip = createAsyncThunk('host/send-tip',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await sendHostTipService(payload)
      addToast({ message: 'Tip Sent Successfully', appearance: 'success' })
      return res
    } catch (error) {
      addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const createUserReport = createAsyncThunk('reporting/create-user-report',
  async ({ payload }, thunkApi) => {
    try {
      const res = await createUserReportService(payload)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error?.[0]?.description || error?.message)
    }
  }
)

export const getRoundTopWins = createAsyncThunk(
  'user/user-top-wins',
  async (data, _, thunkApi) => {
    try {
      const res = await getRoundTopWinsService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getUserTopBets = createAsyncThunk(
  'user/user-top-bets',
  async (data, _, thunkApi) => {
    try {
      const res = await getUserTopBetsService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAtomicRouletteLobbyListing = createAsyncThunk(
  'user-host/live-stream-listing',
  async (data, _, thunkApi) => {
    try {
      const res = await getAtomicRouletteLobbyListingService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const checkIfUserLikedStream = createAsyncThunk(
  'user/check-if-liked-stream',
  async (data, _, thunkApi) => {
    try {
      const res = await checkIfUserLikedStreamService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const likeDislikeStream = createAsyncThunk('host/send-tip',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await likeDislikeStreamService(payload)
      const message =
      payload?.isLike === true
        ? 'Liked Stream!'
        : payload?.isLike === false
          ? 'Disliked Stream!'
          : 'Removed Reaction'
      addToast({ message: message, appearance: 'success' })
      return res
    } catch (error) {
      addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAtomicRouletteLastRoundsDetails = createAsyncThunk(
  'atomic-roulette-game/last-rounds-details',
  async (data, _, thunkApi) => {
    try {
      const res = await getAtomicRouletteLastRoundsDetailsService(data)
      return res
    } catch (error) {
      console.log('❌ error --->', error)
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAtomicRouletteDefaultGameDetails = createAsyncThunk(
  'atomic-roulette-game/default-game-details',
  async (data, _, thunkApi) => {
    try {
      const res = await getAtomicRouletteDefaultGameDetailsService(data)
      return res
    } catch (error) {
      console.log('❌ error --->', error)
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const saveAtomicRouletteDefaultGameDetails = createAsyncThunk(
  'atomic-roulette-game/save-default-game-details',
  async (data, { addToast }, thunkApi) => {
    try {
      const res = await saveAtomicRouletteDefaultGameDetailsService(data)
      addToast({ message: 'Default game details saved successfully', appearance: 'success' })
      return res
    } catch (error) {
      console.log('❌ error --->', error)
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const saveAtomicRouletteDefaultGameForPlayerDetails = createAsyncThunk(
  'atomic-roulette-game/save-default-game-for-player-details',
  async (data, { addToast }, thunkApi) => {
    try {
      const res = await saveAtomicRouletteDefaultGameDetailsForPlayerService(data)
      addToast({ message: 'Default game details saved successfully', appearance: 'success' })
      return res
    } catch (error) {
      console.log('❌ error --->', error)
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAtomicRouletteDefaultGameDetailsForPlayer = createAsyncThunk(
  'atomic-roulette-game/default-game-details-for-player',
  async (data, _, thunkApi) => {
    try {
      const res = await getAtomicRouletteDefaultGameDetailsForPlayerService(data)
      return res
    } catch (error) {
      console.log('❌ error --->', error)
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const addStreamPoster = createAsyncThunk(
  'add/stream-poster',
  async (data, thunkApi) => {
    try {
      const res = await addStreamPosterService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

/**
 * Host Publish Stream Thunk
 */

export const hostPublishStream = createAsyncThunk('host/publish-stream', async (data, thunkApi) => {
  try {
    const res = await hostPublishStreamService(data)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const hostStopPublishStream = createAsyncThunk('host/stop-publish-stream', async (data, thunkApi) => {
  try {
    const res = await closeLiveStreamOfHostService(data)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const updateStreamDetails = createAsyncThunk('host/update-live-streaming-details', async (data, thunkApi) => {
  try {
    const res = await updateLiveStreamDetailsService(data)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const selectGame = createAsyncThunk('host/select-game', async (data, thunkApi) => {
  try {
    const res = await selectGameService(data)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const deselectGame = createAsyncThunk('host/deselect-game', async (data, thunkApi) => {
  try {
    const res = await deselectGameService(data)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error[0].description)
  }
})

export const getStreamByUsername = createAsyncThunk('host/stream-by-username', async (username, thunkApi) => {
  try {
    const res = await getStreamByUsernameService(username)
    return res
  } catch (error) {
    return thunkApi.rejectWithValue(error?.[0]?.description || error?.message)
  }
})

export const getStreamStateByMeetingId = createAsyncThunk(
  'host/stream-state-by-meeting-id',
  async (meetingId, thunkApi) => {
    try {
      const res = await getStreamStateByMeetingIdService(meetingId)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error?.[0]?.description || error?.message)
    }
  }
)
