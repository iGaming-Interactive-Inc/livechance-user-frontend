import { useEffect } from 'react'
import { ATOMIC_ROULETTE } from '../namespaces/index'
import { Manager } from 'socket.io-client'
// import customParser from 'socket.io-msgpack-parser'
import {
  AR_CURRENT_HOST_STREAM_ENDED,
  AR_CURRENT_HOST_PLACED_BETS,
  AR_ROUND_HOST_PLACED_BETS,
  AR_ROUND_PLACED_BETS,
  AR_ROUND_RESULT, AR_ROUND_STARTED,
  AR_ROUND_STOPPED, AR_WAITING_TIMER
} from '../event-constants/common-events'

let atomicRouletteSocketInstance

const atomicRouletteSocketNameSpace = ({ hostId }) => {
  useEffect(() => {
    atomicRouletteSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`,
      {
        reconnectionDelayMax: 10000,
        query: {
          hostId: hostId
        }
      }).socket(`${ATOMIC_ROULETTE}`)
  }, [hostId])

  const atomicRouletteRoundStarted = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_ROUND_STARTED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_ROUND_STARTED, cb)
    }
  }

  const atomicRouletteWaitingTimer = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_WAITING_TIMER, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_WAITING_TIMER, cb)
    }
  }

  const atomicRouletteRoundResult = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_ROUND_RESULT, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_ROUND_RESULT, cb)
    }
  }

  const atomicRouletteRoundStopped = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_ROUND_STOPPED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_ROUND_STOPPED, cb)
    }
  }

  const atomicRoulettePlacedBets = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_ROUND_PLACED_BETS, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_ROUND_PLACED_BETS, cb)
    }
  }

  const atomicRouletteHostPlacedBets = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_ROUND_HOST_PLACED_BETS, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_ROUND_HOST_PLACED_BETS, cb)
    }
  }
  const atomicRouletteCurrentHostPlacedBets = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_CURRENT_HOST_PLACED_BETS, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_CURRENT_HOST_PLACED_BETS, cb)
    }
  }
  const atomicRouletteHostEndedStream = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
  }

  return {
    atomicRouletteRoundStarted,
    atomicRouletteWaitingTimer,
    atomicRouletteRoundResult,
    atomicRouletteRoundStopped,
    atomicRoulettePlacedBets,
    atomicRouletteHostPlacedBets,
    atomicRouletteCurrentHostPlacedBets,
    atomicRouletteHostEndedStream
  }
}

export default atomicRouletteSocketNameSpace
