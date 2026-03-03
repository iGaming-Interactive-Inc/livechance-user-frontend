import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { isMobile } from 'react-device-detect'
import { getZegoCloudToken } from '../utils/common-services/cookie.services'

const useStreamPreview = (meetingId) => {
  const { user } = useSelector(state => state.user)
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  const isPlayingRef = useRef(false)
  const activeStreamRef = useRef(null)
  const cameraHandlerRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const screenStreamId = meetingId ? meetingId + '_screen' : null

  const playStream = async (streamId) => {
    try {
      const remoteStream = await window.zg.startPlayingStream(streamId)
      if (!isPlayingRef.current) {
        window.zg.stopPlayingStream(streamId)
        return false
      }
      const remoteView = window.zg.createRemoteStreamView(remoteStream)
      if (videoRef.current) {
        remoteView.play(videoRef.current, { enableAutoplayDialog: false, muted: true })
        window.zg.mutePlayStreamAudio(streamId, true)
      }
      activeStreamRef.current = streamId
      return true
    } catch (err) {
      return false
    }
  }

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

        // Listen for camera on/off — switch between camera and screen share
        const cameraHandler = async (streamID, status) => {
          if (!isPlayingRef.current) return
          if (streamID === meetingId && status === 'CLOSE') {
            try { window.zg.stopPlayingStream(meetingId) } catch (e) {}
            activeStreamRef.current = null
            await playStream(screenStreamId)
          } else if (streamID === meetingId && status === 'OPEN') {
            if (activeStreamRef.current === screenStreamId) {
              try { window.zg.stopPlayingStream(screenStreamId) } catch (e) {}
              activeStreamRef.current = null
            }
            await playStream(meetingId)
          }
        }
        cameraHandlerRef.current = cameraHandler
        window.zg.on('remoteCameraStatusUpdate', cameraHandler)

        // Try camera stream first, fall back to screen share
        const cameraOk = await playStream(meetingId)
        if (!cameraOk && isPlayingRef.current) {
          await playStream(screenStreamId)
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
        if (cameraHandlerRef.current) {
          window.zg.off('remoteCameraStatusUpdate', cameraHandlerRef.current)
          cameraHandlerRef.current = null
        }
        try { window.zg.stopPlayingStream(meetingId) } catch (e) {}
        try { window.zg.stopPlayingStream(screenStreamId) } catch (e) {}
        window.zg.logoutRoom(meetingId)
      } catch (err) {
        console.error('Zego Preview Logout Error:', err)
      }
    }
    activeStreamRef.current = null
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
          if (cameraHandlerRef.current) {
            window.zg.off('remoteCameraStatusUpdate', cameraHandlerRef.current)
            cameraHandlerRef.current = null
          }
          window.zg.stopPlayingStream(meetingId)
          try { window.zg.stopPlayingStream(screenStreamId) } catch (e) {}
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
