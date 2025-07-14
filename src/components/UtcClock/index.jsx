import React, { useState, useEffect } from 'react'
import momentTimezone from 'moment-timezone'
import { Timer } from 'easytimer.js'

const UtcClock = ({ classes }) => {
  const [time, setTime] = useState(new Date())
  const localTimezone = momentTimezone.tz.guess()
  const timer = new Timer()

  const getTimezoneAbbreviation = (timezone) => {
    return momentTimezone.tz(timezone).format('z')
  }

  const convertToMixedTime = (date) => {
    const localTime = momentTimezone.tz(date, localTimezone).format('HH:mm')
    const utcSeconds = momentTimezone.utc(date).format('ss')
    return `${localTime}:${utcSeconds} ${getTimezoneAbbreviation(localTimezone)}`
  }

  useEffect(() => {
    timer.start({ precision: 'seconds' })
    timer.addEventListener('secondsUpdated', () => {
      setTime(new Date())
    })

    return () => timer.stop()
  }, [])

  return (
    <p className={classes}>
      {convertToMixedTime(time)}
    </p>
  )
}

export default UtcClock
