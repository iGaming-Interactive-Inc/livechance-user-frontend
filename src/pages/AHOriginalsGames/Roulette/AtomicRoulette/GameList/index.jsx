import React, { useEffect } from 'react'
import { useHistory } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import './game-list.scss'
import Loader from '../../../../../components/Loader'
// import { ImageIcon } from '../../../../../icons'
import { getLiveStreamingListing } from '../../../../../redux-store/redux/thunk/Games/atomicRouletteGame'
import { openWarningToaster } from '../../../../../utils/common-services/toaster.services'
import { removeStreamingDetails } from '../../../../../utils/common-services/cookie.services'

const LiveStreamingListing = () => {
  const history = useHistory()
  const dispatch = useDispatch()
  const { liveStreamingListing, liveStreamingListingLoading } = useSelector((state) => state.atomicRouletteGame)

  const handleJoinLiveGame = (item) => {
    if (item?.liveStreams) {
      if (item?.liveStreams[0]?.defaultStreamUrl) {
        window.sessionStorage.setItem('ATOMIC_ROULETTE_DEFAULT_STREAM_URL', JSON.stringify(item?.liveStreams[0]?.defaultStreamUrl))
        window.sessionStorage.setItem('ATOMIC_ROULETTE_IS_STREAM', true)
      }
      history.push(`/casino/game/atomic-roulette/${item?.id}/${item?.liveStreams[0]?.meetingId}/game`)
    } else {
      openWarningToaster({ message: 'Enter a valid client seed alphanumeric string' })
    }
  }

  useEffect(() => {
    dispatch(getLiveStreamingListing())
    removeStreamingDetails()
  }, [])

  return (
    <main className='main-section'>
      <section className='live-now-section d-flex justify-content-center flex-column'>
        <h1 className='heading-text'>Live Now</h1>

        <div className='live-cards-grid'>
          {!liveStreamingListingLoading
            ? (
                liveStreamingListing && liveStreamingListing?.result?.map((item) => {
                  if (item?.isLiveStreamingActive === false) return null
                  return (
                    <div
                      className='live-card' key={item?.id}
                      onClick={() => handleJoinLiveGame(item)}
                    >
                      <div
                        className='live-card-body'
                      >
                        {/* <span className='img-icon-box'> */}
                        {/* <ImageIcon /> */}
                        <img src='/assets/images/stock-images/LiveListingBanner.png' className='img-fluid w-100' alt='Live Now Icon' />
                        {/* </span> */}
                      </div>
                      <span className='user-name'>{item?.liveStreams[0]?.name && item?.liveStreams[0]?.defaultStreamUrl ? item?.liveStreams[0]?.name : item?.userName}</span>
                    </div>
                  )
                }))
            : (
              <Loader />
              )}
        </div>
      </section>
    </main>
  )
}

export default LiveStreamingListing
