import moment from 'moment-timezone'
import { useUtcTime } from '../../game-helper/useUtcTime'

const UtcClock = ({ classes }) => {
  const time = useUtcTime()
  const localTimezone = moment.tz.guess()

  const convertToMixedTime = (date) => {
    const localTime = moment.tz(date, localTimezone).format('HH:mm')
    const utcSeconds = moment.utc(date).format('ss')
    const timezoneAbbr = moment.tz(date, localTimezone).format('z')
    return `${localTime}:${utcSeconds} ${timezoneAbbr}`
  }
  return <p className={classes}>{convertToMixedTime(time)}</p>
}

export default UtcClock
