import { createAsyncThunk } from '@reduxjs/toolkit'
import { breezeCashDepositCallBackService, createBreezeCashService, createBreezeCashPayoutService } from '../../../../network/services/breezeCash.service'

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

export const breezeCashDepositCallBack = createAsyncThunk(
  'breeze/deposit-callback',
  async ({ payload, addToast }, thunkApi) => {
    console.log('✌️payload --->', payload)
    try {
      const res = await breezeCashDepositCallBackService(payload)
      return res
    } catch (error) {
      addToast && addToast({ message: error[0].description, appearance: 'error' })
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

// export const createBreezeCashCustomer = createAsyncThunk(
//   'breeze/customer-page',
//   async (_, thunkApi) => {
//     try {
//       const res = await createBreezeCustomerService()
//       return res
//     } catch (error) {
//       return thunkApi.rejectWithValue(error[0].description)
//     }
//   }
// )
