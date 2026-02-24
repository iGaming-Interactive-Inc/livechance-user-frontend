import { useEffect } from 'react'
import { Manager } from 'socket.io-client'
import { LIVE_CHAT } from '../../../../socket-resources/namespaces'
import { SEND_LIVE_CHAT, VIEW_LIVE_CHATS } from './event-constants/common-events'

let liveChatSocketInstance

const useLiveChatSocketNameSpace = ({ meetingId }) => {
  useEffect(() => {
    liveChatSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`,
      {
        reconnectionDelayMax: 10000,
        query: {
          meetingId: meetingId
        }
      }).socket(`${LIVE_CHAT}`)
  }, [meetingId])

  const listenChatsUpdateEvent = (cb) => {
    if (cb) {
      liveChatSocketInstance?.on(VIEW_LIVE_CHATS, cb)
      return () => {
        liveChatSocketInstance.off(VIEW_LIVE_CHATS, cb)
      }
    }
  }

  const sendChatMessage = (messageData) => {
    liveChatSocketInstance?.emit(SEND_LIVE_CHAT, messageData)
  }

  return {
    listenChatsUpdateEvent,
    sendChatMessage
  }
}

export default useLiveChatSocketNameSpace
