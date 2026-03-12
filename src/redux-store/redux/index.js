import { combineReducers } from '@reduxjs/toolkit'
import authSlice from '../redux-slices/Auth/authSlice'
// import userSlice from '../redux-slices/Auth/userSlice'
import user from '../redux-slices/Users/user'
import gameSetting from '../redux-slices/gameSetting'
import crashGame from '../redux-slices/Games/crashGame'
import diceGame from '../redux-slices/Games/diceGame'
import blackjackGame from '../redux-slices/Games/blackjack'
import rouletteGame from '../redux-slices/Games/rouletteGame'
import casinoGame from '../redux-slices/Games/casinoGame'
import games from '../redux-slices/games'
import settings from '../redux-slices/settings'
import wallet from '../redux-slices/walletSlice'
import strategy from '../redux-slices/strategy'
import sumsub from '../redux-slices/sumsub.slice'
import bonus from '../redux-slices/bonus.slice'
import announcement from '../redux-slices/announcement.slice'
import chat from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/chat.slice'
import atomicRouletteGame from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/atomicRouletteGame.slice'
import betBehind from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/betBehind.slice'
import breezeCash from '../redux-slices/BreezeCash/breezeCash.slice'
import purchase from '../redux-slices/purchase.slice'
import embed from '../../embed/redux/embed.slice'

const rootReducer = combineReducers({
  authSlice,
  // userSlice,
  user,
  settings,
  gameSetting,
  crashGame,
  diceGame,
  blackjackGame,
  rouletteGame,
  casinoGame,
  games,
  wallet,
  strategy,
  sumsub,
  atomicRouletteGame,
  betBehind,
  chat,
  bonus,
  announcement,
  breezeCash,
  purchase,
  embed
})

export default rootReducer
