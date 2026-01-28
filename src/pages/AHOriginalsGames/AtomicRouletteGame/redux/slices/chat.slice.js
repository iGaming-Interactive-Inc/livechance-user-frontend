import { createSlice } from '@reduxjs/toolkit'
import { getAllChats } from '../thunk/chat.thunk'

const initialState = {
  allChats: {}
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
      const { meetingId, data } = action.payload
      if (state.allChats[meetingId]) {
        state.allChats[meetingId] = [...state.allChats[meetingId], data]
      } else {
        state.allChats[meetingId] = [data]
      }
    },
    removeAllChatsData: (state) => {
      state.allChats = {}
    }

  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllChats.fulfilled, (state, action) => {
        const { meetingId, rows } = action.payload || {}
        if (meetingId) {
          state.allChats[meetingId] = [...(rows || []).reverse()]
        }
      })
  }
})

export default reducer
export {
  setAllChatsData,
  removeAllChatsData
}
