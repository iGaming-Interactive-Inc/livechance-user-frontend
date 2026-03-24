import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken, getAuthToken } from '../../../../../../utils/common-services/cookie.services'
// import { getIsHideVideo, getIsMuted } from '../../../../../utils/common-services/sessionstorage.service'
import { useToast } from '../../../../../../components/CustomAddToast'
import { resetRouletteRoundDetails } from '../../../redux/slices/atomicRouletteGame.slice'
import { hostStopPublishStream, updateStreamDetails } from '../../../redux/thunk/atomicRouletteGame'
import { fetchGuestZegoToken, guestEndStream, guestStreamHeartbeat, guestUpdateLiveStreamDetails } from '../../../../../../embed/redux/embed.thunks'
import { getHostStreamId } from '../../../utils/common-functions'
import { getDefaultBetDetailsForStreamer, removeDefaultBetDetailsForStreamer, setIsThisFirstStream, setNumberOfFreeSpins } from '../../../utils/sessionStorage'
import { removeAllChatsData } from '../../../redux/slices/chat.slice'
import { ROUTE_PATHS } from '../../../../../../utils/constants'
import { setShowSideNav } from '../../../../../../redux-store/redux-slices/settings'

const useLiveStreamingHook = ({ propMeetingId } = {}) => {
  const { addToast } = useToast()
  const location = useLocation()
  const history = useHistory()
  const isStreamingStoppedRef = useRef(false)

  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(setShowSideNav(false))
  }, [])

  const currentPath = location.pathname

  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  let token = getZegoCloudToken()
  const { user } = useSelector((state) => state.user)
  const { isGuestMode, guestId, guestUsername } = useSelector((state) => state?.embed)
  const { streamProfile, activeGameId } = useSelector((state) => state.atomicRouletteGame)
  const activeCasinoGame = useSelector((state) => state.betBehind?.casinoGame)
  const currentRound = useSelector((state) => state.betBehind?.currentRound)
  const hasPendingRoundRef = useRef(false)

  const localVideoRef = useRef(null)
  const publishedStreamRef = useRef(null)
  const mirrorVal = 'true'

  const userID = user?.id || (isGuestMode ? guestId : null)
  const userName = user?.userName || (isGuestMode ? guestUsername : null)
  const roomID = propMeetingId || getHostStreamId(streamProfile?.stream?.meetingId)
  const streamData = getDefaultBetDetailsForStreamer()

  const [zg, setZg] = useState(null)
  const [isLogin, setIsLogin] = useState(false)
  const [mute, setMute] = useState(streamData?.micOn)
  const [showVideo, setShowVideo] = useState(streamData?.cameraOn)

  const videoCodec = localStorage.getItem('VideoCodec') === 'H.264' ? 'H264' : 'VP8'
  const [checkSystemRequireStatus, setCheckSystemRequireStatus] = useState('')
  const [microphoneDevicesVal, setMicrophoneDevicesVal] = useState(null)
  const [cameraDevicesVal, setCameraDevicesVal] = useState('')
  const [publishedStream, setPublishedStream] = useState(null)
  const localAudioStreamRef = useRef(null)
  const gameSectionRef = useRef(null)
  const screenStreamRef = useRef(null)
  const [screenShareEnabled, setScreenShareEnabled] = useState(false)

  // Re-attach Zego video whenever the container DOM element changes (layout switch)
  const videoContainerRef = useCallback((node) => {
    localVideoRef.current = node
    if (node && publishedStreamRef.current) {
      publishedStreamRef.current.playVideo(node, {
        mirror: true,
        objectFit: 'cover'
      })
    }
  }, [])

  // Track pending round state via ref for use in closures (history.block, handleStopStreaming)
  useEffect(() => {
    hasPendingRoundRef.current = currentRound?.status === 'pending'
  }, [currentRound])

  const handleToggleScreenShare = useCallback(async () => {
    if (screenShareEnabled) {
      if (window.__screenShareStream) {
        window.__screenShareStream.getTracks().forEach(t => t.stop())
        window.__screenShareStream = null
      }
      setScreenShareEnabled(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'browser' },
        audio: true,
        preferCurrentTab: true,
        selfBrowserSurface: 'include'
      })
      window.__screenShareStream = stream
      stream.getVideoTracks()[0].onended = () => {
        window.__screenShareStream = null
        setScreenShareEnabled(false)
      }
      setScreenShareEnabled(true)
    } catch (err) {
      console.error('Screen share permission denied:', err)
      setScreenShareEnabled(false)
    }
  }, [screenShareEnabled])

  const enumDevices = async () => {
    const deviceInfo = await zg.enumDevices()
    const audioDeviceList = deviceInfo?.microphones.map((item, index) => {
      if (!item.deviceName) item.deviceName = `microphone${index}`
      return item
    }) || []
    audioDeviceList.push({ deviceID: 0, deviceName: '禁止' })

    const videoDeviceList = deviceInfo?.cameras.map((item, index) => {
      if (!item.deviceName) item.deviceName = `camera${index}`
      return item
    }) || []
    videoDeviceList.push({ deviceID: 0, deviceName: '禁止' })
    setMicrophoneDevicesVal(audioDeviceList[0]?.deviceID)
    setCameraDevicesVal(videoDeviceList[0]?.deviceID)
  }

  // This function is checking system requirements and giving us details of all the system config of the current system
  const checkSystemRequirements = async () => {
    try {
      const result = await zg.checkSystemRequirements()
      if (
        !result.webRTC ||
        (!result.videoCodec.H264 && !result.videoCodec.VP8) ||
        (!result.camera && !result.microphone)
      ) {
        return false
      }
      enumDevices()
      return true
    } catch (err) {
      console.error('checkSystemRequirements', err)
      return false
    }
  }

  const loginRoom = async () => {
    const x = zg.loginRoom(roomID, token, { userID: userID, userName: userName })
    return x
  }

  const handleLogin = async (attempt = 1) => {
    try {
      const loginInfo = await loginRoom(roomID, userID, userName, token)
      setIsLogin(loginInfo)
    } catch (err) {
      console.log('✌️err --->', err)
      if (err.errorCode === 1102018) {
        addToast({ message: 'Your streaming tokens are expired please login again', appearance: 'error' })
        setIsLogin(false)
        return
      }
      if (attempt < 3) {
        console.log(`Room login failed, retrying (${attempt}/3)...`)
        setTimeout(() => handleLogin(attempt + 1), 2000 * attempt)
      } else {
        addToast({ message: 'Failed to connect to streaming room. Please try again.', appearance: 'error' })
        setIsLogin(false)
      }
    }
  }

  const createZegoExpressEngineOption = () => {
    const zg = new ZegoExpressEngine(appID, server)
    window.zg = zg
    setZg(zg)
  }

  const checkIfSystemIsFit = async (attempt = 1) => {
    if (!zg) {
      console.log('📷zg First connect the engine --->', zg)
    }
    const result = await checkSystemRequirements()
    if (result) {
      setCheckSystemRequireStatus('SUCCESS')
      enumDevices()
    } else if (attempt < 5) {
      console.log(`System check failed, retrying (${attempt}/5)...`)
      setTimeout(() => checkIfSystemIsFit(attempt + 1), 2000 * attempt)
    } else {
      setCheckSystemRequireStatus('ERROR')
      addToast({ message: 'System requirements check failed. Please check your camera/mic permissions.', appearance: 'error' })
    }
  }

  const startPublishingStream = async (streamId, config) => {
    try {
      const localStream = await zg.createZegoStream(config)
      zg.startPublishingStream(streamId, localStream, { videoCodec: videoCodec })
      localStream.playVideo(localVideoRef.current, {
        mirror: true,
        objectFit: 'cover'
      })
      setPublishedStream(localStream)
      publishedStreamRef.current = localStream
      // Grab mic audio directly for the visualizer (independent of Zego internals)
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true })
        localAudioStreamRef.current = micStream
      } catch (e) {
        // Audio visualizer is non-critical
      }
      return true
    } catch (err) {
      console.log('❌ error --->', err)
      return false
    }
  }

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  // Guest sendBeacon — immediately end the stream when the guest closes/navigates away
  useEffect(() => {
    if (!isGuestMode) return

    const handlePageHide = () => {
      if (isStreamingStoppedRef.current) return

      const url = `${process.env.REACT_APP_BACKEND_URL_HTTP}user-host/guest-end-stream`
      const blob = new Blob(
        [JSON.stringify({ meetingId: roomID, guestId })],
        { type: 'application/json' }
      )
      navigator.sendBeacon(url, blob)
    }

    window.addEventListener('pagehide', handlePageHide)
    return () => window.removeEventListener('pagehide', handlePageHide)
  }, [isGuestMode, roomID, guestId])

  // Stop screen share when a sensitive overlay (e.g. wallet/payment) opens
  useEffect(() => {
    const handleSensitiveOverlay = () => {
      if (window.__screenShareStream) {
        window.__screenShareStream.getTracks().forEach(t => t.stop())
        window.__screenShareStream = null
      }
      setScreenShareEnabled(false)
    }
    window.addEventListener('sensitive-overlay-opened', handleSensitiveOverlay)
    return () => window.removeEventListener('sensitive-overlay-opened', handleSensitiveOverlay)
  }, [])

  const handleStartPublishingStream = async (attempt = 1) => {
    const stream = await startPublishingStream(roomID, {
      camera: {
        video: { input: cameraDevicesVal },
        audio: { input: microphoneDevicesVal }
      }
    })
    if (!stream && attempt < 5) {
      console.log(`Stream publish failed, retrying (${attempt}/5)...`)
      setTimeout(() => handleStartPublishingStream(attempt + 1), 2000 * attempt)
    } else if (!stream) {
      addToast({ message: 'Failed to start stream. Please end and try again.', appearance: 'error' })
    }
    return stream
  }

  const handleStopStreaming = async () => {
    try {
      if (hasPendingRoundRef.current) {
        addToast({ message: 'Cannot end stream while a round is in play. Wait for it to settle.', appearance: 'warning' })
        return
      }
      if (isStreamingStoppedRef.current) return
      isStreamingStoppedRef.current = true

      if (isGuestMode) {
        dispatch(guestEndStream({ meetingId: roomID, guestId }))
      } else {
        dispatch(hostStopPublishStream({ meetingId: roomID }))
      }

      // Stop screen share stream if active
      try { zg.stopPublishingStream(roomID + '_screen') } catch (e) {}
      screenStreamRef.current = null
      if (window.__screenShareStream) {
        window.__screenShareStream.getTracks().forEach(t => t.stop())
        window.__screenShareStream = null
      }

      const stopPublishingStream = zg.stopPublishingStream(roomID)
      await zg.logoutRoom(roomID)
      await zg.destroyEngine()

      dispatch(resetRouletteRoundDetails())
      dispatch(removeAllChatsData())

      const isEmbedMode = window.location.pathname.startsWith('/embed/')
      history.push({
        pathname: isEmbedMode ? '/embed/streams' : ROUTE_PATHS.LOBBY_STREAMS_LIST,
        state: { previousPath: currentPath }
      })
      if (streamData?.saveSetupForNextTime) {
        removeDefaultBetDetailsForStreamer()
      }
      setIsThisFirstStream(true)
      setNumberOfFreeSpins(0)

      return stopPublishingStream
    } catch (e) {
      console.error('Error occurred while stopping the stream: ', e.message || e, '')
      history.push('/')
    }
  }

  const handleEndStreamingWhenRerouting = async () => {
    if (isStreamingStoppedRef.current) return
    isStreamingStoppedRef.current = true
    try { zg.stopPublishingStream(roomID + '_screen') } catch (e) {}
    screenStreamRef.current = null
    if (window.__screenShareStream) {
      window.__screenShareStream.getTracks().forEach(t => t.stop())
      window.__screenShareStream = null
    }
    const stopPublishingStream = zg.stopPublishingStream(roomID)
    await zg.logoutRoom(roomID)
    await zg.destroyEngine()

    if (isGuestMode) {
      dispatch(guestEndStream({ meetingId: roomID, guestId }))
    } else {
      dispatch(hostStopPublishStream({ meetingId: roomID }))
    }
    dispatch(resetRouletteRoundDetails())
    dispatch(removeAllChatsData())

    if (streamData?.saveSetupForNextTime) {
      removeDefaultBetDetailsForStreamer()
    }
    setIsThisFirstStream(true)
    setNumberOfFreeSpins(0)

    return stopPublishingStream
  }

  const handleMute = useCallback(async () => {
    const toggleMute = !mute
    if (toggleMute) {
      await publishedStream?.startCaptureMicrophone()
      zg.mutePublishStreamAudio(roomID, false)
    } else {
      await publishedStream?.stopCaptureAudio()
      zg.mutePublishStreamAudio(roomID, true)
    }
    setMute(toggleMute)
    zg.updatePublishingStream(publishedStream)
  }, [mute, publishedStream, zg, roomID])

  const handleToggleVideo = useCallback(async () => {
    const toggleVideo = !showVideo

    if (toggleVideo) {
      await publishedStream?.startCaptureCamera()
      zg.mutePublishStreamVideo(roomID, false)
    } else {
      await publishedStream?.stopCaptureVideo()
      zg.mutePublishStreamVideo(roomID, true)
    }
    setShowVideo(toggleVideo)
    zg.updatePublishingStream(publishedStream)
  }, [publishedStream, showVideo, zg, roomID])

  // Fetch guest Zego token if needed
  useEffect(() => {
    if (!token) {
      if (isGuestMode && guestId) {
        dispatch(fetchGuestZegoToken({ guestId }))
      } else if (!isGuestMode && getAuthToken()) {
        // Token will be fetched by other flows
      }
    }
  }, [isGuestMode, guestId])

  // Re-read token after it's been fetched
  token = getZegoCloudToken()

  useEffect(() => {
    createZegoExpressEngineOption()
    return () => {
      dispatch(resetRouletteRoundDetails())
      // dispatch(hostStopPublishStream({ meetingId: roomID }))
      // Clean up visualizer mic stream
      if (localAudioStreamRef.current) {
        localAudioStreamRef.current.getTracks().forEach(t => t.stop())
        localAudioStreamRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (zg && zg?.on) {
      zg.on('roomOnlineUserCountUpdate', (roomID, count) => {
        console.log('➡️ Current number of users in the room:', count, roomID)
        if (isGuestMode) {
          dispatch(guestUpdateLiveStreamDetails({ meetingId: roomID, numberOfUsersJoined: count }))
        } else {
          dispatch(updateStreamDetails({ meetingId: roomID, numberOfUsersJoined: count }))
        }
      })
    }
  }, [zg, zg?.on])

  useEffect(() => {
    if (zg) {
      checkIfSystemIsFit()
    }
  }, [zg])

  useEffect(() => {
    if (checkSystemRequireStatus === 'SUCCESS' && userID && userName && token) {
      handleLogin()
    }
  }, [checkSystemRequireStatus, userID, userName, token])

  useEffect(() => {
    if (isLogin) {
      handleStartPublishingStream()
    }
  }, [isLogin])

  // Guest heartbeat — keeps the Redis key alive so the backend sweep
  // knows the guest is still on-page.
  useEffect(() => {
    if (!isGuestMode || !isLogin) return

    dispatch(guestStreamHeartbeat({ meetingId: roomID }))
    const interval = setInterval(() => {
      dispatch(guestStreamHeartbeat({ meetingId: roomID }))
    }, 2 * 60 * 1000)

    return () => clearInterval(interval)
  }, [isGuestMode, isLogin, roomID])

  // useEffect(() => {
  //   const handleBeforeUnload = () => {
  //     handleStopStreaming()
  //   }

  //   window.addEventListener('beforeunload', handleBeforeUnload)

  //   return () => {
  //     window.removeEventListener('beforeunload', handleBeforeUnload)
  //   }
  // }, [])

  useEffect(async () => {
    if (publishedStream) {
      setMute(streamData?.micOn)
      setShowVideo(streamData?.cameraOn)
      if (streamData?.micOn) {
        await publishedStream?.startCaptureMicrophone()
      } else {
        await publishedStream?.stopCaptureAudio()
      }

      if (streamData?.cameraOn) {
        await publishedStream?.startCaptureCamera()
      } else {
        await publishedStream?.stopCaptureVideo()
      }
      zg.updatePublishingStream(publishedStream)
    }
  }, [publishedStream, streamData?.micOn, streamData?.cameraOn, zg])

  // This code is used to block the navigation when streaming is live
  useEffect(() => {
    if (!zg) return // Wait until Zego object exists

    const unblock = history.block(async (transition) => {
      console.log('➡️ User tried to navigate to:', transition.pathname)

      if (hasPendingRoundRef.current) {
        addToast({ message: 'Cannot navigate away while a round is in play.', appearance: 'warning' })
        return false
      }

      await handleEndStreamingWhenRerouting() // <--- now zg is guaranteed NOT NULL
      history.push({
        pathname: transition.pathname,
        state: { previousPath: currentPath }
      })

      return false
    })

    return () => unblock()
  }, [history, zg])

  // Persistent screen share: publish once when in alternate layout (game selection
  // or casino game), crop to the game section wrapper div. The stream stays alive
  // while the content inside (gallery ↔ tequity iframe) swaps — viewers see a
  // single continuous feed instead of per-game stream creation/destruction.
  useEffect(() => {
    if (!zg || !isLogin) return

    const isAlternateLayout = !activeGameId || !!activeCasinoGame

    if (!isAlternateLayout) {
      // Entering AR mode — stop publishing and kill the screen share entirely
      if (screenStreamRef.current) {
        const screenStreamId = roomID + '_screen'
        try { zg.stopPublishingStream(screenStreamId) } catch (e) {}
        screenStreamRef.current = null
      }
      if (window.__screenShareStream) {
        window.__screenShareStream.getTracks().forEach(t => t.stop())
        window.__screenShareStream = null
      }
      setScreenShareEnabled(false)
      return
    }

    // Stop publishing if screen share was disabled by the user
    if (!screenShareEnabled) {
      if (screenStreamRef.current) {
        const screenStreamId = roomID + '_screen'
        try { zg.stopPublishingStream(screenStreamId) } catch (e) {}
        screenStreamRef.current = null
      }
      return
    }

    // Already publishing — no need to restart when switching games within
    // alternate layout (the CropTarget stays on the same wrapper div)
    if (screenStreamRef.current) return

    let cancelled = false
    let retries = 0

    const publishScreenShare = async () => {
      try {
        if (cancelled || screenStreamRef.current) return

        const tabStream = window.__screenShareStream
        if (!tabStream || !tabStream.active) return

        // Wait for the game section div to be rendered (handles hydration timing)
        if (!gameSectionRef.current) {
          if (retries < 10) {
            retries++
            setTimeout(publishScreenShare, 500)
          }
          return
        }

        // Apply CropTarget to the game section wrapper (Chrome 104+)
        const videoTrack = tabStream.getVideoTracks()[0]
        if (videoTrack && typeof window.CropTarget !== 'undefined') {
          try {
            await videoTrack.cropTo(null)
            const cropTarget = await window.CropTarget.fromElement(gameSectionRef.current)
            await videoTrack.cropTo(cropTarget)
          } catch (err) {
            console.warn('CropTarget not supported, sharing full tab:', err)
          }
        }

        if (cancelled) return

        // Stop any lingering screen stream before publishing a new one
        const screenStreamId = roomID + '_screen'
        try { zg.stopPublishingStream(screenStreamId) } catch (e) {}

        // Publish via Zego custom video source
        const screenZegoStream = await zg.createZegoStream({
          custom: { video: { source: tabStream }, audio: { source: tabStream } }
        })
        zg.startPublishingStream(screenStreamId, screenZegoStream, { videoCodec })
        screenStreamRef.current = screenZegoStream
      } catch (err) {
        console.error('Screen share publish failed:', err?.message || err)
      }
    }

    const timer = setTimeout(publishScreenShare, 500)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [zg, isLogin, activeGameId, activeCasinoGame, roomID, videoCodec, screenShareEnabled])

  return {
    localVideoRef,
    videoContainerRef,
    localAudioStreamRef,
    mirrorVal,
    handleStopStreaming,
    mute,
    showVideo,
    handleMute,
    handleToggleVideo,
    gameSectionRef,
    screenShareEnabled,
    handleToggleScreenShare
  }
}

export default useLiveStreamingHook
