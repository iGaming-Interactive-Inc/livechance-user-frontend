import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import './homebanner.scss'
import { getAtomicRouletteLobbyListing } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import StreamerCard from './StreamerCard'

const HomeBanner = () => {
  const history = useHistory()
  const dispatch = useDispatch()

  const { user } = useSelector((state) => state.user)
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)

  const handleProtectedRoutes = (currentPath) => {
    if (getAuthToken()) {
      history.push(currentPath)
      return
    }
    const loginModal = new window.bootstrap.Modal(document.getElementById('loginModal'))
    loginModal.show()
  }

  useEffect(() => {
    dispatch(getAtomicRouletteLobbyListing({ filterBy: 'atoz' }))
  }, [dispatch])

  // Lobby Listing
  const lobby = atomicRouletteRunningRounds?.data?.lobbyListing || []
  const special = atomicRouletteRunningRounds?.data?.liveChanceSpecial || []
  const allStreams = [...lobby, ...special]

  return (
    <div id='home-page-streamers' className='home-banner-container'>
      <div className='banner-header'>
        <div className='header-left'>
          <div className='title-wrap'>
            <img src='/assets/images/live-icon.svg' alt='Live' className='live-icon' />
            <h3>Live Streams</h3>
          </div>
          <button
            className='view-all-btn'
            onClick={() => handleProtectedRoutes(ROUTE_PATHS.LOBBY_STREAMS_LIST)}
          >
            View all
          </button>
        </div>
        <button
          className='play-live-btn'
          onClick={() => handleProtectedRoutes(`/casino/game/atomic-roulette/host-stream-lobby/${user?.id}`)}
        >
          <img src='/assets/images/live-icon.svg' alt='Live' className='btn-icon' />
          Play Live
        </button>
      </div>
      <div className='streams-slider'>
        {allStreams.map((data, idx) => (
          <StreamerCard key={`${data.id}-${idx}`} data={data} />
        ))}
      </div>
    </div>
  )
}

export default HomeBanner
