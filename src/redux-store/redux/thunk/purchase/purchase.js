import { createAsyncThunk } from '@reduxjs/toolkit'
import { getSweepPackagesService } from '../../../../network/services/purchase.service'

export const loadSweepPackages = createAsyncThunk(
  'purchase/load-sweep-packages',
  async (params = {}, thunkApi) => {
    try {
      const res = await getSweepPackagesService(params)
      return res
    } catch (error) {
      // return first error message if present
      const message = Array.isArray(error) && error[0]?.description ? error[0].description : 'Failed to load sweep packages'
      return thunkApi.rejectWithValue(message)
    }
  }
)
