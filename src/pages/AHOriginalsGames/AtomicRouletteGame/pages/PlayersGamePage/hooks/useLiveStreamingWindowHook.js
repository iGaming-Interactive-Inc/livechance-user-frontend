import { useRef, useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { getLiveStreamingId } from '../../../utils/common-functions'
import { fetchZegoCloudToken } from '../../../redux/thunk/atomicRouletteGame'

const useLiveStreamingWindowHook = ({
  isMuted,
  propMeetingId,
  screenShareVideoRef: externalScreenShareRef,
  tequityWebcamRef: externalTequityWebcamRef
} = {}) => {
  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const { user } = useSelector(state => state?.user)
  const { streamProfile } = useSelector(state => state?.atomicRouletteGame)
  const activeCasinoGame = useSelector(state => state?.betBehind?.casinoGame)
  const screenShareActive = useSelector(state => state?.betBehind?.screenShareActive)

  const userID = user?.id
  const userName = user?.userName
  const token = getZegoCloudToken()
  const streamID = propMeetingId || getLiveStreamingId(streamProfile?.stream?.meetingId)
  const mirrorVal = 'false'
  const dispatch = useDispatch()

  const remoteVideoRef = useRef(null)
  const internalScreenShareRef = useRef(null)
  const internalTequityWebcamRef = useRef(null)
  const screenShareVideoRef = externalScreenShareRef || internalScreenShareRef
  const tequityWebcamRef = externalTequityWebcamRef || internalTequityWebcamRef
  const pendingScreenStreamRef = useRef(null)

  const [zg, setZg] = useState(null)
  const [isLogin, setIsLogin] = useState(false)
  const [playStreamStatus, setPlayStreamStatus] = useState(false)
  const [version, setVersion] = useState(0.00)
  const [showStreamEndPopup, setShowStreamEndPopup] = useState(false)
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

  const handleStartPlayingStream = async () => {
    const stream = await startPlayingStream(streamID)
    if (stream) {
      setPlayStreamStatus(stream)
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
      console.log(`Camera ${status} for stream ${streamID}`)
      if (status === 'OPEN') {
        handleStartPlayingStream()
      } else if (status === 'CLOSE') {
        window.zg.stopPlayingStream(streamID)
      }
    })
    window.zg.on('roomStreamUpdate', async (roomID, updateType, streamList, extendedData) => {
      if (updateType === 'ADD') {
        setShowStreamEndPopup(false)
        // Subscribe to each new stream
        for (const streamInfo of streamList) {
          if (streamInfo.streamID.endsWith('_screen')) {
            // Screen share stream — play into dedicated container
            if (screenShareVideoRef.current) {
              await startPlayingStream(streamInfo.streamID, screenShareVideoRef)
              pendingScreenStreamRef.current = null
            } else {
              // Container not rendered yet (activeCasinoGame not set in Redux)
              // Store for later — useEffect will pick it up when the div renders
              pendingScreenStreamRef.current = streamInfo.streamID
            }
          } else {
            // Main camera stream — in Tequity mode goes to small webcam panel
            await startPlayingStream(streamInfo.streamID, remoteVideoRef)
          }
        }
      } else if (updateType === 'DELETE') {
        for (const streamInfo of streamList) {
          window.zg.stopPlayingStream(streamInfo.streamID)
          // Only show end popup when main stream is deleted, not screen share
          if (!streamInfo.streamID.endsWith('_screen')) {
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

  const handleLogin = async () => {
    try {
      await loginRoom(streamID, userID, userName, token)
      setIsLogin(true)
    } catch (err) {
      console.log('Login error:', err)
      setIsLogin(false)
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

  useEffect(() => {
    if (window.zg && streamID && playStreamStatus && isMuted !== undefined) {
      window.zg.mutePlayStreamAudio(streamID, isMuted).catch(() => {})
    }
  }, [isMuted, streamID, playStreamStatus])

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

  // Play pending screen share stream when the bet-behind container renders
  // This handles the race condition: Zego roomStreamUpdate fires before
  // activeCasinoGame is set in Redux, so screenShareVideoRef.current was null
  useEffect(() => {
    if ((!activeCasinoGame && !screenShareActive) || !pendingScreenStreamRef.current) return

    // Small delay to let React render the <div ref={screenShareVideoRef}> after state change
    const timer = setTimeout(() => {
      if (screenShareVideoRef.current && pendingScreenStreamRef.current) {
        startPlayingStream(pendingScreenStreamRef.current, screenShareVideoRef)
        pendingScreenStreamRef.current = null
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [activeCasinoGame, screenShareActive])

  return {
    version,
    remoteVideoRef,
    mirrorVal,
    screenShareVideoRef,
    tequityWebcamRef
  }
}

export default useLiveStreamingWindowHook
