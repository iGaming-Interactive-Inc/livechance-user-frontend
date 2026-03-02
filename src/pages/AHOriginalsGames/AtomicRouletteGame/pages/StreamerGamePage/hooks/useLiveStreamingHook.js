import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
// import { getIsHideVideo, getIsMuted } from '../../../../../utils/common-services/sessionstorage.service'
import { useToast } from '../../../../../../components/CustomAddToast'
import { resetRouletteRoundDetails } from '../../../redux/slices/atomicRouletteGame.slice'
import { hostStopPublishStream, updateStreamDetails } from '../../../redux/thunk/atomicRouletteGame'
import { getHostStreamId } from '../../../utils/common-functions'
import { getDefaultBetDetailsForStreamer, removeDefaultBetDetailsForStreamer, setIsThisFirstStream, setNumberOfFreeSpins } from '../../../utils/sessionStorage'
import { removeAllChatsData } from '../../../redux/slices/chat.slice'
import { ROUTE_PATHS } from '../../../../../../utils/constants'

const useLiveStreamingHook = ({ propMeetingId } = {}) => {
  const { addToast } = useToast()
  const location = useLocation()
  const history = useHistory()
  const isStreamingStoppedRef = useRef(false)

  const dispatch = useDispatch()

  const currentPath = location.pathname

  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const token = getZegoCloudToken()
  const { user } = useSelector((state) => state.user)
  const { streamProfile } = useSelector((state) => state.atomicRouletteGame)
  const activeCasinoGame = useSelector((state) => state.betBehind?.casinoGame)

  const localVideoRef = useRef(null)
  const mirrorVal = 'true'

  const userID = user?.id
  const userName = user?.userName
  const roomID = propMeetingId || getHostStreamId(streamProfile?.stream?.meetingId)
  // const isMuted = getIsMuted()
  // const isHideVideo = getIsHideVideo()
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
  const iframeRef = useRef(null)
  const screenStreamRef = useRef(null)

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

  const handleLogin = async () => {
    try {
      const loginInfo = await loginRoom(roomID, userID, userName, token)
      setIsLogin(loginInfo)
    } catch (err) {
      console.log('✌️err --->', err)
      if (err.errorCode === 1102018) {
        addToast({ message: 'Your streaming tokens are expired please login again', appearance: 'error' })
      }
      setIsLogin(false)
    }
  }

  const createZegoExpressEngineOption = () => {
    const zg = new ZegoExpressEngine(appID, server)
    window.zg = zg
    setZg(zg)
  }

  const checkIfSystemIsFit = async () => {
    if (!zg) {
      console.log('📷zg First connect the engine --->', zg)
    }
    const result = await checkSystemRequirements()
    if (result) {
      console.log('📷result --->', result)
      setCheckSystemRequireStatus('SUCCESS')
      enumDevices()
    } else {
      setCheckSystemRequireStatus('ERROR')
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
      localVideoRef.current.play()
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

  const handleStartPublishingStream = async () => {
    const stream = await startPublishingStream(roomID, {
      camera: {
        video: { input: cameraDevicesVal },
        audio: { input: microphoneDevicesVal }
      }
    })
    return stream
  }

  const handleStopStreaming = async () => {
    try {
      if (isStreamingStoppedRef.current) return
      isStreamingStoppedRef.current = true

      dispatch(hostStopPublishStream({ meetingId: roomID }))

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
      history.push({
        pathname: ROUTE_PATHS.LOBBY_STREAMS_LIST,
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

    dispatch(hostStopPublishStream({ meetingId: roomID }))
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
    } else {
      await publishedStream?.stopCaptureAudio()
    }
    setMute(toggleMute)
    zg.updatePublishingStream(publishedStream)
  }, [mute, publishedStream, zg])

  const handleToggleVideo = useCallback(async () => {
    const toggleVideo = !showVideo

    if (toggleVideo) {
      await publishedStream?.startCaptureCamera()
    } else {
      await publishedStream?.stopCaptureVideo()
    }
    setShowVideo(toggleVideo)
    zg.updatePublishingStream(publishedStream)
  }, [publishedStream, showVideo, zg])

  useEffect(() => {
    createZegoExpressEngineOption()
    return () => {
      dispatch(resetRouletteRoundDetails())
      // dispatch(hostStopPublishStream({ meetingId: roomID }))
    }
  }, [])

  useEffect(() => {
    if (zg && zg?.on) {
      zg.on('roomOnlineUserCountUpdate', (roomID, count) => {
        console.log('➡️ Current number of users in the room:', count, roomID)
        dispatch(updateStreamDetails({ meetingId: roomID, numberOfUsersJoined: count }))
      })
    }
  }, [zg, zg?.on])

  useEffect(() => {
    if (zg) {
      checkIfSystemIsFit()
    }
  }, [zg])

  useEffect(() => {
    if (checkSystemRequireStatus && userID && userName && token) {
      handleLogin()
    }
  }, [checkSystemRequireStatus, userID, userName, token])

  useEffect(() => {
    if (isLogin) {
      handleStartPublishingStream()
    }
  }, [isLogin])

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

      await handleEndStreamingWhenRerouting() // <--- now zg is guaranteed NOT NULL
      history.push({
        pathname: transition.pathname,
        state: { previousPath: currentPath }
      })

      return false
    })

    return () => unblock()
  }, [history, zg])

  // Auto-publish screen share when casino game is active
  useEffect(() => {
    if (!zg || !isLogin) return

    if (!activeCasinoGame) {
      // Stop screen share if it was running
      if (screenStreamRef.current) {
        const screenStreamId = roomID + '_screen'
        try { zg.stopPublishingStream(screenStreamId) } catch (e) {}
        screenStreamRef.current = null
      }
      return
    }

    const publishScreenShare = async () => {
      // Stop any existing screen share stream first (handles game switching)
      if (screenStreamRef.current) {
        const oldStreamId = roomID + '_screen'
        try { zg.stopPublishingStream(oldStreamId) } catch (e) {}
        screenStreamRef.current = null
      }

      const tabStream = window.__screenShareStream
      if (!tabStream || !tabStream.active) {
        console.warn('No active screen share stream available')
        return
      }

      // Reset and re-apply crop via CropTarget API (Chrome 104+)
      const videoTrack = tabStream.getVideoTracks()[0]
      if (videoTrack && typeof window.CropTarget !== 'undefined') {
        try {
          await videoTrack.cropTo(null)
          if (iframeRef.current) {
            const cropTarget = await window.CropTarget.fromElement(iframeRef.current)
            await videoTrack.cropTo(cropTarget)
          }
        } catch (err) {
          console.warn('CropTarget not supported, sharing full tab:', err)
        }
      }

      // Publish via Zego custom video source
      const screenZegoStream = await zg.createZegoStream({
        custom: { video: { source: tabStream } }
      })
      const screenStreamId = roomID + '_screen'
      zg.startPublishingStream(screenStreamId, screenZegoStream, { videoCodec })
      screenStreamRef.current = screenZegoStream
    }

    // Small delay to let iframe render first (needed for CropTarget)
    const timer = setTimeout(publishScreenShare, 1000)
    return () => clearTimeout(timer)
  }, [zg, isLogin, activeCasinoGame, roomID, videoCodec])

  return {
    localVideoRef,
    mirrorVal,
    handleStopStreaming,
    mute,
    showVideo,
    handleMute,
    handleToggleVideo,
    iframeRef
  }
}

export default useLiveStreamingHook
