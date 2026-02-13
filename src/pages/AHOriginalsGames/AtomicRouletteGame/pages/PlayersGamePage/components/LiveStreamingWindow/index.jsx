
import { useEffect, useRef } from 'react'
import useLiveStreamingWindowHook from '../../hooks/useLiveStreamingWindowHook'
import './liveStreamingWindow.scss'

const LiveStreamingWindow = ({ mp4Setting, playerWins, gameVolume }) => {
  const videoRef = useRef(null)
  const { version, remoteVideoRef, mirrorVal, handleMuteUnMute } = useLiveStreamingWindowHook()
  const mp4StreamUrl = mp4Setting?.mp4url
  // const s3BucketLocation = process.env.REACT_APP_S3_BUCKET_LOCATION
  const cloudFrontUrl = process.env.REACT_APP_CLOUD_FRONT_URL

  useEffect(() => {
    const syncVideo = () => {
      if (videoRef.current && mp4Setting?.startedAt && mp4StreamUrl) {
        const createdTime = new Date(mp4Setting?.startedAt)
        const now = new Date()
        const elapsedSeconds = Math.floor((now - createdTime) / 1000)

        const video = videoRef.current

        // Ensure metadata is loaded before accessing duration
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
          // Metadata already loaded
          handleLoadedMetadata()
        } else {
          // Wait until metadata is available
          video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true })
        }
      }
    }

    syncVideo()
  }, [mp4Setting?.startedAt, mp4StreamUrl])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = gameVolume
      videoRef.current.muted = gameVolume === 0
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.volume = gameVolume
      remoteVideoRef.current.muted = gameVolume === 0
    }

    handleMuteUnMute(gameVolume === 0)
  }, [gameVolume])

  return (
    <div id='view-stream' className={`preview-content w-100 h-100 ${playerWins?.win ? 'border-glow' : ''} `}>
      {/* <div className='mute-icon'>
        {!muteStream
          ? <MusicMuteIcon onClick={handleMuteUnMute} />
          : <MusicUnmuteIcon onClick={handleMuteUnMute} />}
      </div> */}

      {/* {!playStreamStatus && !isThisMp4Stream && (
        <div className='host-image position-absolute d-flex h-100 w-100 justify-content-center align-items-center'>
          <img src='/assets/images/casino/profile-img.png' alt='profile img' />
        </div>
      )} */}

      {mp4Setting?.isMp4 && mp4StreamUrl &&
        <>
          {/* Add content for MP4 stream here */}
          <div className='d-flex justify-content-center align-items-center h-100'>
            <video
              id='player-mp4-view'
              preload='auto'
              className='mp4-video'
              ref={videoRef}
              // src={mp4StreamUrl.replace(s3BucketLocation, cloudFrontUrl) + '.mp4'}
              src={cloudFrontUrl + mp4StreamUrl.split('/input')[1] + '.mp4'}
              width='100%'
              height='100%'
              style={{ border: 'none', objectFit: 'cover' }}
              autoPlay
              loop
              playsInline
              onPlay={() => document.querySelector('.mp4-video-loader').classList.add('d-none')}
            />
            <div className='mp4-video-loader position-absolute d-flex justify-content-center align-items-center'>
              <div className='spinner-border text-primary' role='status'>
                <span className='visually-hidden'>Loading...</span>
              </div>
            </div>
          </div>

        </>}

      {version !== 0 && !mp4Setting?.isMp4 && (
        <div
          ref={remoteVideoRef}
          id='streaming-div'
          autoPlay
          playsInline
          className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''}`}
          style={{ height: '100%', transform: 'scaleX(-1)' }}
        />
      )}
    </div>
  )
}

export default LiveStreamingWindow
