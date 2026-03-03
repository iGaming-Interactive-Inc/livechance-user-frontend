
import { useEffect, useRef } from 'react'
import useLiveStreamingWindowHook from '../../hooks/useLiveStreamingWindowHook'
import AudioVisualizer from './AudioVisualizer'
import './liveStreamingWindow.scss'

const LiveStreamingWindow = ({ mp4Setting, playerWins, isMuted, propMeetingId, screenShareVideoRef, onScreenShareStatusChange, onCameraStatusChange, externalStreamRef }) => {
  const videoRef = useRef(null)
  const { version, remoteVideoRef, remoteStreamRef, mirrorVal, screenShareActive, cameraOn } = useLiveStreamingWindowHook({ isMuted, propMeetingId, screenShareVideoRef })

  useEffect(() => {
    onScreenShareStatusChange?.(screenShareActive)
  }, [screenShareActive])

  useEffect(() => {
    onCameraStatusChange?.(cameraOn)
  }, [cameraOn])

  useEffect(() => {
    if (externalStreamRef) externalStreamRef.current = remoteStreamRef.current
  }, [remoteStreamRef.current])
  const mp4StreamUrl = mp4Setting?.mp4url
  const cloudFrontUrl = process.env.REACT_APP_CLOUD_FRONT_URL

  useEffect(() => {
    const syncVideo = () => {
      if (videoRef.current && mp4Setting?.startedAt && mp4StreamUrl) {
        const createdTime = new Date(mp4Setting?.startedAt)
        const now = new Date()
        const elapsedSeconds = Math.floor((now - createdTime) / 1000)

        const video = videoRef.current

        const handleLoadedMetadata = () => {
          const duration = video.duration

          if (!isNaN(duration) && duration > 0) {
            const syncedTime = elapsedSeconds % duration
            video.currentTime = syncedTime

            video.play().catch(err => {
              console.warn('Auto-play may be blocked by browser:', err)
            })
          }
        }

        if (video.readyState >= 1) {
          handleLoadedMetadata()
        } else {
          video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true })
        }
      }
    }

    syncVideo()
  }, [mp4Setting?.startedAt, mp4StreamUrl])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted
    }
  }, [isMuted])

  return (
    <div id='view-stream' className={`preview-content w-100 h-100 ${playerWins?.win ? 'border-glow' : ''} `}>
      {mp4Setting?.isMp4 && mp4StreamUrl &&
        <>
          <div className='d-flex justify-content-center align-items-center h-100'>
            <video
              id='player-mp4-view'
              preload='auto'
              className='mp4-video'
              ref={videoRef}
              src={cloudFrontUrl + mp4StreamUrl.split('/input')[1] + '.mp4'}
              width='100%'
              height='100%'
              style={{ border: 'none', objectFit: 'cover' }}
              autoPlay
              loop
              playsInline
              onPlay={() => document.querySelector('.mp4-video-loader').classList.add('d-none')}
              muted
            />
            <div className='mp4-video-loader position-absolute d-flex justify-content-center align-items-center'>
              <div className='spinner-border text-primary' role='status'>
                <span className='visually-hidden'>Loading...</span>
              </div>
            </div>
          </div>
        </>}

      {version !== 0 && !mp4Setting?.isMp4 && (
        <>
          <div
            ref={remoteVideoRef}
            id='streaming-div'
            autoPlay
            playsInline
            muted
            className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''}`}
            style={{ height: '100%', transform: 'scaleX(-1)', display: cameraOn ? 'block' : 'none' }}
          />
          {!cameraOn && (
            <div className='audio-visualizer-overlay'>
              <AudioVisualizer streamRef={remoteStreamRef} />
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default LiveStreamingWindow
