import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { sendChat, getAllChats } from '../../../../../../redux-store/redux/thunk/chat.thunk'
import { setAllChatsData } from '../../../../../../redux-store/redux-slices/chat.slice'
import useLiveChatSocketNameSpace from '../../../../../../socket-resources/hooks/useLiveChatSocketNameSpace'
import { getHostId, getLiveStreamingId } from '../../../../../../utils/common-functions'

import { MAX_MESSAGE_CHARACTERS_LIMIT } from '../constants'

const useChatHooks = () => {
  const hostId = getHostId()
  const liveStreamId = getLiveStreamingId()

  const isLoggedIn = getAuthToken()

  const dispatch = useDispatch()
  const { allChats } = useSelector((state) => state.chat)

  const [message, setMessage] = useState('')
  const [isNewMessage, setIsNewMessage] = useState(false)

  const { listenChatsUpdateEvent } = useLiveChatSocketNameSpace({ hostId: hostId })

  const handleLiveChatsData = (e) => {
    setIsNewMessage(false)
    dispatch(setAllChatsData(e?.data))
    setIsNewMessage(true)
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (MAX_MESSAGE_CHARACTERS_LIMIT >= message?.trim().length && message?.trim().length > 0) {
      dispatch(
        sendChat({
          message: message,
          hostId: hostId,
          liveStreamId: liveStreamId
        })
      )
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
      dispatch(
        getAllChats({
          liveStreamId: liveStreamId
        })
      )
      const cleanUpListener = listenChatsUpdateEvent(handleLiveChatsData)
      return () => {
        cleanUpListener()
      }
    }
  }, [isLoggedIn])

  return {
    allChats,
    handleSendMessage,
    setMessage,
    message,
    handleLiveChatsData
  }
}

export default useChatHooks
