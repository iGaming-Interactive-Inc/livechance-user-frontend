import React from 'react'
import './timespin.scss'
import { useUtcTime } from '../../game-helper/useUtcTime'

const TimeSpin = () => {
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000) // convert to whole seconds, rounded up

  return (
    <div className='d-flex flex-column justify-content-end next-spin-time'>
      <span>Next spin (all lobbies)</span>
      <span>
        <img
          src='/assets/images/glow-roulette.svg'
          alt='glow-roulette'
          className='me-2'
        />
        {`: ${timeLeft < 10 ? '0' + timeLeft : timeLeft} sec`}
      </span>
    </div>
  )
}

export default TimeSpin
