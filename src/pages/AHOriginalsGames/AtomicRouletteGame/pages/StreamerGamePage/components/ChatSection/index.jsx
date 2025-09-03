import React from 'react'
import useChatHooks from '../../../../game-helper/useChatHooks'

export const LongTextFormatter = ({ text }) => {
  const charactersPerLine = 30
  const lines = []

  // Loop through the text and extract substrings of 10 characters
  for (let i = 0; i < text.length; i += charactersPerLine) {
    lines.push(text.substring(i, i + charactersPerLine))
  }

  return (
    <div>
      {lines.map((line, index) => (
        <p key={index} style={{ marginBottom: '0.1em', fontFamily: 'Montserrat' }}>
          {line}
        </p>
      ))}
    </div>
  )
}

const ChatSection = ({ timeLeft }) => {
  const {
    allChats,
    handleSendMessage,
    setMessage,
    message
  } = useChatHooks()

  const currentChats = allChats
  const handleMessageChange = (e) => {
    setMessage(e.target.value)
  }
  return (
    <div className='chat-section'>
      <div className='chat-container'>
        {currentChats?.map((chat, index) => (
          <div
            className='d-flex flex-column mb-1' style={{
              flexGrow: '1',
              flexBasis: '0'
            }} key={index}
          >
            <small>
              {chat.user.userName}:
            </small>
            <label className='chat-label'>
              <LongTextFormatter text={chat.message} />
            </label>
          </div>
        ))}
      </div>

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
              handleSendMessage(e)
            }
          }}
        />
        <button
          className='send-btn'
          onClick={handleSendMessage}
        >
          SEND
        </button>
      </div>
    </div>
  )
}

export default ChatSection
