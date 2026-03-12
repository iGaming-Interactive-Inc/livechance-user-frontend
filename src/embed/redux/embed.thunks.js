import { createAsyncThunk } from '@reduxjs/toolkit'
import { getGuestZegoTokenService, guestPublishStreamService, guestSelectGameService, guestEndStreamService } from '../services/embedGuest.service'
import { setZegoCloudToken } from '../../utils/common-services/cookie.services'

export const fetchGuestZegoToken = createAsyncThunk('embed/fetchGuestZegoToken', async ({ guestId }, thunkApi) => {
  try {
    const res = await getGuestZegoTokenService({ guestId })
    setZegoCloudToken(res?.zegocloudToken)
    return res
  } catch (error) {
    console.error('Guest Zego token error:', error)
    return thunkApi.rejectWithValue(error)
  }
})

export const guestPublishStream = createAsyncThunk('embed/guestPublishStream', async (data, thunkApi) => {
  try {
    const res = await guestPublishStreamService(data)
    return res
  } catch (error) {
    console.error('Guest publish stream error:', error)
    return thunkApi.rejectWithValue(error)
  }
})

export const guestSelectGame = createAsyncThunk('embed/guestSelectGame', async (data, thunkApi) => {
  try {
    const res = await guestSelectGameService(data)
    return res
  } catch (error) {
    console.error('Guest select game error:', error)
    return thunkApi.rejectWithValue(error)
  }
})

export const guestEndStream = createAsyncThunk('embed/guestEndStream', async (data, thunkApi) => {
  try {
    const res = await guestEndStreamService(data)
    return res
  } catch (error) {
    console.error('Guest end stream error:', error)
    return thunkApi.rejectWithValue(error)
  }
})
