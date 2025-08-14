import React from 'react'
import { LiveIcon } from '../../icons'
import { useUtcTime } from '../AHOriginalsGames/AtomicRouletteGame/game-helper/useUtcTime'
import BannerList from '../BannerList'

const AtomicRoulette = () => {
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  return (
    <div className='atomic-roulette d-flex justify-content-between align-items-center'>
      <div className='atomic-content'>
        <div className='d-flex align-items-center justify-content-between'>
          <p className='live-text'>
            LIVE
          </p>
          <div className='banner-timer-section'>
            <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' className='me-2' />
            <span>
              {`00:00:${timeLeft < 10 ? `0${timeLeft}` : timeLeft}`}
            </span>
          </div>
        </div>

        <div>
          <p className='atomic-text'>
            Atomic Roulette
          </p>
        </div>
        <p className='m-0 live-player-text'>
          Live Player Auto-Roulette synced to the Atomic Clock.
        </p>
        <button className='common-btn w-100 border-0 mb-2 cursor-pointer'>
          Play Now
        </button>
        <button className='live-btn bg-transparent w-100 d-flex justify-content-center align-items-center gap-2 cursor-pointer'>
          <LiveIcon /> Go Live
        </button>

        <div className='banner-bottom-text d-none'>
          <p>
            <span>
              Play with Live Hosts
            </span>
            <span>
              Host your own games
            </span>
          </p>
        </div>
      </div>

      <div className='atomic-img'>
        <img src='/assets/images/new-atomic-process.png' alt='atomic process' className='desktop-image' />
        <img src='/assets/images/mob-new-atomic-process.png' alt='atomic process' className='mob-image' />
      </div>

      <div className='banner-bottom-text d-sm-none mx-auto'>
        <p>
          <span>
            Play with Live Hosts
          </span>
          <span>
            Host your own games
          </span>
        </p>
      </div>

      <div>
        <BannerList />
      </div>
    </div>
  )
}

export default AtomicRoulette
