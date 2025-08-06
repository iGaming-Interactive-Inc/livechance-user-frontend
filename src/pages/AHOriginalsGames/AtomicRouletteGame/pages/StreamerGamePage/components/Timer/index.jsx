import React, { useState, useEffect } from 'react'
import { Timer as EasyTimer } from 'easytimer.js'
import './timer.scss'

const Timer = () => {
  const [timeLeft, setTimeLeft] = useState(0)
  const timer = new EasyTimer()

  const calculateTimeLeft = () => {
    const now = new Date()
    const utcSeconds = now.getUTCSeconds()
    const nextTargetSeconds = utcSeconds < 30 ? 30 : 60
    return nextTargetSeconds - utcSeconds
  }

  useEffect(() => {
    setTimeLeft(calculateTimeLeft())

    timer.start({ precision: 'seconds' })
    timer.addEventListener('secondsUpdated', () => {
      setTimeLeft(calculateTimeLeft())
    })

    return () => timer.stop()
  }, [])

  return (
    <div className='text-end position-absolute time-round'>
      <p className=''>
        UNTIL NEXT SPIN
      </p>
      <p style={{ color: `${timeLeft <= 5 ? ' #E14664' : ''}` }}>
        : {`${timeLeft ? (timeLeft < 10 ? `0${timeLeft}` : timeLeft) : '00'}`}
      </p>
    </div>
  )
}

export default Timer
