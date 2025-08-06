
import useChatHooks from '../../../../game-helper/useChatHooks'
import { useUtcTime } from '../../../../game-helper/useUtcTime'
import { LongTextFormatter } from '../../../StreamerGamePage/components/ChatSection'

const ChatArea = () => {
  const {
    allChats,
    handleSendMessage,
    setMessage,
    message
  } = useChatHooks()

  const currentChats = allChats?.slice(-2)
  const handleMessageChange = (e) => {
    setMessage(e.target.value)
  }

  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  return (
    // <div className='chat-section'>
    //   <ul>
    //     {
    //       currentChats && currentChats?.reverse()?.map((chat) => {
    //         return (
    //           <li key={chat.id}>
    //             <p>
    //               {chat.user.userName}
    //             </p>
    //             <span className={chat.message === 'Sent a tip!' ? 'fst-italic' : ''}>
    //               {chat.message}
    //             </span>
    //           </li>
    //         )
    //       })
    //     }
    //   </ul>
    //   <div className='message-input position-relative'>
    //     <input
    //       type='text'
    //       placeholder='Say Something...'
    //       value={message}
    //       onChange={handleMessageChange}
    //       onKeyDown={(e) => {
    //         if (e.key === 'Enter') {
    //           e.preventDefault()
    //           handleSendMessage(e)
    //         }
    //       }}
    //     />
    //     <button className='send-btn position-absolute' onClick={handleSendMessage}>
    //       Send
    //     </button>
    //   </div>
    // </div>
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

      <div className='d-flex align-items-end w-100 justify-content-end'>
        <p className='next-spin-text m-0'>
          Next<br />
          Spin
        </p>
        <label className='time' style={{ color: timeLeft <= 5 ? '#E14664' : '' }}>
          <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
          {`: ${timeLeft < 10 ? '0' + timeLeft : timeLeft} sec`}
        </label>
      </div>
    </div>
  )
}

export default ChatArea
