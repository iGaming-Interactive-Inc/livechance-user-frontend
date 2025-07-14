import {
  CRASH_GAME_PLACED_BETS, CRASH_GAME_ROUND_BETTING_HOLD, CRASH_GAME_ROUND_STARTED, CRASH_GAME_ROUND_STOPPED,
  GRAPH_TIMER, WAITING_TIMER
} from './event-constants/index'
import io from 'socket.io-client'
// import { CRASH_GAME } from 'socket-resources/namespaces/index'
// import customParser from 'socket.io-msgpack-parser'

const crashGameSocketInstance = io(`${process.env.REACT_APP_BACKEND_URL_WS}/crash-game`,
  {
    // parser: customParser,
    transports: ['websocket'],
    reconnectionAttempts: 2
  })
const useCrashGameSocketNameSpace = () => {
  const listenRoundStart = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(CRASH_GAME_ROUND_STARTED, cb)
    }
    return () => {
      crashGameSocketInstance.off(CRASH_GAME_ROUND_STARTED, cb)
    }
  }

  const listenRoundStop = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(CRASH_GAME_ROUND_STOPPED, cb)
    }
    return () => {
      crashGameSocketInstance.off(CRASH_GAME_ROUND_STOPPED, cb)
    }
  }

  const listenRoundBettingOnHold = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(CRASH_GAME_ROUND_BETTING_HOLD, cb)
    }
    return () => {
      crashGameSocketInstance.off(CRASH_GAME_ROUND_BETTING_HOLD, cb)
    }
  }

  const listenWaitingTimer = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(WAITING_TIMER, cb)
    }
    return () => {
      crashGameSocketInstance.off(WAITING_TIMER, cb)
    }
  }

  const listenGraphTimer = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(GRAPH_TIMER, cb)
    }
    return () => {
      crashGameSocketInstance.off(GRAPH_TIMER, cb)
    }
  }

  const listenPlacedBets = (cb) => {
    if (cb) {
      crashGameSocketInstance?.on(CRASH_GAME_PLACED_BETS, cb)
    }
    return () => {
      crashGameSocketInstance.off(CRASH_GAME_PLACED_BETS, cb)
    }
  }

  return {
    listenRoundStart,
    listenRoundStop,
    listenRoundBettingOnHold,
    listenWaitingTimer,
    listenGraphTimer,
    listenPlacedBets
  }
}

export default useCrashGameSocketNameSpace
