import React from 'react'
import ChatSection from './ChatSection'

const StreamerChatSectionAndVideoControl = React.memo(({ mute, handleMute, showVideo, handleToggleVideo, propMeetingId }) => {
  return (
    <div className='d-flex flex-column stream-chat'>
      <div className='flex-basis-100 mb-3'>
        <img src='/assets/images/info-icon.svg' alt='info icon' />
      </div>
      <ChatSection isDelay propMeetingId={propMeetingId} maxChars={30} />
      <div className='mt-3 d-flex justify-content-between host-footer align-items-center'>
        <div className=''>
          <ul className='p-0 m-0 d-flex gap-4 list-unstyled'>
            <li>
              {mute
                ? <img src='/assets/images/mic.svg' alt='mic' onClick={() => { handleMute() }} />
                : <img src='/assets/images/unmute.svg' alt='mic' onClick={() => { handleMute() }} />}
            </li>
            <li>
              {showVideo
                ? <img
                    src='/assets/images/camera.svg' alt='camera'
                    onClick={() => { handleToggleVideo() }}
                  />
                : <img
                    src='/assets/images/no-video.svg' alt='camera'
                    onClick={() => { handleToggleVideo() }}
                  />}
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
})

export default StreamerChatSectionAndVideoControl
