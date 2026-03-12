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
  const { isGuestMode, guestId } = useSelector(state => state?.embed)
  const canView = isLoggedIn || isGuestMode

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
        userId: user?.id || guestId,
        message: message,
        meetingId: liveStreamId
      })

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
    if (canView) {
      // Only fetch chat history if logged in (requires auth)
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
      }
      // Subscribe to live chat updates for both logged-in and guest users
      const cleanUpListener = listenChatsUpdateEvent(handleLiveChatsData)
      return () => {
        cleanUpListener()
      }
    }
  }, [liveStreamId, isDelay, canView])

  return {
    allChats,
    handleSendMessage,
    setMessage,
    message,
    handleLiveChatsData
  }
}

export default useChatHooks
