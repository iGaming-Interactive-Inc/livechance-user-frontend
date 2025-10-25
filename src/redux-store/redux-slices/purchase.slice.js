import { createSlice } from '@reduxjs/toolkit'
import { loadSweepPackages } from '../redux/thunk/purchase/purchase'

const initialState = {
  list: [],
  page: 1,
  limit: 10,
  totalRecords: 0,
  totalPages: 0,
  loading: false,
  error: null
}

const { reducer, actions } = createSlice({
  name: 'purchase',
  initialState,
  reducers: {
    resetPurchaseState: () => initialState
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSweepPackages.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loadSweepPackages.fulfilled, (state, action) => {
        state.loading = false
        const data = action.payload || {}
        state.page = data.page || 1
        state.limit = data.limit ? Number(data.limit) : 10
        state.totalRecords = data.totalRecords || 0
        state.totalPages = data.totalPages || 0
        state.list = Array.isArray(data.rows) ? data.rows : []
      })
      .addCase(loadSweepPackages.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to load sweep packages'
      })
  }
})

export const { resetPurchaseState } = actions
export default reducer
