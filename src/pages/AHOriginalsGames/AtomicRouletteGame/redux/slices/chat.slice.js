import { createSlice } from '@reduxjs/toolkit'
import { getAllChats } from '../thunk/chat.thunk'

const initialState = {
  allChats: null
}

const {
  actions: {
    setAllChatsData,
    removeAllChatsData
  },
  reducer
} = createSlice({
  name: 'chat',
  initialState,
  reducers: {

    setAllChatsData: (state, action) => {
      if (state.allChats) {
        state.allChats = [...state.allChats, action.payload]
      } else {
        state.allChats = [action.payload]
      }
      // return {
      //   ...state,
      //   allChats: {
      //     ...state.allChats,
      //     messages: [...state.allChats, action.payload]
      //   }
      // }
    },
    removeAllChatsData: (state) => {
      state.allChats = null
    }

  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllChats.fulfilled, (state, action) => ({
        ...state,
        allChats: [...action.payload?.rows?.reverse()]
      }))
  }
})

export default reducer
export {
  setAllChatsData,
  removeAllChatsData
}
