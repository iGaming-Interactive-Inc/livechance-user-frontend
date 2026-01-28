import React from 'react'
import { useHistory } from 'react-router-dom'
import { isMobile } from 'react-device-detect'
import './StreamerCard.scss'
import useStreamPreview from '../../Hooks/useStreamPreview'

const StreamerCard = ({ data }) => {
  const history = useHistory()
  const { meetingId } = data || {}

  const {
    isHovered,
    videoRef,
    cardRef,
    handleMouseEnter,
    handleMouseLeave
  } = useStreamPreview(meetingId)

  const poster = data.streamImageUrl || data.image || '/assets/images/glow-roulette.svg'
  const userName = data.user?.userName || data.name || '—'
  const streamName = data.gameName || 'Atomic Roulette'
  const numberOfUsersJoined = data?.moreDetails?.numberOfUsersJoined

  const handleCardClick = (e) => {
    if (isMobile) {
      if (!isHovered) {
        handleMouseEnter()
      } else {
        history.push(`/casino/game/atomic-roulette/join-stream/${data.userId}/${data.meetingId}`, data)
      }
    } else {
      history.push(`/casino/game/atomic-roulette/join-stream/${data.userId}/${data.meetingId}`, data)
    }
  }

  return (
    <div
      ref={cardRef}
      className='streamer-card'
      onClick={handleCardClick}
      onMouseEnter={!isMobile ? handleMouseEnter : undefined}
      onMouseLeave={!isMobile ? handleMouseLeave : undefined}
    >
      <div className='card-image-wrap'>
        <div className='poster-container'>
          <img src={poster} alt={streamName} className='streamer-poster' />
        </div>
        {isHovered && (
          <div ref={videoRef} className='streamer-video-container' />
        )}
        <div className='card-overlay-top'>
          <span className='badge-live'>LIVE</span>
          <div className='badge-viewers'>
            <img src='/assets/images/user-icon.svg' alt='viewers' />
            <span>{numberOfUsersJoined}</span>
          </div>
        </div>
      </div>
      <div className='card-info'>
        <p className='host-name'>{userName}</p>
        <p className='stream-title'>{streamName}</p>
      </div>
    </div>
  )
}

export default StreamerCard
