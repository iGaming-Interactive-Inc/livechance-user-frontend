import { useEffect } from 'react'
import { Manager } from 'socket.io-client'
import { ATOMIC_ROULETTE } from '../../../../socket-resources/namespaces/index'
import { AR_CURRENT_HOST_PLACED_BETS, AR_CURRENT_HOST_STREAM_ENDED, AR_GAME_DESELECTED, AR_GAME_SELECTED, AR_HOST_CURRENT_PLACED_BETS, AR_ROUND_HOST_PLACED_BETS, AR_ROUND_PLACED_BETS, AR_ROUND_RESULT, AR_ROUND_STARTED, AR_ROUND_STOPPED, AR_WAITING_TIMER } from './event-constants/common-events'

let atomicRouletteSocketInstance

const atomicRouletteSocketNameSpace = ({ meetingId }) => {
  useEffect(() => {
    atomicRouletteSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`,
      {
        reconnectionDelayMax: 10000,
        query: {
          meetingId: meetingId
        }
      }).socket(`${ATOMIC_ROULETTE}`)
  }, [meetingId])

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
      atomicRouletteSocketInstance?.on(AR_HOST_CURRENT_PLACED_BETS, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_HOST_CURRENT_PLACED_BETS, cb)
    }
  }

  const atomicRouletteHostCurrentPlacedBets = (data) => {
    atomicRouletteSocketInstance?.emit(AR_CURRENT_HOST_PLACED_BETS, {
      meetingId: meetingId,
      data: data
    })
  }

  // This socket is used when the host stream is ended automatically
  const atomicRouletteHostEndedStream = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
  }

  const atomicRouletteHostStreamEnded = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_CURRENT_HOST_STREAM_ENDED, cb)
    }
  }

  const atomicRouletteGameSelected = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_GAME_SELECTED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_GAME_SELECTED, cb)
    }
  }

  const atomicRouletteGameDeselected = (cb) => {
    if (cb) {
      atomicRouletteSocketInstance?.on(AR_GAME_DESELECTED, cb)
    }
    return () => {
      atomicRouletteSocketInstance.off(AR_GAME_DESELECTED, cb)
    }
  }

  return {
    atomicRouletteRoundStarted,
    atomicRouletteWaitingTimer,
    atomicRouletteRoundResult,
    atomicRouletteRoundStopped,
    atomicRoulettePlacedBets,
    atomicRouletteHostPlacedBets,
    atomicRouletteCurrentHostPlacedBets, // This is for player to know the current placed bets
    atomicRouletteHostStreamEnded,
    atomicRouletteHostCurrentPlacedBets, // This is for host to know the current host placing bets
    atomicRouletteHostEndedStream,
    atomicRouletteGameSelected,
    atomicRouletteGameDeselected
  }
}

export default atomicRouletteSocketNameSpace
