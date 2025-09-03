
import useChatHooks from '../../../../game-helper/useChatHooks'
import { LongTextFormatter } from '../../../StreamerGamePage/components/ChatSection'

const ChatArea = () => {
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
    <div className='chat-section d-flex justify-content-between'>
      <div className='chat-container chat-user'>
        {currentChats?.map((chat, index) => (
          <div className='d-flex flex-column mb-1' key={index}>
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
        <button className='send-btn' onClick={handleSendMessage}>
          SEND
        </button>
      </div>
    </div>
  )
}

export default ChatArea
