import { useState, useEffect } from 'react'
import { Howl, Howler } from 'howler'
import { useDispatch, useSelector } from 'react-redux'
import { setGameWiseSounds } from '../../../../redux-store/redux-slices/gameSetting'

let startBetAudio = null
let placeChipAudio = null
let resultAudio = null
let wheelSpinAudio = null
let winAudio = null

export function loadSound () {
  startBetAudio = new Howl({
    src: ['/music/Game/AtomicRoulette/casinoroulette-spin.mp3'],
    loop: false
  })
  placeChipAudio = new Howl({
    src: ['/music/Game/AtomicRoulette/Chips.mp3'],
    loop: false,
    volume: 0.5
  })
  resultAudio = new Howl({
    src: ['/music/Game/AtomicRoulette/Win_Tone.wav'],
    loop: false
  })
  wheelSpinAudio = new Howl({
    src: ['/music/Game/AtomicRoulette/roulette_spin.wav'],
    loop: false,
    volume: 0.5
  })
  winAudio = new Howl({
    src: ['/music/Game/AtomicRoulette/roulette_win.wav'],
    loop: false
  })
}

export function playStartBetSound () {
  startBetAudio?.play()
}
export function playPlaceChipSound () {
  placeChipAudio?.play()
}
/**
 * Play the result sound.
 */
export function playResultSound () {
  resultAudio?.play()
}

export function stopStartBetSound () {
  startBetAudio?.stop()
}
export function stopPlaceChipSound () {
  placeChipAudio?.stop()
}
export function stopResultSound () {
  resultAudio?.stop()
}

export function playWheelSpinSound () {
  wheelSpinAudio?.play()
}
export function stopWheelSpinSound () {
  wheelSpinAudio?.stop()
}
export function playWinSound () {
  winAudio?.play()
}
export function stopWinSound () {
  winAudio?.stop()
}

export function stopAllSounds () {
  startBetAudio?.stop()
  placeChipAudio?.stop()
  resultAudio?.stop()
  wheelSpinAudio?.stop()
  winAudio?.stop()
}

const soundManagerHook = () => {
  const dispatch = useDispatch()
  const { gameWiseSounds } = useSelector((state) => state.gameSetting)

  const [volume, setVolume] = useState(0.2)

  useEffect(() => {
    loadSound()
  }, [])

  useEffect(() => {
    Howler.volume(volume * 0.5)
  }, [volume])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        Howler.volume(0)
      } else {
        Howler.volume(1)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const handleVolumeChange = (volume) => {
    setVolume(parseFloat(volume))
    const soundInfo = { game: 'atomic_roulette', volume }
    dispatch(setGameWiseSounds(soundInfo))
    sessionStorage.setItem('gameSounds', JSON.stringify({ ...gameWiseSounds, [soundInfo.game]: soundInfo.volume }))
  }

  useEffect(() => {
    Howler.mute(false)
    return () => {
      stopAllSounds()
      startBetAudio?.unload()
      placeChipAudio?.unload()
      resultAudio?.unload()
      wheelSpinAudio?.unload()
      winAudio?.unload()
      startBetAudio = null
      placeChipAudio = null
      resultAudio = null
      wheelSpinAudio = null
      winAudio = null
    }
  }, [])

  return {
    setVolume,
    handleVolumeChange,
    gameWiseSounds
  }
}

export default soundManagerHook
