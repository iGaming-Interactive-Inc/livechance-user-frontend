import {
  configureStore
} from '@reduxjs/toolkit'

import reducer from './redux'

const store = configureStore({
  reducer
})

// Persist only Atomic Roulette creatorModeState to localStorage
const CREATOR_MODE_STORAGE_KEY = 'atomicRouletteCreatorModeState'
const saveCreatorModeState = (creatorModeState) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CREATOR_MODE_STORAGE_KEY, JSON.stringify(creatorModeState || {}))
    }
  } catch (e) {
    // ignore storage errors
  }
}

// Save initial value (after hydration) and keep it updated
try {
  const state = store.getState()
  saveCreatorModeState(state?.atomicRouletteGame?.creatorModeState)
  store.subscribe(() => {
    const s = store.getState()
    saveCreatorModeState(s?.atomicRouletteGame?.creatorModeState)
  })
} catch (e) {
  // ignore subscription errors
}

export default store
