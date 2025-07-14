import React from 'react'
import useChatHooks from '../../hooks/useChatHooks'

const ChatArea = () => {
  const {
    allChats,
    handleSendMessage,
    setMessage,
    message
  } = useChatHooks()

  const currentChats = allChats?.slice(-3)
  const handleMessageChange = (e) => {
    setMessage(e.target.value)
  }

  return (
    <div className='chat-section'>
      <ul>
        {
          currentChats && currentChats?.reverse()?.map((chat) => {
            return (
              <li key={chat.id}>
                <p>
                  {chat.user.userName}
                </p>
                <span className={chat.message === 'Sent a tip!' ? 'fst-italic' : ''}>
                  {chat.message}
                </span>
              </li>
            )
          })
        }
      </ul>
      <div className='message-input position-relative'>
        <input
          type='text'
          placeholder='Say Something...'
          value={message}
          onChange={handleMessageChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSendMessage(e)
            }
          }}
        />
        <button className='send-btn position-absolute' onClick={handleSendMessage}>
          Send
        </button>
      </div>
    </div>
  )
}

export default ChatArea
