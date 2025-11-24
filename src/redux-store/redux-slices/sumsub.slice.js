import { createSlice } from '@reduxjs/toolkit'
import { getSumsubToken } from '../redux/thunk/sumsub.thunk'
import { KYC_LEVELS } from '../../utils/constants'

const initialState = {
  sumsubTokens: null,
  kycLevelName: KYC_LEVELS.BASIC,
  openHostKycPopup: false
}

const {
  actions: { setSumsubToken, setSumsubKycLevelName, setHostKycPopup },
  reducer
} = createSlice({
  name: 'sumsub',
  initialState,
  reducers: {
    setSumsubToken: (state, action) => ({
      ...state,
      sumsubTokens: action.payload
    }),
    setSumsubKycLevelName: (state, action) => ({
      ...state,
      kycLevelName: action.payload
    }),
    setHostKycPopup: (state, action) => ({
      ...state,
      openHostKycPopup: action.payload
    })
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSumsubToken.fulfilled, (state, action) => {
        return {
          ...state,
          sumsubTokens: action?.payload
        }
      })
  }
})

export { setSumsubToken, setSumsubKycLevelName, setHostKycPopup }
export default reducer
