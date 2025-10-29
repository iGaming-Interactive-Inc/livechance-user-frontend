
import { freeSpinsConstant, GAME_DEFAULT_SETTINGS, GAME_DEFAULT_STREAM_SETTINGS, IS_MP4_STREAM, isThisFirstSpin, MP4_LINK, MP4_STREAM_STARTED_AT } from './constants'

export const setDefaultBetDetailsForStreamer = (defaultSettings) => {
  sessionStorage.setItem(GAME_DEFAULT_STREAM_SETTINGS, JSON.stringify(defaultSettings))
}

export const getDefaultBetDetailsForStreamer = () => {
  const items = JSON.parse(sessionStorage.getItem(GAME_DEFAULT_STREAM_SETTINGS))
  return items || {}
}

export const removeDefaultBetDetailsForStreamer = () => {
  sessionStorage.removeItem(GAME_DEFAULT_STREAM_SETTINGS)
}

export const setDefaultBetDetailsForPlayers = (defaultSettings) => {
  sessionStorage.setItem(GAME_DEFAULT_SETTINGS, JSON.stringify(defaultSettings))
}

export const getDefaultBetDetailsForPlayers = () => {
  const items = JSON.parse(sessionStorage.getItem(GAME_DEFAULT_SETTINGS))
  return items || {}
}

export const setMp4Setting = (isMp4, mp4url, startedAt) => {
  sessionStorage.setItem(IS_MP4_STREAM, isMp4)
  sessionStorage.setItem(MP4_LINK, mp4url)
  sessionStorage.setItem(MP4_STREAM_STARTED_AT, startedAt)
}
export const getMp4Setting = () => {
  return {
    isMp4: sessionStorage.getItem(IS_MP4_STREAM) === 'true',
    mp4url: sessionStorage.getItem(MP4_LINK),
    startedAt: sessionStorage.getItem(MP4_STREAM_STARTED_AT)
  }
}
export const removeMp4Setting = () => {
  sessionStorage.removeItem(IS_MP4_STREAM)
  sessionStorage.removeItem(MP4_LINK)
  sessionStorage.removeItem(MP4_STREAM_STARTED_AT)
}

export const clearSessionStorage = () => {
  sessionStorage.removeItem(GAME_DEFAULT_STREAM_SETTINGS)
  sessionStorage.removeItem(GAME_DEFAULT_SETTINGS)
  removeMp4Setting()
}

export const setNumberOfFreeSpins = (count) => {
  sessionStorage.setItem(freeSpinsConstant, count)
}

export const getNumberOfFreeSpins = () => {
  return parseInt(sessionStorage.getItem(freeSpinsConstant)) || 0
}
export const setIsThisFirstStream = (isFirst) => {
  sessionStorage.setItem(isThisFirstSpin, isFirst)
}

export const getIsThisFirstStream = () => {
  return sessionStorage.getItem(isThisFirstSpin) === 'true'
}
