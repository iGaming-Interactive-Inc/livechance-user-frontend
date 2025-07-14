import { useEffect } from 'react'
import { Manager } from 'socket.io-client'
import { LIVE_CHAT } from '../namespaces'
import { VIEW_LIVE_CHATS } from '../event-constants/common-events'

let liveChatSocketInstance

const useLiveChatSocketNameSpace = ({ hostId }) => {
  useEffect(() => {
    liveChatSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`,
      {
        reconnectionDelayMax: 10000,
        query: {
          hostId: hostId
        }
      }).socket(`${LIVE_CHAT}`)
  }, [])

  const listenChatsUpdateEvent = (cb) => {
    if (cb) {
      liveChatSocketInstance?.on(VIEW_LIVE_CHATS, cb)
      return () => {
        liveChatSocketInstance.off(VIEW_LIVE_CHATS, cb)
      }
    }
  }

  return {
    listenChatsUpdateEvent
  }
}

export default useLiveChatSocketNameSpace
