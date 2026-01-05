import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { isMobile } from 'react-device-detect'

import './StreamCard.scss'
import { getZegoCloudToken } from '../../../../../../../utils/common-services/cookie.services';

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
    isPrivate,
    description,
    costToEnter,
    meetingId
  } = item || {}

  const { user } = useSelector(state => state.user)
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  const isPlayingRef = useRef(false)
  const [isHovered, setIsHovered] = useState(false)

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

  const handleMouseEnter = async () => {
    setIsHovered(true)
    isPlayingRef.current = true
    const token = getZegoCloudToken()
    if (window.zg && token && meetingId) {
      window.zg.setLogConfig(false)
      try {
        await window.zg.loginRoom(meetingId, token, { userID: user?.id, userName: user?.userName }, { userUpdate: true })

        if (!isPlayingRef.current) {
          window.zg.logoutRoom(meetingId)
          return
        }

        const remoteStream = await window.zg.startPlayingStream(meetingId)

        if (!isPlayingRef.current) {
          window.zg.stopPlayingStream(meetingId)
          window.zg.logoutRoom(meetingId)
          return
        }

        const remoteView = window.zg.createRemoteStreamView(remoteStream)
        if (videoRef.current) {
          remoteView.play(videoRef.current, { enableAutoplayDialog: false, muted: true })
          // Mute preview by default
          window.zg.mutePlayStreamAudio(meetingId, true)
        }
      } catch (err) {
        console.error('Zego Preview Login Error:', err)
      }
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    isPlayingRef.current = false
    if (window.zg && meetingId) {
      try {
        window.zg.stopPlayingStream(meetingId)
        window.zg.logoutRoom(meetingId)
      } catch (err) {
        console.error('Zego Preview Logout Error:', err)
      }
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

  useEffect(() => {
    if (!isMobile || !isHovered) return

    const handleClickOutside = (event) => {
      if (cardRef.current && !cardRef.current.contains(event.target)) {
        handleMouseLeave()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isHovered])

  useEffect(() => {
    return () => {
      if (isPlayingRef.current && window.zg && meetingId) {
        try {
          window.zg.stopPlayingStream(meetingId)
          window.zg.logoutRoom(meetingId)
        } catch (err) {
          // ignore
        }
      }
    }
  }, [meetingId])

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
            {/*{isPrivate && (*/}
            {/*  <span className='stream-card__badge stream-card__badge--private' aria-label='Private lobby'>*/}
            {/*    Private*/}
            {/*  </span>*/}
            {/*)}*/}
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
