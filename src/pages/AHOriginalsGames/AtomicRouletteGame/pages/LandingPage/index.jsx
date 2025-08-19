import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { getAuthToken } from '../../../../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import { delay } from '../../../../../utils/helper'
import { useUtcTime } from '../../game-helper/useUtcTime'
import './LandingPage.scss'

const LandingPage = () => {
  const history = useHistory()

  const isAuthenticated = !!getAuthToken()

  // const [timeLeft, setTimeLeft] = useState(0)

  const { user } = useSelector((state) => state.user)
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('landing-wrap-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('landing-wrap-styles')
    }
  }, [])

  useEffect(() => {
    const loadAnimatedThing = async () => {
      await delay(1000)
    }
    loadAnimatedThing()
  }, [])

  return (
    <section className='landing-section text-center align-items-center d-flex justify-content-center flex-column'>
      {/* <div className='center-logo'>
        <img src='/assets/images/logo/logo-1.svg' alt='brand logo' />
      </div> */}
      <div className='d-flex game-heading gap-2'>
        <span>
          LIVE
        </span>
        <p className='p-0 m-0'>
          Atomic Roulette
          <sup>
            BETA
          </sup>
        </p>
      </div>
      <div className='text-center game-info'>
        <p className='p-0 m-0'>
          {/* Atomic level phenomena generate natural physical randomness every 30 second spin. The most fair and secure roulette experience - Play live with our community. */}
          Live Player Auto-Roulette synced to the Atomic Clock
        </p>
      </div>

      <div className='d-flex gap-2 flex-column button-group'>
        <div className='play-now-btn w-100'>
          <button
            className='border-0' onClick={() => {
              if (isAuthenticated) history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
              else history.push(ROUTE_PATHS.ATOMIC_ROULETTE_LANDING)
            }}
          >
            Play Now
          </button>
        </div>

        <div className='w-100 go-live'>
          <button
            className='bg-transparent'
            onClick={() => {
              if (isAuthenticated) history.push(`/casino/game/atomic-roulette/host-stream-lobby/${user?.id}`)
              else history.push(ROUTE_PATHS.ATOMIC_ROULETTE_LANDING)
            }}
          >
            <img src='/assets/images/live-icon.svg' alt='brand logo' className='me-2' />
            Go Live
          </button>
        </div>
      </div>

      <div className='timer-section'>
        <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' className='me-2' />
        <span>
          {`00:00:${timeLeft < 10 ? `0${timeLeft}` : timeLeft}`}
        </span>
      </div>
    </section>

  )
}

export default LandingPage
