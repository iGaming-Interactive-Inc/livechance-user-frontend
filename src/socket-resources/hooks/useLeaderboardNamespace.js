import { useEffect } from 'react'
import { Manager } from 'socket.io-client'
import { SYSTEM } from '../namespaces/index'
import { LEADERBOARD_VIEW } from '../event-constants/common-events'

let leaderboardSocketInstance

/**
 * Hook to subscribe to leaderboard updates for a specific game
 * @param {number} gameId
 */
const useLeaderboardSocketNameSpace = ({ gameId }) => {
  useEffect(() => {
    leaderboardSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`, {
      reconnectionDelayMax: 10000
    }).socket(`${SYSTEM}`)

    return () => {
      leaderboardSocketInstance?.disconnect()
      leaderboardSocketInstance = null
    }
  }, [])

  const listenLeaderboardUpdate = (cb) => {
    if (!cb) return

    const handler = (payload) => {
      if (payload?.data?.gameId === gameId) {
        cb(payload.data.leaderboard)
      }
    }

    leaderboardSocketInstance?.on(LEADERBOARD_VIEW, handler)

    return () => {
      leaderboardSocketInstance?.off(LEADERBOARD_VIEW, handler)
    }
  }

  return {
    listenLeaderboardUpdate
  }
}

export default useLeaderboardSocketNameSpace
