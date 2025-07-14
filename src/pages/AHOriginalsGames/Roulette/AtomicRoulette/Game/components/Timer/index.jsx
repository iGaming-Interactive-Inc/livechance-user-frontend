import React, { useState, useEffect } from 'react'
import { Timer as EasyTimer } from 'easytimer.js'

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
    <div className='next-time position-absolute'>
      <p className='d-flex text-white flex-column text-end'>
        UNTIL NEXT SPIN
        <span style={{ color: timeLeft <= 5 ? '#E14664' : '' }}>
          : {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
        </span>
      </p>
    </div>
  )
}

export default Timer
