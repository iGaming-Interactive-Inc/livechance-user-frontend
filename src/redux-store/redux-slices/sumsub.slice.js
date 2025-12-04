import { createSlice } from '@reduxjs/toolkit'
import { getSumsubToken } from '../redux/thunk/sumsub.thunk'
import { KYC_LEVELS } from '../../utils/constants'

const initialState = {
  sumsubToken: null,
  kycLevelName: KYC_LEVELS.ADVANCED,
  openHostKycPopup: false,
  openPendingKycPopup: false,
  openRejectedKycPopup: false,
  openApprovedKycPopup: false
}

const {
  actions: { setSumsubToken, setSumsubKycLevelName, setHostKycPopup, setPendingKycPopup, setRejectedKycPopup, setApprovedKycPopup },
  reducer
} = createSlice({
  name: 'sumsub',
  initialState,
  reducers: {
    setSumsubToken: (state, action) => ({
      ...state,
      sumsubToken: action.payload
    }),
    setSumsubKycLevelName: (state, action) => ({
      ...state,
      kycLevelName: action.payload
    }),
    setHostKycPopup: (state, action) => ({
      ...state,
      openHostKycPopup: action.payload
    }),
    setPendingKycPopup: (state, action) => ({
      ...state,
      openPendingKycPopup: action.payload
    }),
    setRejectedKycPopup: (state, action) => ({
      ...state,
      openRejectedKycPopup: action.payload
    }),
    setApprovedKycPopup: (state, action) => ({
      ...state,
      openApprovedKycPopup: action.payload
    })
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSumsubToken.fulfilled, (state, action) => {
        return {
          ...state,
          sumsubToken: action?.payload
        }
      })
  }
})

export { setSumsubToken, setSumsubKycLevelName, setHostKycPopup, setPendingKycPopup, setRejectedKycPopup, setApprovedKycPopup }
export default reducer
