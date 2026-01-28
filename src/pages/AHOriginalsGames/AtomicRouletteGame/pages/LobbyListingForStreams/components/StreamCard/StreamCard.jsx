import React from 'react'
import { isMobile } from 'react-device-detect'

import './StreamCard.scss'
import useStreamPreview from '../../../../../../../Hooks/useStreamPreview'

const fallbackImg = '/assets/images/glow-roulette.svg'
const likeIcon = '/assets/images/lobby-list-like.svg'

const formatAbbrev = (num) => {
  const n = Number(num || 0)
  if (n >= 1e9) return `${(n / 1e9).toFixed(n % 1e9 === 0 ? 0 : 1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(n % 1e3 === 0 ? 0 : 1)}k`
  return `${n}`
}

const StreamCard = ({ item = {}, onClick = () => {}, className = '' }) => {
  const {
    image,
    streamImageUrl,
    name,
    user: hostUser,
    likeCount,
    rating,
    description,
    costToEnter,
    meetingId
  } = item || {}

  const {
    isHovered,
    videoRef,
    cardRef,
    handleMouseEnter,
    handleMouseLeave
  } = useStreamPreview(meetingId)

  const poster = streamImageUrl || image || fallbackImg
  const userName = hostUser?.userName || '—'
  const ratingText = rating?.ratings || 'NR'
  const viewersPlaceholder = 23

  const handleImgError = (e) => {
    if (e?.target?.src !== window.location.origin + fallbackImg) {
      e.target.src = fallbackImg
      e.target.classList.add('is-fallback')
    }
  }

  const handleClick = (e) => {
    if (isMobile) {
      if (!isHovered) {
        handleMouseEnter()
      } else {
        onClick(e)
      }
    } else {
      onClick(e)
    }
  }

  return (
    <div
      ref={cardRef}
      className={`stream-card card-section ${className}`}
      onClick={handleClick}
      onMouseEnter={!isMobile ? handleMouseEnter : undefined}
      onMouseLeave={!isMobile ? handleMouseLeave : undefined}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleClick(e) }}
      aria-label={`${name || 'Stream'} by ${userName}`}
    >
      <div className='stream-card__media'>
        <img src={poster} alt={userName} onError={handleImgError} className='stream-card__img' />

        {isHovered && (
          <div ref={videoRef} className='stream-card__video-container' />
        )}

        {/* Top overlay: LIVE left, Rating right */}
        <div className='stream-card__overlay stream-card__overlay--top'>
          <div className='stream-card__left-badges'>
            <span className='stream-card__badge stream-card__badge--live'>
              LIVE
            </span>
            {/* {isPrivate && ( */}
            {/*  <span className='stream-card__badge stream-card__badge--private' aria-label='Private lobby'> */}
            {/*    Private */}
            {/*  </span> */}
            {/* )} */}
          </div>
          <div className='stream-card__right-badges'>
            <span className='stream-card__rating-label'>Rating:</span>
            <span className='stream-card__badge stream-card__badge--rating' aria-label={`Rating ${ratingText}`}>
              {ratingText}
            </span>
          </div>
        </div>

        {/* Bottom gradient and chips */}
        <div className='stream-card__gradient' />
        <div className='stream-card__overlay stream-card__overlay--bottom'>
          <span className='stream-card__badge stream-card__badge--cost' aria-label='Entry cost'>
            {/* icon optional; use emoji fallback if asset missing */}
            <img src='/assets/images/coin-1.svg' alt='' />
            {formatAbbrev(costToEnter)}
          </span>
          <span className='stream-card__badge stream-card__badge--viewers' aria-label='Viewers'>
            <img src='/assets/images/user-icon.svg' alt='' />
            {viewersPlaceholder}
          </span>
        </div>
      </div>

      <div className='stream-card__body'>
        <div className='stream-card__header'>
          <span className='stream-card__host-text' title={userName}>{userName}</span>
          <span className='stream-card__likes' aria-label={`${likeCount || 0} likes`}>
            <img src={likeIcon} alt='' />
            {likeCount || 0}
          </span>
        </div>
        <h5 className='stream-card__title' title={name}>{name}</h5>
        {description && <p className='stream-card__desc'>{description}</p>}
      </div>
    </div>
  )
}

export default StreamCard
