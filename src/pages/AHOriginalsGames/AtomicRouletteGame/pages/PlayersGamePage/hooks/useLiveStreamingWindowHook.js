import { useRef, useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getAuthToken, getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { getLiveStreamingId } from '../../../utils/common-functions'
import { fetchZegoCloudToken } from '../../../redux/thunk/atomicRouletteGame'
import { fetchGuestZegoToken } from '../../../../../../embed/redux/embed.thunks'

const useLiveStreamingWindowHook = ({ isMuted, propMeetingId, screenShareVideoRef: externalScreenShareRef } = {}) => {
  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const { user } = useSelector(state => state?.user)
  const { isGuestMode, guestId, guestUsername } = useSelector(state => state?.embed)
  const { streamProfile } = useSelector(state => state?.atomicRouletteGame)
  const userID = user?.id || (isGuestMode ? guestId : null)
  const userName = user?.userName || (isGuestMode ? guestUsername : null)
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
  const [screenShareMuted, setScreenShareMuted] = useState(false)
  const screenShareStreamIdRef = useRef(null)
  const [cameraOn, setCameraOn] = useState(true)
  const [, setConnectStatus] = useState('DISCONNECTED')
  const [, setPlayInfoStreamID] = useState('')
  const isPlayingRef = useRef(false)
  const remoteViewRef = useRef(null)
  const isMutedRef = useRef(isMuted)

  useEffect(() => {
    if (!token) {
      if (isGuestMode && guestId) {
        dispatch(fetchGuestZegoToken({ guestId }))
      } else if (!isGuestMode && getAuthToken()) {
        dispatch(fetchZegoCloudToken())
      }
    }
  }, [isGuestMode, guestId])

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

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
    // Prevent duplicate plays for the main camera stream (roomStreamUpdate and
    // handleStartPlayingStream can both fire after login)
    if (targetRef === remoteVideoRef) {
      if (isPlayingRef.current) return true
      isPlayingRef.current = true
    }
    try {
      const remoteStream = await window.zg.startPlayingStream(targetStreamID)
      // Save main camera stream for audio visualizer
      if (targetRef === remoteVideoRef) {
        remoteStreamRef.current = remoteStream
      }
      const remoteView = window.zg.createRemoteStreamView(remoteStream)
      if (targetRef === remoteVideoRef) {
        remoteViewRef.current = remoteView
      }

      setupAutoResumeWatcher()

      await remoteView.play(targetRef.current, {
        enableAutoplayDialog: false,
        muted: isMuted
      })

      return true
    } catch (err) {
      console.log('Play stream error:', err)
      if (targetRef === remoteVideoRef) isPlayingRef.current = false
      return false
    }
  }

  // Callback ref: re-attach the Zego remote view when the DOM container changes
  // (e.g. layout switch between alternate and AR layout)
  const videoContainerRef = useCallback((node) => {
    remoteVideoRef.current = node
    if (node && remoteViewRef.current) {
      remoteViewRef.current.play(node, {
        enableAutoplayDialog: false,
        muted: isMutedRef.current
      })
    }
  }, [])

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
      console.log(`Camera ${status} for stream ${streamID}`)
      setCameraOn(status === 'OPEN')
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
            screenShareStreamIdRef.current = streamInfo.streamID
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
            screenShareStreamIdRef.current = null
            setScreenShareActive(false)
          } else {
            isPlayingRef.current = false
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

  useEffect(() => {
    if (window.zg && streamID && playStreamStatus && isMuted !== undefined) {
      window.zg.mutePlayStreamAudio(streamID, isMuted).catch(() => {})
      // Also unmute the underlying <video> element that Zego creates inside the div,
      // in case the browser's autoplay policy muted it at the element level.
      const videoEl = remoteVideoRef.current?.querySelector('video')
      if (videoEl) videoEl.muted = isMuted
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

  // Fix autoplay block: browser may pause unmuted video on refresh (no gesture).
  // Poll until the video is playing; retry as muted then restore audio preference.
  useEffect(() => {
    if (!isLogin) return
    const check = setInterval(() => {
      const videoEl = remoteVideoRef.current?.querySelector('video')
      if (videoEl && !videoEl.paused) {
        clearInterval(check)
        return
      }
      if (videoEl && videoEl.paused && videoEl.readyState >= 2) {
        videoEl.muted = true
        videoEl.play().then(() => {
          if (!isMutedRef.current) videoEl.muted = false
        }).catch(() => {})
      }
    }, 300)
    return () => clearInterval(check)
  }, [isLogin])

  useEffect(() => {
    window.addEventListener('beforeunload', (e) => {
      handleLogout()
    })
    return () => {
      handleLogout()
    }
  }, [])

  const toggleScreenShareMute = () => {
    const id = screenShareStreamIdRef.current
    if (id && window.zg) {
      const next = !screenShareMuted
      window.zg.mutePlayStreamAudio(id, next).catch(() => {})
      setScreenShareMuted(next)
    }
  }

  return {
    version,
    videoContainerRef,
    remoteStreamRef,
    mirrorVal,
    screenShareVideoRef,
    screenShareActive,
    screenShareMuted,
    toggleScreenShareMute,
    cameraOn
  }
}

export default useLiveStreamingWindowHook
