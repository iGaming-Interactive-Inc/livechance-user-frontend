import React from 'react'
import { useHistory } from 'react-router-dom'
import './StreamerCard.scss'

const StreamerCard = ({ data }) => {
  const history = useHistory()
  const poster = data.streamImageUrl || data.image || '/assets/images/glow-roulette.svg'
  const userName = data.user?.userName || data.name || '—'
  const streamName = data.gameName || 'Atomic Roulette'
  const viewers = 23 // Hardcoded in the current HomeBanner, keeping it for now

  const handleCardClick = () => {
    history.push(`/casino/game/atomic-roulette/join-stream/${data.userId}/${data.meetingId}`, data)
  }

  return (
    <div className='streamer-card' onClick={handleCardClick}>
      <div className='card-image-wrap'>
        <div className='poster-container'>
          <img src={poster} alt={streamName} className='streamer-poster' />
        </div>
        <div className='card-overlay-top'>
          <span className='badge-live'>LIVE</span>
          <div className='badge-viewers'>
            <img src='/assets/images/user-icon.svg' alt='viewers' />
            <span>{viewers}</span>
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
