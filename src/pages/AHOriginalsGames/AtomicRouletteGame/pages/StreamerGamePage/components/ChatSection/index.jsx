import React, { useRef, useState, useEffect } from 'react'
import useChatHooks from '../../../../game-helper/useChatHooks'
import { LongTextFormatter } from '../../../../utils/common-functions'

const ChatSection = ({ timeLeft }) => {
  const {
    allChats,
    handleSendMessage,
    setMessage,
    message
  } = useChatHooks()

  const messagesEndRef = useRef(null)
  const scrollContainerRef = useRef(null)

  const [isUserAtBottom, setIsUserAtBottom] = useState(true)

  const currentChats = allChats
  const handleMessageChange = (e) => {
    setMessage(e.target.value)
  }

  // detect scroll position
  const handleScroll = () => {
    const container = scrollContainerRef.current
    const atBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 1
    setIsUserAtBottom(atBottom)
  }
  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current
      container.scrollTop = container.scrollHeight
    }
  }

  // keep scroll inside the chat box
  useEffect(() => {
    if (isUserAtBottom && scrollContainerRef.current) {
      const container = scrollContainerRef.current
      container.scrollTop = container.scrollHeight
    }
  }, [currentChats, isUserAtBottom])

  return (
    <div className='chat-section'>
      <div
        className='chat-container'
        ref={scrollContainerRef}
        onScroll={handleScroll}
      >
        {currentChats?.map((chat, index) => (
          <div
            className='d-flex flex-column mb-1' style={{
              flexGrow: '1',
              flexBasis: '0'
            }} key={index}
          >
            <label className='chat-label'>
              <span className='chat-user'>{chat.user.userName}</span>{` : ${LongTextFormatter(chat.message, 30)}`}
            </label>
          </div>
        ))}
      </div>
      {/* This div is to push the chat to bottom when new message comes */}
      <div ref={messagesEndRef} />

      <div className='chat-input'>
        <input
          type='text'
          style={{
            flexShrink: '0'
          }}
          value={message}
          placeholder='Say something'
          onChange={handleMessageChange}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' || e.key === 'Delete') return
            if (message.length >= 60) {
              e.preventDefault()
            }
            if (e.key === 'Enter') {
              e.preventDefault()
              scrollToBottom()
              handleSendMessage(e)
            }
          }}
        />
        <button
          className='send-btn'
          onClick={(e) => {
            scrollToBottom()
            handleSendMessage(e)
          }}
        >
          SEND
        </button>
      </div>
    </div>
  )
}

export default ChatSection
