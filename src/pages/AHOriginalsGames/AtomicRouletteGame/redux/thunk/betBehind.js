import { createAsyncThunk } from '@reduxjs/toolkit'
import {
  betBehindOptInService,
  betBehindOptOutService,
  betBehindUpdateBetAmountService,
  betBehindSelectGameService,
  betBehindDeselectGameService,
  betBehindGetSessionService
} from '../../../../../network/services/betBehind.service'

export const betBehindOptIn = createAsyncThunk('bet-behind/opt-in',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await betBehindOptInService(payload)
      return res
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)

export const betBehindOptOut = createAsyncThunk('bet-behind/opt-out',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await betBehindOptOutService(payload)
      return res
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)

export const betBehindUpdateBetAmount = createAsyncThunk('bet-behind/update-bet',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await betBehindUpdateBetAmountService(payload)
      return res
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)

export const betBehindSelectGame = createAsyncThunk('bet-behind/select-game',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await betBehindSelectGameService(payload)
      return { ...res, provider: payload.provider }
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)

export const betBehindDeselectGame = createAsyncThunk('bet-behind/deselect-game',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await betBehindDeselectGameService(payload)
      return res
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)

export const betBehindGetSession = createAsyncThunk('bet-behind/get-session',
  async (meetingId, { rejectWithValue }) => {
    try {
      const res = await betBehindGetSessionService(meetingId)
      return res
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message)
    }
  }
)
