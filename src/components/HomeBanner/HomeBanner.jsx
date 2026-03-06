import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import './homebanner.scss'
import StreamerCard from './StreamerCard'
import NoStreamsBanner from '../NoStreamsBanner/NoStreamsBanner'
import StreamsSkeleton from '../Skeleton/StreamsSkeleton'

const HomeBanner = () => {
  const { t } = useTranslation('home')
  const history = useHistory()

  const { user } = useSelector((state) => state.user)
  const { atomicRouletteRunningRounds, atomicRouletteRunningRoundsLoading } = useSelector((state) => state.atomicRouletteGame)

  const handleProtectedRoutes = (currentPath) => {
    if (getAuthToken()) {
      history.push(currentPath)
      return
    }
    const loginModal = new window.bootstrap.Modal(document.getElementById('loginModal'))
    loginModal.show()
  }

  // Lobby Listing
  const lobby = atomicRouletteRunningRounds?.data?.lobbyListing || []
  const special = atomicRouletteRunningRounds?.data?.liveChanceSpecial || []
  const allStreams = [...lobby, ...special]

  if (atomicRouletteRunningRoundsLoading) {
    return <StreamsSkeleton />
  }

  return (
    <div id='home-page-streamers' className='home-banner-container'>
      <div className='banner-header'>
        <div className='header-left'>
          <div className='title-wrap'>
            <img src='/assets/images/live-icon.svg' alt='Live' className='live-icon' />
            <h3>{t('homeBanner.title')}</h3>
          </div>
          <button
            className='view-all-btn'
            onClick={() => handleProtectedRoutes(ROUTE_PATHS.LOBBY_STREAMS_LIST)}
          >
            {t('homeBanner.viewAll')}
          </button>
        </div>
        <button
          className='play-live-btn'
          onClick={() => handleProtectedRoutes(`/go-live/${user?.id}`)}
        >
          <img src='/assets/images/live-icon.svg' alt='Live' className='btn-icon' />
          {t('homeBanner.playLive')}
        </button>
      </div>
      {allStreams.length > 0
        ? (
          <div className='streams-slider'>
            {allStreams.map((data, idx) => (
              <StreamerCard key={`${data.id}-${idx}`} data={data} />
            ))}
          </div>
          )
        : <NoStreamsBanner onClick={() => handleProtectedRoutes(`/go-live/${user?.id}`)} />}
    </div>
  )
}

export default HomeBanner
