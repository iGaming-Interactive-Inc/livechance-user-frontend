
import './LiveStreaming.scss'
import React from 'react'

import { MusicMuteIcon, MusicUnmuteIcon } from '../../../../../../../icons'
import useLiveStreamingWindowHook from '../../hooks/useLiveStreamingWindowHook'

const LiveStreamingWindow = ({ playerWins, isThisMp4Stream, mp4Link }) => {
  const { version, remoteVideoRef, mirrorVal, playStreamStatus, muteStream, handleMuteUnMute } = useLiveStreamingWindowHook()
  const s3BucketLocation = 'https://afterhours-dev-active-storage.s3.ap-south-1.amazonaws.com/input'
  const cloudFrontUrl = 'https://dyivnoxgcmoek.cloudfront.net/output'
  return (
    <div id='view Stream' className={`preview-content ${playerWins?.win ? 'border-glow' : ''} `}>
      <div className='mute-icon'>
        {!muteStream
          ? <MusicMuteIcon onClick={handleMuteUnMute} />
          : <MusicUnmuteIcon onClick={handleMuteUnMute} />}
      </div>

      {!playStreamStatus && !isThisMp4Stream && (
        <div className='host-image position-absolute d-flex h-100 w-100 justify-content-center align-items-center'>
          <img src='/assets/images/casino/profile-img.png' alt='profile img' />
        </div>
      )}

      {isThisMp4Stream && mp4Link &&
        <>
          {/* Add content for MP4 stream here */}
          <div className='d-flex justify-content-center align-items-center h-100'>
            <video
              preload='auto'
              className='mp4-video'
              src={`${JSON.parse(mp4Link.replace(s3BucketLocation, cloudFrontUrl))}.mp4`}
              width='100%'
              height='100%'
              style={{ border: 'none', objectFit: 'cover' }}
              autoPlay
              loop
              playsInline
              onPlay={() => document.querySelector('.mp4-video-loader').classList.add('d-none')}
              muted={muteStream}
            />
            <div className='mp4-video-loader position-absolute d-flex justify-content-center align-items-center'>
              <div className='spinner-border text-primary' role='status'>
                <span className='visually-hidden'>Loading...</span>
              </div>
            </div>
          </div>

        </>}

      {version !== 0 && !isThisMp4Stream && (
        <div
          ref={remoteVideoRef}
          id='streaming-div'
          autoPlay
          playsInline
          muted
          className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''}`}
          style={{ height: '100%' }}
        />
      )}
    </div>
  )
}

export default LiveStreamingWindow
