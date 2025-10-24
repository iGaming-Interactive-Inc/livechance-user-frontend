import { createAsyncThunk } from '@reduxjs/toolkit'
import { createBreezeCashService } from '../../../../network/services/breezeCash.service'

export const loadBreezeCashPurchasePage = createAsyncThunk(
  'breeze/purchase-page',
  async ({ payload, addToast, showLoginOtpHandle }, thunkApi) => {
    try {
      const res = await createBreezeCashService(payload)
      return res
    } catch (error) {
      addToast({ message: error[0].description, appearance: 'error' })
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
