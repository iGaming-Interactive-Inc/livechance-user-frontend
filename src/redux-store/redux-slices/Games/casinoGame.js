import { createSlice } from '@reduxjs/toolkit'
import { getAllCasinoGameFromProvider, getAllCasinoCategory, getAllCasinoPageGames } from '../../redux/thunk/Games/casinoGame'
import { getCasinoProvidersList } from '../../redux/thunk/game'

const initialState = {
  casinoGameList: [],
  casinoCategories: [],
  casinoListLoading: false,
  selectedCasinoGame: null,
  casinoPageGamesList: { rows: [], count: 0 },
  casinoGamePageLoading: false,
  selectedCasinoGameType: 'All',
  subCasinoGamePages: false,
  providers: null
}

const {
  actions: {
    setSelectedCasinoGame,
    setSelectedCasinoGameType
  },
  reducer
} = createSlice({
  name: 'casinoGame',
  initialState,
  reducers: {
    setSelectedCasinoGame: (state, action) => ({
      ...state,
      selectedCasinoGame: action.payload
    }),
    setSelectedCasinoGameType: (state, action) => ({
      ...state,
      selectedCasinoGameType: action.payload
    })
  },
  extraReducers: builder => {
    builder
      .addCase(getAllCasinoGameFromProvider.pending, (state) => ({
        ...state,
        casinoListLoading: true
      }))
      .addCase(getAllCasinoGameFromProvider.fulfilled, (state, { payload }) => {
        const { data: params, res } = payload || {}

        // Safety check: ensure params and res exist
        if (!params || !res) {
          return {
            ...state,
            casinoListLoading: false
          }
        }

        let updatedCasinoGameList = { ...state.casinoGameList }
        if (params.offset === 0) {
          updatedCasinoGameList = res
          return ({
            ...state,
            casinoGameList: updatedCasinoGameList,
            casinoListLoading: false
          })
        } else {
          updatedCasinoGameList = { count: res.count, rows: [...updatedCasinoGameList?.rows, ...res?.rows] }
          return ({
            ...state,
            casinoGameList: updatedCasinoGameList,
            casinoListLoading: false
          })
        }
      })
      .addCase(getAllCasinoGameFromProvider.rejected, (state, { payload }) => {
        return ({
          ...state,
          casinoListLoading: false
        })
      })
      .addCase(getAllCasinoPageGames.pending, (state) => ({
        ...state,
        casinoGamePageLoading: true
      }))
      .addCase(getAllCasinoPageGames.fulfilled, (state, { payload }) => {
        const { data: params, res } = payload || {}

        // Safety check: ensure params and res exist
        if (!params || !res) {
          return {
            ...state,
            casinoGamePageLoading: false
          }
        }

        let updatedCasinoGamePageList = { ...state.casinoPageGamesList }
        if (params.offset === 0) {
          updatedCasinoGamePageList = res
          return ({
            ...state,
            casinoPageGamesList: updatedCasinoGamePageList,
            casinoGamePageLoading: false
          })
        } else {
          updatedCasinoGamePageList = { count: res.count, rows: [...updatedCasinoGamePageList?.rows, ...res?.rows] }
          return ({
            ...state,
            casinoPageGamesList: updatedCasinoGamePageList,
            casinoGamePageLoading: false
          })
        }
      })
      .addCase(getAllCasinoPageGames.rejected, (state, { payload }) => {
        return ({
          ...state,
          casinoGamePageLoading: false
        })
      })
      .addCase(getAllCasinoCategory.fulfilled, (state, { payload }) => {
        return ({
          ...state,
          casinoCategories: payload?.rows?.sort((a, b) => a.id - b.id)
        })
      })
      .addCase(getCasinoProvidersList.fulfilled, (state, action) => {
        return {
          ...state,
          providers: action?.payload
        }
      })
  }
})

export {
  setSelectedCasinoGame,
  setSelectedCasinoGameType
}

export default reducer
