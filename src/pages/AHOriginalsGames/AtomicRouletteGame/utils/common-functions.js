import { BLUE_NUMBERS, RED_NUMBERS } from './constants'

export const getLiveStreamingId = () => {
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[3]
  }
  return null
}
export const getHostId = () => {
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[2]
  }
  return null
}

// export const calculateTimeLeft = () => {
//   const now = new Date()
//   const utcSeconds = now.getUTCSeconds()
//   const nextTargetSeconds = utcSeconds < 30 ? 30 : 60
//   return nextTargetSeconds - utcSeconds
//   // const utcSeconds = now.getUTCSeconds()
//   // const utcMilliseconds = now.getUTCMilliseconds()

//   // const nextTargetSeconds = utcSeconds < 30 ? 30 : 60
//   // const totalMillisecondsLeft = (nextTargetSeconds - utcSeconds) * 1000 - utcMilliseconds

//   // const totalMillisecondsLeft = nextTargetSeconds - utcSeconds
//   // return totalMillisecondsLeft
//   // return Math.ceil(totalMillisecondsLeft / 1000)
// }

export const getRoomId = () => {
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[3]
  }
  return null
}

export const checkRouletteNumberColor = (number) => {
  if (RED_NUMBERS.includes(number)) {
    return 'red'
  } else if (BLUE_NUMBERS.includes(number)) {
    return 'blue'
  } else if (number === 0 || number === 37) {
    return 'green'
  }
  return null
}

export const getTotalStreamDuration = (start, end) => {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const difference = endDate.getTime() - startDate.getTime()

  const hours = Math.floor(difference / (1000 * 60 * 60))
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((difference % (1000 * 60)) / 1000)

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export const formatStreamStartTime = (isoString) => {
  const date = new Date(isoString)
  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }
  return date.toLocaleDateString('en-US', options).replace(/,/g, '')
}
