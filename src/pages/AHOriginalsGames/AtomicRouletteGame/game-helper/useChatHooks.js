import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { getAuthToken } from '../../../../utils/common-services/cookie.services'

import { setAllChatsData } from '../redux/slices/chat.slice'
import { getAllChats } from '../redux/thunk/chat.thunk'
import useLiveChatSocketNameSpace from '../socket-resources/useLiveChatSocketNameSpace'
import { getLiveStreamingId } from '../utils/common-functions'
import { MAX_MESSAGE_CHARACTERS_LIMIT } from '../utils/constants'

const useChatHooks = ({ isDelay, propMeetingId } = {}) => {
  const liveStreamId = getLiveStreamingId(propMeetingId)

  const isLoggedIn = getAuthToken()

  const dispatch = useDispatch()
  const { allChats: chatsByMeetingId } = useSelector((state) => state.chat)
  const allChats = chatsByMeetingId[liveStreamId] || []

  const [message, setMessage] = useState('')
  const [isNewMessage, setIsNewMessage] = useState(false)

  const { listenChatsUpdateEvent, sendChatMessage } = useLiveChatSocketNameSpace({ meetingId: liveStreamId })

  const { user } = useSelector(state => state?.user)

  const handleLiveChatsData = (e) => {
    setIsNewMessage(false)
    dispatch(setAllChatsData({ meetingId: liveStreamId, data: e?.data }))
    setIsNewMessage(true)
  }

  const handleSendMessage = (e) => {
    if (MAX_MESSAGE_CHARACTERS_LIMIT >= message?.trim().length && message?.trim().length > 0) {
      sendChatMessage({
        userId: user?.id, // passing userId so that we can directly know who sent the message from socket response
        message: message,
        meetingId: liveStreamId
      })

      // Previosly we r calling api after every send message which is making transaction slow
      // Now we are using sockets to send message in real time
      // So commenting below dispatch

      // dispatch(
      //   sendChat({
      //     message: message,
      //     meetingId: liveStreamId
      //   })
      // )

      setMessage('')
    }
  }

  useEffect(() => {
    if (isNewMessage) {
      const timeoutId = setTimeout(() => {
        setIsNewMessage(false)
      }, 10000)

      // Cleanup function to clear the timeout if the component unmounts
      return () => clearTimeout(timeoutId)
    }
  }, [isNewMessage])

  useEffect(() => {
    if (isLoggedIn) {
      if (isDelay) {
        setTimeout(() => {
          dispatch(
            getAllChats({
              meetingId: liveStreamId
            })
          )
        }, 2000)
      } else {
        dispatch(
          getAllChats({
            meetingId: liveStreamId
          })
        )
      }
      const cleanUpListener = listenChatsUpdateEvent(handleLiveChatsData)
      return () => {
        cleanUpListener()
      }
    }
  }, [liveStreamId, isDelay])

  return {
    allChats,
    handleSendMessage,
    setMessage,
    message,
    handleLiveChatsData
  }
}

export default useChatHooks
