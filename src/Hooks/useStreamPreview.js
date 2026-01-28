import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { isMobile } from 'react-device-detect'
import { getZegoCloudToken } from '../utils/common-services/cookie.services'

const useStreamPreview = (meetingId) => {
  const { user } = useSelector(state => state.user)
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  const isPlayingRef = useRef(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseEnter = async () => {
    if (isPlayingRef.current) return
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

  return {
    isHovered,
    videoRef,
    cardRef,
    handleMouseEnter,
    handleMouseLeave
  }
}

export default useStreamPreview
