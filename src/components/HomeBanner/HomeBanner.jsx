import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { useUtcTime } from '../../pages/AHOriginalsGames/AtomicRouletteGame/game-helper/useUtcTime'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import './homebanner.scss'
import Icon from '../Icon'
import { getAtomicRouletteLobbyListing } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'

const HomeBanner = () => {
  const time = useUtcTime()
  const history = useHistory()
  const dispatch = useDispatch()

  const { user } = useSelector((state) => state.user)
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)
  console.log('✌️atomicRouletteRunningRounds --->', atomicRouletteRunningRounds)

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
    dispatch(getAtomicRouletteLobbyListing({ filterBy: 'atoz' }))
  , [])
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
          <div className='slider'>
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
