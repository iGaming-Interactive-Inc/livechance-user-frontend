import { useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { Manager } from 'socket.io-client'
import { BET_BEHIND } from '../../../../socket-resources/namespaces/index'
import { getAuthToken } from '../../../../utils/common-services/cookie.services'
import {
  setRoundStarted,
  setRoundResolved,
  setRoundRefunded,
  setViewerCount,
  setCasinoGame,
  clearCasinoGame,
  setInsufficientFunds,
  setAutoOptedOut
} from '../redux/slices/betBehind.slice'
import { betBehindGetSession } from '../redux/thunk/betBehind'

/**
 * Socket hook for bet-behind events.
 * Connects to the /bet-behind namespace and dispatches Redux actions
 * when round events are received.
 *
 * @param {Object} params
 * @param {string} params.meetingId - The live stream meeting ID
 * @param {boolean} params.enabled - Whether to connect (should be true whenever on a stream page)
 */
const useBetBehindSocketNameSpace = ({ meetingId, enabled = false }) => {
  const dispatch = useDispatch()
  const socketRef = useRef(null)

  useEffect(() => {
    if (!enabled || !meetingId) {
      // Cleanup if disabled
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      return
    }

    const authToken = getAuthToken()
    const socket = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`, {
      reconnectionDelayMax: 10000,
      query: { meetingId }
    }).socket(`${BET_BEHIND}`, {
      auth: {
        authorization: `Bearer ${authToken}`
      }
    })

    socketRef.current = socket

    // Re-sync session state on (re)connect — detects auto-opt-out from disconnect handler
    socket.on('connect', () => {
      dispatch(betBehindGetSession(meetingId))
    })

    // Round events
    socket.on('/bet-behind/roundStarted', (payload) => {
      dispatch(setRoundStarted(payload?.data))
      if (payload?.data?.viewerCount !== undefined) {
        dispatch(setViewerCount(payload.data.viewerCount))
      }
    })

    socket.on('/bet-behind/roundResolved', (payload) => {
      dispatch(setRoundResolved(payload?.data))
    })

    socket.on('/bet-behind/roundRefunded', (payload) => {
      dispatch(setRoundRefunded(payload?.data))
    })

    // Viewer count events
    socket.on('/bet-behind/viewerJoined', (payload) => {
      if (payload?.data?.activeViewerCount !== undefined) {
        dispatch(setViewerCount(payload.data.activeViewerCount))
      }
    })

    socket.on('/bet-behind/viewerLeft', (payload) => {
      if (payload?.data?.activeViewerCount !== undefined) {
        dispatch(setViewerCount(payload.data.activeViewerCount))
      }
    })

    // Game lifecycle events
    socket.on('/bet-behind/gameSelected', (payload) => {
      dispatch(setCasinoGame(payload?.data))
    })

    socket.on('/bet-behind/gameDeselected', () => {
      dispatch(clearCasinoGame())
    })

    // Targeted event: insufficient funds for this viewer
    socket.on('/bet-behind/insufficientFunds', () => {
      dispatch(setInsufficientFunds())
    })

    // Targeted event: auto-opted-out due to round limit reached
    socket.on('/bet-behind/autoOptedOut', () => {
      dispatch(setAutoOptedOut())
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [meetingId, enabled, dispatch])

  return socketRef
}

export default useBetBehindSocketNameSpace
