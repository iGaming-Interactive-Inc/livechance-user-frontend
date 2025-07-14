import { useRef, useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'
import { getZegoCloudToken } from '../../../../../../utils/common-services/cookie.services'
import { getLiveStreamingId } from '../../../../../../utils/common-functions'

const useLiveStreamingWindowHook = () => {
  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
  const { user } = useSelector(state => state?.user)

  const userID = user?.id
  const userName = user?.userName
  const roomID = getLiveStreamingId()
  const token = getZegoCloudToken()
  const streamID = getLiveStreamingId()
  const mirrorVal = 'false'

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

  // Initializing all the necessary variables
  const initEvent = () => {
    window.zg.on('playerStateUpdate', (result) => {
      if (result.state === 'PLAYING') {
        setPlayInfoStreamID(result.streamID)
      } else if (result.state === 'PLAYING') {
        setPlayInfoStreamID('')
      }
    })
    window.zg.on('roomStreamUpdate', async (roomId, updateType, streamList, extendedData) => {
      if (updateType === 'ADD') {
        // Handle new streams being added
        setShowStreamEndPopup(false)
      } else if (updateType === 'DELETE') {
        // Handle streams being deleted
        setShowStreamEndPopup(true)
        window.zg.stopPlayingStream(roomID)
      }
    })
    window.zg.on('roomStateUpdate', (roomID, state, errorCode, extendedData) => {
      if (state === 'CONNECTED') {
        setConnectStatus('CONNECTED')
      } else if (state === 'DISCONNECTED') {
        setConnectStatus('DISCONNECTED')
      }
      if (errorCode) {
        console.log('✌️extendedData --->', extendedData)
        console.log('✌️errorCode --->', errorCode)
      }
    })
  }

  const loginRoom = async () => {
    return window.zg.loginRoom(roomID, token, { userID: userID, userName: userName }, { userUpdate: true })
  }

  const handleLogin = async () => {
    try {
      await loginRoom(roomID, userID, userName, token)
      setIsLogin(true)
    } catch (err) {
      console.log('✌️err --->', err)
      setIsLogin(false)
    }
  }

  const logoutRoom = (roomID) => {
    return window.zg.logoutRoom(roomID)
  }
  const handleLogout = () => {
    try {
      logoutRoom(roomID)
      setIsLogin(false)
    } catch (err) {
      console.log('✌️err --->', err)
    }
  }

  // Playing Live Stream Code
  const startPlayingStream = async (streamId, options = {}) => {
    try {
      const remoteStream = await window.zg.startPlayingStream(streamId, options)

      // if (zg.getVersion() < '2.17.0') {
      //   remoteVideoRef.current.srcObject = remoteStream
      // } else {
      const remoteView = window.zg.createRemoteStreamView(remoteStream)
      remoteView.play(remoteVideoRef.current, { objectFit: 'cover' })
      // }
      // setRemoteStream(remoteStream)
      return true
    } catch (err) {
      console.log('✌️err --->', err)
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
    setVersion(zg.getVersion() || 0)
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
    if (roomID && userID && userName && token && version !== 0) {
      handleJoinStream()
    }
  }, [version])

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
  //       console.log('✌️error --->', error)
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
