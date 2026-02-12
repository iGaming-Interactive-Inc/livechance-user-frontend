import { useRef, useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { getLiveStreamingId } from '../../../utils/common-functions'
import { fetchZegoCloudToken } from '../../../redux/thunk/atomicRouletteGame'

const useLiveStreamingWindowHook = () => {
  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const { user } = useSelector(state => state?.user)

  const userID = user?.id
  const userName = user?.userName
  const token = getZegoCloudToken()
  const streamID = getLiveStreamingId()
  const mirrorVal = 'false'
  const dispatch = useDispatch()

  const remoteVideoRef = useRef(null)

  const [zg, setZg] = useState(null)
  // const [remoteStream, setRemoteStream] = useState(null)
  const [isLogin, setIsLogin] = useState(false)
  const [playStreamStatus, setPlayStreamStatus] = useState(false)
  const [version, setVersion] = useState(0.00)
  const [showStreamEndPopup, setShowStreamEndPopup] = useState(false)
  const [, setConnectStatus] = useState('DISCONNECTED')
  const [, setPlayInfoStreamID] = useState('')
  const [muteStream, setMuteStream] = useState(false)

  useEffect(() => {
    if (!token) {
      dispatch(fetchZegoCloudToken())
    }
  }, [])

  // Initializing all the necessary variables
  const initEvent = () => {
    window.zg.on('playerStateUpdate', (result) => {
      if (result.state === 'PLAYING') {
        setPlayInfoStreamID(result.streamID)
      } else if (result.state !== 'PLAYING') {
        setPlayInfoStreamID('')
      }
    })
    window.zg.on('roomStreamUpdate', async (streamID, updateType, streamList, extendedData) => {
      if (updateType === 'ADD') {
        // Handle new streams being added
        setShowStreamEndPopup(false)
      } else if (updateType === 'DELETE') {
        // Handle streams being deleted
        setShowStreamEndPopup(true)
        window.zg.stopPlayingStream(streamID)
      }
    })
    window.zg.on('roomStateUpdate', (streamID, state, errorCode, extendedData) => {
      if (state === 'CONNECTED') {
        setConnectStatus('CONNECTED')
      } else if (state === 'DISCONNECTED') {
        setConnectStatus('DISCONNECTED')
      }
      if (errorCode) {
        console.log('📷extendedData --->', extendedData)
        console.log('❌errorCode --->', errorCode)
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
      console.log('❌err --->', err)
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
      console.log('❌err --->', err)
    }
  }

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
    // Stop watching after 5 seconds
    setTimeout(() => observer.disconnect(), 5000)
  }

  // Playing Live Stream Code
  const startPlayingStream = async (streamID, options = {}) => {
    try {
      const remoteStream = await window.zg.startPlayingStream(streamID, options)
      const remoteView = window.zg.createRemoteStreamView(remoteStream)

      // Start watching for autoplay dialog
      setupAutoResumeWatcher()

      // Try to play with autoplay dialog disabled
      try {
        await remoteView.play(remoteVideoRef.current, {
          enableAutoplayDialog: false,
          muted: false
        })
      } catch (playError) {
        console.log('First play attempt failed, retrying muted:', playError)
        // Fallback: play muted if unmuted fails
        await remoteView.play(remoteVideoRef.current, {
          enableAutoplayDialog: false,
          muted: true
        })
        // Try to unmute after a short delay
        setTimeout(() => {
          window.zg.mutePlayStreamAudio(streamID, false)
        }, 500)
      }

      return true
    } catch (err) {
      console.log('❌err --->', err)
      return false
    }
  }

  const handleStartPlayingStream = async () => {
    const stream = await startPlayingStream(streamID)
    if (stream) {
      setPlayStreamStatus(stream)
    }
  }

  // This will set up the environment with the zego cloud server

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

  const toggleMuteAudioStream = (streamID, mute) => {
    window.zg.mutePlayStreamAudio(streamID, mute).then(() => {
      console.log(`Audio stream ${mute ? 'muted' : 'unmuted'} successfully`)
    }).catch(error => {
      console.error('Failed to mute/unmute audio stream:', error)
    })
  }

  const handleMuteUnMute = () => {
    setMuteStream(!muteStream)
    toggleMuteAudioStream(streamID, !muteStream)
  }

  useEffect(() => {
    createZegoExpressEngineOption()
  }, [])

  useEffect(() => {
    if (streamID && userID && userName && token && version !== 0) {
      handleJoinStream()
    }
  }, [version, token, user, userID, userName])

  useEffect(() => {
    if (isLogin && remoteVideoRef?.current) {
      handleStartPlayingStream()
    }
  }, [zg, isLogin, remoteVideoRef])

  useEffect(() => {
    window.addEventListener('beforeunload', (e) => {
      handleLogout()
    })
    return () => {
      handleLogout()
    }
  }, [])

  // useEffect(() => {
  //   if (zg && streamID) {
  //     // Mute or unmute the audio based on the isMuted state
  //     zg.mutePlayStreamAudio(streamID, muteStream).then(() => {
  //       console.log(`✌️Audio for stream ${streamID} ${muteStream ? 'muted' : 'unmuted'}`)
  //     }).catch((error) => {
  //       console.log('❌error --->', error)
  //       console.error('✌️Failed to mute/unmute audio:', streamID, muteStream)
  //     })
  //   }
  // }, [zg, streamID, muteStream])

  return {
    version,
    remoteVideoRef,
    mirrorVal,
    showStreamEndPopup,
    setShowStreamEndPopup,
    playStreamStatus,
    muteStream,
    setMuteStream,
    handleMuteUnMute
  }
}

export default useLiveStreamingWindowHook
