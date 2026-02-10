import React from 'react'

const StreamerGamePageVideo = React.memo(({ isHostWin, localVideoRef, mirrorVal, hideVideo }) => {
  return (
    <div className={`leftSection-bg-streamer-side position-relative ${isHostWin ? 'border-glow' : ''}`}>
      <div
        controls
        ref={localVideoRef}
        autoPlay playsInline muted
        className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''} h-100 w-100 object-fit-cover`}
      />

      {
      !hideVideo &&
        <div
          className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'
        >
          <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '15%' }} />
        </div>
    }
    </div>
  )
})

export default StreamerGamePageVideo
