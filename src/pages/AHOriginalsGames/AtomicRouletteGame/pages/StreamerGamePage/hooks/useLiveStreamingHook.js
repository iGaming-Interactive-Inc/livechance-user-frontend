import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { useToast } from '../../../../../../components/CustomAddToast'
import { resetRouletteRoundDetails } from '../../../redux/slices/atomicRouletteGame.slice'
import { setScreenShareActive } from '../../../redux/slices/betBehind.slice'
import { hostStopPublishStream, updateStreamDetails } from '../../../redux/thunk/atomicRouletteGame'
import { getHostStreamId } from '../../../utils/common-functions'
import { getDefaultBetDetailsForStreamer, removeDefaultBetDetailsForStreamer, setIsThisFirstStream, setNumberOfFreeSpins } from '../../../utils/sessionStorage'
import { removeAllChatsData } from '../../../redux/slices/chat.slice'
import { ROUTE_PATHS } from '../../../../../../utils/constants'

const useLiveStreamingHook = ({ propMeetingId, emitScreenShareUpdate } = {}) => {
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
  const screenShareActive = useSelector((state) => state.betBehind?.screenShareActive)

  const localVideoRef = useRef(null)
  const mirrorVal = 'true'

  const userID = user?.id
  const userName = user?.userName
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
  const iframeRef = useRef(null)
  const gameFrameRef = useRef(null)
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

  // --- Screen share: start/stop callbacks for the gallery button ---

  const handleStartScreenShare = useCallback(async () => {
    if (!zg || !isLogin) return

    try {
      // Use getDisplayMedia to capture the current tab
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'browser' },
        audio: false,
        preferCurrentTab: true
      })

      window.__screenShareStream = stream

      // Crop to the game frame container (once — all content changes inside are captured)
      const videoTrack = stream.getVideoTracks()[0]
      if (videoTrack && typeof window.CropTarget !== 'undefined' && gameFrameRef.current) {
        try {
          const cropTarget = await window.CropTarget.fromElement(gameFrameRef.current)
          await videoTrack.cropTo(cropTarget)
        } catch (err) {
          console.warn('CropTarget not supported, sharing full tab:', err)
        }
      }

      // Publish via Zego
      const screenZegoStream = await zg.createZegoStream({
        custom: { video: { source: stream } }
      })
      const screenStreamId = roomID + '_screen'
      zg.startPublishingStream(screenStreamId, screenZegoStream, { videoCodec })
      screenStreamRef.current = screenZegoStream

      dispatch(setScreenShareActive(true))
      emitScreenShareUpdate?.(true)

      // Detect browser "Stop Sharing" button
      videoTrack.onended = () => {
        handleStopScreenShare()
      }
    } catch (err) {
      // User cancelled the screen share picker
      console.log('Screen share cancelled or failed:', err)
    }
  }, [zg, isLogin, roomID, videoCodec, dispatch, emitScreenShareUpdate])

  const handleStopScreenShare = useCallback(() => {
    // Stop Zego screen share stream
    if (screenStreamRef.current) {
      try { zg?.stopPublishingStream(roomID + '_screen') } catch (e) {}
      screenStreamRef.current = null
    }

    // Stop the browser media stream
    if (window.__screenShareStream) {
      window.__screenShareStream.getTracks().forEach(t => t.stop())
      window.__screenShareStream = null
    }

    dispatch(setScreenShareActive(false))
    emitScreenShareUpdate?.(false)
  }, [zg, roomID, dispatch, emitScreenShareUpdate])

  const handleStopStreaming = async () => {
    try {
      if (isStreamingStoppedRef.current) return
      isStreamingStoppedRef.current = true

      dispatch(hostStopPublishStream({ meetingId: roomID }))

      // Stop screen share stream if active
      handleStopScreenShare()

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

    handleStopScreenShare()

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

  // Pick up pre-started screen share from StartAStream page
  useEffect(() => {
    if (!zg || !isLogin) return

    const preStartedStream = window.__screenShareStream
    if (preStartedStream && preStartedStream.active && !screenShareActive) {
      // A screen share was started on the StartAStream page — adopt it
      const adoptScreenShare = async () => {
        const videoTrack = preStartedStream.getVideoTracks()[0]
        if (videoTrack && typeof window.CropTarget !== 'undefined' && gameFrameRef.current) {
          try {
            const cropTarget = await window.CropTarget.fromElement(gameFrameRef.current)
            await videoTrack.cropTo(cropTarget)
          } catch (err) {
            console.warn('CropTarget re-apply failed:', err)
          }
        }

        const screenZegoStream = await zg.createZegoStream({
          custom: { video: { source: preStartedStream } }
        })
        const screenStreamId = roomID + '_screen'
        zg.startPublishingStream(screenStreamId, screenZegoStream, { videoCodec })
        screenStreamRef.current = screenZegoStream

        dispatch(setScreenShareActive(true))

        videoTrack.onended = () => {
          handleStopScreenShare()
        }
      }

      // Small delay to let gameFrameRef render
      const timer = setTimeout(adoptScreenShare, 500)
      return () => clearTimeout(timer)
    }
  }, [zg, isLogin])

  return {
    localVideoRef,
    mirrorVal,
    handleStopStreaming,
    mute,
    showVideo,
    handleMute,
    handleToggleVideo,
    iframeRef,
    gameFrameRef,
    handleStartScreenShare,
    handleStopScreenShare
  }
}

export default useLiveStreamingHook
