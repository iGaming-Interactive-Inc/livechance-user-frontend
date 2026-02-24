import { BLUE_NUMBERS, RED_NUMBERS } from './constants'

export const getLiveStreamingId = (override) => {
  if (override) return override
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[6]
  }
  return null
}
export const getHostId = (override) => {
  if (override) return override
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[5]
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

export const getRoomId = (override) => {
  if (override) return override
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[5]
  }
  return null
}

export const getHostStreamId = (override) => {
  if (override) return override
  const pathParts = window.location.pathname.split('/')
  if (pathParts) {
    return pathParts[6]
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

export const LongTextFormatter = (text, maxChars = 90) => {
  if (!text) return ''

  // Keep original newlines by processing paragraph-by-paragraph
  const paragraphs = String(text).split(/\r?\n/)
  const resultLines = []

  for (const para of paragraphs) {
    if (!para.trim()) {
      resultLines.push('') // preserve blank lines
      continue
    }

    const words = para.split(/\s+/)
    let line = ''

    const flushLine = () => {
      if (line.length) {
        resultLines.push(line)
        line = ''
      }
    }

    for (const word of words) {
      // If the word itself fits normally
      if (word.length <= maxChars) {
        if (!line.length) {
          // start a new line
          line = word
        } else if (line.length + 1 + word.length <= maxChars) {
          // fits on current line with a space
          line += ' ' + word
        } else {
          // move to next line
          flushLine()
          line = word
        }
        continue
      }

      // Word is longer than maxChars → hyphenate
      flushLine() // finish whatever we had

      let i = 0
      let continuation = false
      while (i < word.length) {
        const prefix = continuation ? '-' : ''
        const prefixLen = continuation ? 1 : 0
        const remaining = word.length - i

        // If more will remain after this slice, reserve 1 char for trailing hyphen
        const canTakeWithHyphen = maxChars - prefixLen - 1
        if (remaining > maxChars - prefixLen) {
          // take a chunk that leaves room for trailing "-"
          const take = Math.max(1, canTakeWithHyphen)
          const chunk = word.slice(i, i + take)
          resultLines.push(prefix + chunk + '-')
          i += take
          continuation = true
        } else {
          // last chunk for this long word: no trailing hyphen
          const take = remaining
          const chunk = word.slice(i, i + take)
          resultLines.push(prefix + chunk)
          i += take
          continuation = false
        }
      }
    }

    flushLine()
  }

  return resultLines.join('\n')
}
