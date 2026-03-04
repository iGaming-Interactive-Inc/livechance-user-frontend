import { useRef, useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { getLiveStreamingId } from '../../../utils/common-functions'
import { fetchZegoCloudToken } from '../../../redux/thunk/atomicRouletteGame'

const useLiveStreamingWindowHook = ({ isMuted, propMeetingId, screenShareVideoRef: externalScreenShareRef } = {}) => {
  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const { user } = useSelector(state => state?.user)
  const { streamProfile } = useSelector(state => state?.atomicRouletteGame)
  const userID = user?.id
  const userName = user?.userName
  const token = getZegoCloudToken()
  const streamID = propMeetingId || getLiveStreamingId(streamProfile?.stream?.meetingId)
  const mirrorVal = 'false'
  const dispatch = useDispatch()

  const remoteVideoRef = useRef(null)
  const remoteStreamRef = useRef(null)
  const internalScreenShareRef = useRef(null)
  const screenShareVideoRef = externalScreenShareRef || internalScreenShareRef

  const [zg, setZg] = useState(null)
  const [isLogin, setIsLogin] = useState(false)
  const [playStreamStatus, setPlayStreamStatus] = useState(false)
  const [version, setVersion] = useState(0.00)
  const [showStreamEndPopup, setShowStreamEndPopup] = useState(false)
  const [screenShareActive, setScreenShareActive] = useState(false)
  const [cameraOn, setCameraOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [, setConnectStatus] = useState('DISCONNECTED')
  const [, setPlayInfoStreamID] = useState('')

  useEffect(() => {
    if (!token) {
      dispatch(fetchZegoCloudToken())
    }
  }, [])

  // Auto-click resume button if Zego dialog appears
  const setupAutoResumeWatcher = () => {
    const observer = new MutationObserver((mutations) => {
      const resumeButton = document.querySelector('.zg_autoplay_wrapper button')
      if (resumeButton && resumeButton.textContent.includes('Resume')) {
        console.log('Auto-clicking Zego resume button')
        resumeButton.click()
        observer.disconnect()
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
    setTimeout(() => observer.disconnect(), 5000)
  }

  // Playing Live Stream Code — supports both main camera and screen share
  const startPlayingStream = async (targetStreamID, targetRef = remoteVideoRef) => {
    try {
      const remoteStream = await window.zg.startPlayingStream(targetStreamID)
      // Save main camera stream for audio visualizer
      if (targetRef === remoteVideoRef) {
        remoteStreamRef.current = remoteStream
      }
      const remoteView = window.zg.createRemoteStreamView(remoteStream)

      setupAutoResumeWatcher()

      try {
        await remoteView.play(targetRef.current, {
          enableAutoplayDialog: false,
          muted: false
        })
      } catch (playError) {
        console.log('First play attempt failed, retrying muted:', playError)
        await remoteView.play(targetRef.current, {
          enableAutoplayDialog: false,
          muted: true
        })
        setTimeout(() => {
          window.zg.mutePlayStreamAudio(targetStreamID, false)
        }, 500)
      }

      return true
    } catch (err) {
      console.log('Play stream error:', err)
      return false
    }
  }

  const handleStartPlayingStream = async (attempt = 1) => {
    const stream = await startPlayingStream(streamID)
    if (stream) {
      setPlayStreamStatus(stream)
    } else if (attempt < 3) {
      console.log(`Viewer stream play failed, retrying (${attempt}/3)...`)
      setTimeout(() => handleStartPlayingStream(attempt + 1), 2000 * attempt)
    }
  }

  // Initializing all the necessary variables
  const initEvent = () => {
    window.zg.on('playerStateUpdate', (result) => {
      if (result.state === 'PLAYING') {
        setPlayInfoStreamID(result.streamID)
      } else if (result.state !== 'PLAYING') {
        setPlayInfoStreamID('')
      }
    })
    window.zg.on('remoteCameraStatusUpdate', (streamID, status) => {
      setCameraOn(status === 'OPEN')
    })
    window.zg.on('remoteMicStatusUpdate', (streamID, status) => {
      setMicOn(status === 'OPEN')
    })
    window.zg.on('streamExtraInfoUpdate', (roomID, streamList) => {
      for (const streamInfo of streamList) {
        if (streamInfo.streamID.endsWith('_screen')) continue
        try {
          const extra = JSON.parse(streamInfo.extraInfo)
          if (extra.cameraOn !== undefined) setCameraOn(extra.cameraOn)
          if (extra.micOn !== undefined) setMicOn(extra.micOn)
        } catch (e) {}
      }
    })
    window.zg.on('roomStreamUpdate', async (roomID, updateType, streamList, extendedData) => {
      if (updateType === 'ADD') {
        setShowStreamEndPopup(false)
        // Subscribe to each new stream
        for (const streamInfo of streamList) {
          if (streamInfo.streamID.endsWith('_screen')) {
            // Screen share stream — play into dedicated container.
            // The container is always rendered in alternate layout, but may
            // not be ready during hydration, so retry if needed.
            const playScreenStream = (attempts = 0) => {
              if (screenShareVideoRef.current) {
                startPlayingStream(streamInfo.streamID, screenShareVideoRef)
              } else if (attempts < 10) {
                setTimeout(() => playScreenStream(attempts + 1), 500)
              }
            }
            playScreenStream()
            setScreenShareActive(true)
          } else {
            // Main camera stream re-added (e.g. reconnect)
            await startPlayingStream(streamInfo.streamID, remoteVideoRef)
          }
        }
      } else if (updateType === 'DELETE') {
        for (const streamInfo of streamList) {
          window.zg.stopPlayingStream(streamInfo.streamID)
          if (streamInfo.streamID.endsWith('_screen')) {
            setScreenShareActive(false)
          } else {
            setShowStreamEndPopup(true)
          }
        }
      }
    })
    window.zg.on('roomStateUpdate', (streamID, state, errorCode, extendedData) => {
      if (state === 'CONNECTED') {
        setConnectStatus('CONNECTED')
      } else if (state === 'DISCONNECTED') {
        setConnectStatus('DISCONNECTED')
      }
      if (errorCode) {
        console.log('extendedData --->', extendedData)
        console.log('errorCode --->', errorCode)
      }
    })
  }

  const loginRoom = async () => {
    return window.zg.loginRoom(streamID, token, { userID: userID, userName: userName }, { userUpdate: true })
  }

  const handleLogin = async (attempt = 1) => {
    try {
      await loginRoom(streamID, userID, userName, token)
      setIsLogin(true)
    } catch (err) {
      console.log('Login error:', err)
      if (attempt < 3) {
        console.log(`Viewer room login failed, retrying (${attempt}/3)...`)
        setTimeout(() => handleLogin(attempt + 1), 2000 * attempt)
      } else {
        setIsLogin(false)
      }
    }
  }

  const logoutRoom = (streamID) => {
    return window.zg.logoutRoom(streamID)
  }
  const handleLogout = () => {
    try {
      logoutRoom(streamID)
      setIsLogin(false)
    } catch (err) {
      console.log('Logout error:', err)
    }
  }

  const createZegoExpressEngineOption = () => {
    const zg = new ZegoExpressEngine(appID, server)
    const ver = zg.getVersion() || 0
    setVersion(ver)
    window.zg = zg
    setZg(zg)
    initEvent()
  }

  const handleJoinStream = () => {
    handleLogin()
  }

  // Mute playback if either the viewer chose to mute OR the streamer's mic is off
  useEffect(() => {
    if (window.zg && streamID && playStreamStatus) {
      const shouldMute = isMuted || !micOn
      window.zg.mutePlayStreamAudio(streamID, shouldMute).catch(() => {})
    }
  }, [isMuted, micOn, streamID, playStreamStatus])

  useEffect(() => {
    createZegoExpressEngineOption()
  }, [])

  useEffect(() => {
    if (streamID && userID && userName && token && version !== 0) {
      handleJoinStream()
    }
  }, [version, token, user, userID, userName])

  useEffect(() => {
    if (isLogin && remoteVideoRef?.current && !showStreamEndPopup) {
      handleStartPlayingStream()
    }
  }, [zg, isLogin, remoteVideoRef, showStreamEndPopup])

  useEffect(() => {
    window.addEventListener('beforeunload', (e) => {
      handleLogout()
    })
    return () => {
      handleLogout()
    }
  }, [])

  return {
    version,
    remoteVideoRef,
    remoteStreamRef,
    mirrorVal,
    screenShareVideoRef,
    screenShareActive,
    cameraOn,
    micOn
  }
}

export default useLiveStreamingWindowHook
