import { createAsyncThunk } from '@reduxjs/toolkit'
import {
  breezeCashDepositCallBackService,
  createBreezeCashService,
  createBreezeCashPayoutService,
  cancelBreezeCashPayoutService,
  getBreezeCashPayoutPageService
} from '../../../../network/services/breezeCash.service'

export const loadBreezeCashPurchasePage = createAsyncThunk(
  'breeze/purchase-page',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await createBreezeCashService(payload)
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const loadBreezeCashPayoutPage = createAsyncThunk(
  'breeze/payout-page',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await createBreezeCashPayoutService(payload)
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const cancelBreezeCashPayout = createAsyncThunk(
  'breeze/cancel-payout',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await cancelBreezeCashPayoutService(payload)
      addToast && addToast({ message: 'Withdrawal cancelled. Balance restored.', appearance: 'success' })
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getBreezeCashPayoutPage = createAsyncThunk(
  'breeze/get-payout-page',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await getBreezeCashPayoutPageService(payload)
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const breezeCashDepositCallBack = createAsyncThunk(
  'breeze/deposit-callback',
  async ({ payload, addToast }, thunkApi) => {
    try {
      const res = await breezeCashDepositCallBackService(payload)
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)
