import { createSlice } from '@reduxjs/toolkit'
import { loadBreezeCashPurchasePage } from '../../redux/thunk/BreezeCash/BreezeCash'

const initialState = {
  breezeCashDetails: null
}

const {
  reducer
} = createSlice({
  name: 'breezeCash',
  initialState: initialState,
  reducers: {
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBreezeCashPurchasePage.fulfilled, (state, action) => {
        return {
          ...state,
          breezeCashDetails: action?.payload
        }
      })
  }

})

export default reducer
