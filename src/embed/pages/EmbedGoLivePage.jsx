import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { generateStreamId } from '../../pages/AHOriginalsGames/AtomicRouletteGame/utils/constants'
import { fetchZegoCloudToken, hostPublishStream } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import { fetchGuestZegoToken, guestPublishStream } from '../redux/embed.thunks'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { setDefaultBetDetailsForStreamer, setIsThisFirstStream, setNumberOfFreeSpins } from '../../pages/AHOriginalsGames/AtomicRouletteGame/utils/sessionStorage'
import useEmbedNavigationGuard from '../hooks/useEmbedNavigationGuard'

const EmbedGoLivePage = () => {
  const history = useHistory()
  const dispatch = useDispatch()
  const videoPreviewRef = useRef(null)
  const zegoStreamRef = useRef(null)

  const { user } = useSelector((state) => state.user)
  const { isGuestMode, guestId, guestUsername } = useSelector((state) => state?.embed)

  const [lobbyName, setLobbyName] = useState('')
  const [lobbyNameError, setLobbyNameError] = useState('')
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [isPublishing, setIsPublishing] = useState(false)
  const [, setZg] = useState(null)

  useEmbedNavigationGuard()

  // Initialize Zego engine and fetch token
  useEffect(() => {
    const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
    const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL

    if (appID && server) {
      const engine = new ZegoExpressEngine(appID, server)
      engine.setLogConfig({ logLevel: 'disable' })
      window.zg = engine
      setZg(engine)
    }

    // Fetch Zego token
    if (isGuestMode && guestId) {
      dispatch(fetchGuestZegoToken({ guestId }))
    } else if (getAuthToken()) {
      dispatch(fetchZegoCloudToken())
    }

    return () => {
      // Clean up preview stream
      if (zegoStreamRef.current) {
        try {
          zegoStreamRef.current.getTracks().forEach(t => t.stop())
        } catch (e) {}
        zegoStreamRef.current = null
      }
      // Don't destroy engine here — StreamerGamePage will take over
    }
  }, [])

  // Start camera preview on mount (uses plain getUserMedia, no Zego needed)
  useEffect(() => {
    const startPreview = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        })
        zegoStreamRef.current = stream
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream
        }
      } catch (err) {
        console.error('Camera access denied:', err)
      }
    }
    startPreview()
  }, [])

  // Toggle camera preview
  useEffect(() => {
    if (zegoStreamRef.current) {
      zegoStreamRef.current.getVideoTracks().forEach(t => { t.enabled = cameraOn })
    }
  }, [cameraOn])

  // Toggle mic preview
  useEffect(() => {
    if (zegoStreamRef.current) {
      zegoStreamRef.current.getAudioTracks().forEach(t => { t.enabled = micOn })
    }
  }, [micOn])

  const handleGoLive = async () => {
    if (!lobbyName.trim()) {
      setLobbyNameError('Please enter a lobby name')
      return
    }
    if (lobbyName.length > 20) {
      setLobbyNameError('Lobby name must be 20 characters or less')
      return
    }

    setIsPublishing(true)
    const meetingId = generateStreamId()

    try {
      if (isGuestMode) {
        // Guest publish flow
        await dispatch(guestPublishStream({
          guestId,
          guestUsername: guestUsername || guestId,
          meetingId,
          name: lobbyName.trim()
        })).unwrap()
      } else {
        // JWT user publish flow
        await dispatch(hostPublishStream({
          userId: +user?.id,
          meetingId,
          name: lobbyName.trim(),
          entryFees: '0',
          ratingId: 'G',
          isCreatorMode: false
        })).unwrap()
      }

      // Stop preview stream before navigating
      if (zegoStreamRef.current) {
        zegoStreamRef.current.getTracks().forEach(t => t.stop())
        zegoStreamRef.current = null
      }

      // Save settings for the streamer hooks
      const defaultSettings = {
        micOn,
        cameraOn,
        lobbyName: lobbyName.trim()
      }
      setDefaultBetDetailsForStreamer(defaultSettings)
      setIsThisFirstStream(true)
      setNumberOfFreeSpins(0)

      // Navigate to host page
      history.push({
        pathname: `/embed/host/${meetingId}`,
        state: {
          micOn,
          cameraOn,
          isPublishStream: true
        }
      })
    } catch (error) {
      console.error('Failed to go live:', error)
      setIsPublishing(false)
    }
  }

  const handleBack = () => {
    history.push('/embed/streams')
  }

  return (
    <section className='lobby-section'>
      <div className='roulette-wrapper'>
        <div className='d-flex align-items-center pt-4 pb-3 gap-3'>
          <button
            onClick={handleBack}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '4px 8px'
            }}
          >
            &larr;
          </button>
          <h2 className='live-now p-0 m-0'>Go Live</h2>
        </div>

        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          {/* Webcam Preview */}
          <div style={{
            width: '100%',
            aspectRatio: '16/9',
            borderRadius: '12px',
            overflow: 'hidden',
            background: '#111',
            marginBottom: '20px',
            position: 'relative'
          }}
          >
            <video
              ref={videoPreviewRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)',
                display: cameraOn ? 'block' : 'none'
              }}
            />
            {!cameraOn && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#666'
              }}
              >
                Camera Off
              </div>
            )}
          </div>

          {/* Mic & Camera Toggles */}
          <div className='d-flex gap-3 mb-3 justify-content-center'>
            <button
              onClick={() => setMicOn(!micOn)}
              style={{
                background: micOn ? '#00e0ea' : '#333',
                color: micOn ? '#000' : '#ccc',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px'
              }}
            >
              {micOn ? 'Mic On' : 'Mic Off'}
            </button>
            <button
              onClick={() => setCameraOn(!cameraOn)}
              style={{
                background: cameraOn ? '#00e0ea' : '#333',
                color: cameraOn ? '#000' : '#ccc',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px'
              }}
            >
              {cameraOn ? 'Camera On' : 'Camera Off'}
            </button>
          </div>

          {/* Lobby Name */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              color: '#aaa',
              fontSize: '14px'
            }}
            >
              Lobby Name
            </label>
            <input
              type='text'
              value={lobbyName}
              onChange={(e) => {
                setLobbyName(e.target.value)
                if (lobbyNameError) setLobbyNameError('')
              }}
              maxLength={20}
              placeholder='Enter lobby name'
              style={{
                width: '100%',
                background: '#1e1e28',
                border: lobbyNameError ? '1px solid #e14664' : '1px solid #333',
                borderRadius: '8px',
                color: '#fff',
                padding: '12px 16px',
                fontSize: '14px',
                outline: 'none'
              }}
            />
            {lobbyNameError && (
              <p style={{ color: '#e14664', fontSize: '12px', marginTop: '4px' }}>
                {lobbyNameError}
              </p>
            )}
            <p style={{ color: '#666', fontSize: '12px', marginTop: '4px', textAlign: 'right' }}>
              {lobbyName.length}/20
            </p>
          </div>

          {/* Go Live Button */}
          <button
            onClick={handleGoLive}
            disabled={isPublishing}
            style={{
              width: '100%',
              background: isPublishing ? '#555' : '#e14664',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              fontSize: '16px',
              fontWeight: 700,
              cursor: isPublishing ? 'not-allowed' : 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
          >
            {isPublishing ? 'Going Live...' : 'Go Live'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default EmbedGoLivePage
