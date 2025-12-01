import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { useUtcTime } from '../../pages/AHOriginalsGames/AtomicRouletteGame/game-helper/useUtcTime'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import './homebanner.scss'
import Icon from '../Icon'
import { getAtomicRouletteLobbyListing } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'

const staticItems = [
  {
    id: 'static-1',
    name: 'FranchinoCozZz',
    description: 'Atomic Roulette'
  },
  {
    id: 'static-2',
    name: 'itsMikeDDD',
    description: 'Atomic Roulette'
  },
  {
    id: 'static-3',
    name: 'Riggi & Piros',
    description: 'Atomic Roulette'
  }
]

const HomeBanner = () => {
  const time = useUtcTime()
  const history = useHistory()
  const dispatch = useDispatch()

  const { user } = useSelector((state) => state.user)
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  const handleProtectedRoutes = (currentPath) => {
    if (getAuthToken()) {
      history.push(currentPath)
      return
    }
    const loginModal = new window.bootstrap.Modal(document.getElementById('loginModal'))
    loginModal.show()
  }

  useEffect(() =>
    dispatch(getAtomicRouletteLobbyListing({ filterBy: 'atoz' })), [])

  // Lobby Listing with fallbacks
  const lobby = atomicRouletteRunningRounds?.data?.lobbyListing || []
  const special = atomicRouletteRunningRounds?.data?.liveChanceSpecial || []

  // Combine fallbacks in priority order
  const combinedFallback = [...special, ...staticItems]

  // First 3 slots
  let firstThree = []

  if (lobby.length >= 3) {
    firstThree = lobby.slice(0, 3)
  } else {
    const needed = 3 - lobby.length
    firstThree = [
      ...lobby,
      ...combinedFallback.slice(0, needed)
    ]
  }

  // Remaining items after YOU card
  let remaining = []

  if (lobby.length > 3) {
  // real lobby extra
    remaining = lobby.slice(3)
  } else {
  // use fallback: special first, then static
    remaining = combinedFallback.slice(3 - lobby.length)
  }

  return (
    <section>
      <div className='banner-wrapper'>
        <img src='/assets/images/crash-game/currency.png' alt='' className='currency' />
        <img src='/assets/images/crash-game/circle-1.png' alt='' className='circle-1' />
        <div className='box box-one'>
          <p>Featured</p>
          <h2> <span>LIVE</span> Atomic Roulette</h2>
          <p>Live Player Auto-Roulette synced to the Atomic Clock.</p>
          <button
            onClick={() => handleProtectedRoutes(ROUTE_PATHS.LOBBY_STREAMS_LIST)}
          >
            Play Now
          </button>
          <img src='/assets/images/crash-game/modal.png' alt='Modal' className='modal-img' />
          <img src='/assets/images/crash-game/circle.png' alt='circle' className='circle' />
          <div className='timer'>
            <Icon name='timer' />
            <span>{`00:00:${timeLeft < 10 ? `0${timeLeft}` : timeLeft}`}</span>
          </div>
        </div>

        <div className='box box-two'>
          <img src='/assets/images/crash-game/coin.png' alt='coin' className='coin' />
          <img src='/assets/images/crash-game/currency-1.png' alt='' className='currency-1' />
          <img src='/assets/images/crash-game/currency-1.png' alt='' className='currency-2' />
          <img src='/assets/images/crash-game/currency-1.png' alt='' className='currency-3' />
          <div className='all-btn'>
            <p>Live now</p>
            <button
              onClick={() => handleProtectedRoutes(ROUTE_PATHS.LOBBY_STREAMS_LIST)}
            >View all
            </button>
          </div>
          {/* <div className='slider'>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>FranchinoCozZz</p>
              <p>Atomic Roulette</p>
            </div>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>itsMikeDDD</p>
              <p>Atomic Roulette</p>
            </div>
            <div className='item d-none d-sm-flex'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>Riggi & Piros</p>
              <p>Atomic Roulette</p>
            </div>
            <div
              className='item cursor-pointer'
              onClick={() => handleProtectedRoutes(`/casino/game/atomic-roulette/host-stream-lobby/${user?.id}`)}
            >
              <div className='img-box red'>[ YOU ]</div>
              <p>Play live & earn</p>
            </div>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>Riggi & Piros</p>
              <p>Atomic Roulette</p>
            </div>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>Riggi & Piros</p>
              <p>Atomic Roulette</p>
            </div>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>Riggi & Piros</p>
              <p>Atomic Roulette</p>
            </div>
            <div className='item'>
              <div className='img-box'>
                <img src='/assets/images/crash-game/user.png' alt='' />
              </div>
              <p>Riggi & Piros</p>
              <p>Atomic Roulette</p>
            </div>
          </div> */}
          <div className='slider'>

            {/* FIRST 3 SLOTS */}
            {firstThree.map((data, idx) => (
              <div
                key={`f-${data.id}-${idx}`}
                className='item'
                onClick={() =>
                  !String(data.id).startsWith('static') &&
        history.push(`/casino/game/atomic-roulette/join-stream/${data.userId}/${data.meetingId}`, data)}
              >
                <div className='img-box'>
                  <img src='/assets/images/crash-game/user.png' alt='' />
                </div>
                <p>{data.name || 'Unknown Stream'}</p>
                <p>{data.description || 'Atomic Roulette'}</p>
              </div>
            ))}

            {/* YOU CARD */}
            <div
              className='item cursor-pointer'
              onClick={() =>
                handleProtectedRoutes(
        `/casino/game/atomic-roulette/host-stream-lobby/${user?.id}`
                )}
            >
              <div className='img-box red'>[ YOU ]</div>
              <p>Play live & earn</p>
            </div>

            {/* REMAINING STREAMS */}
            {remaining.map((data, idx) => (
              <div
                key={`r-${data.id}-${idx}`}
                className='item'
                onClick={() =>
                  !String(data.id).startsWith('static') &&
        history.push(`/casino/game/atomic-roulette/join-stream/${data.userId}/${data.meetingId}`, data)}
              >
                <div className='img-box'>
                  <img src='/assets/images/crash-game/user.png' alt='' />
                </div>
                <p>{data.name || 'Unknown Stream'}</p>
                <p>{data.description || 'Atomic Roulette'}</p>
              </div>
            ))}

          </div>

        </div>

        <div className='box box-three'>
          <div>
            <Icon name='creator-icon' />
            <span> CREATOR LED EXPERIENCES </span>
          </div>
          <div>
            <Icon name='no-purchase' />
            <span>NO PURCHASE NECESSARY</span>
          </div>
          <div>
            <Icon name='win-money-icon' />
            <span>WIN REAL MONEY PRIZES</span>
          </div>
          <div>
            <Icon name='hammer-icon' />
            <span> 100% PROVABLY FAIR GAMING </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeBanner
