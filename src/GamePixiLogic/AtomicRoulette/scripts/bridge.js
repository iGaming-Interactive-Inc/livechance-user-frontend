import { playWheelSpinSound } from '../../../pages/AHOriginalsGames/AtomicRouletteGame/game-helper/soundManagerHook'
import { resetGame, start, stop } from './gameManager'

export const pixiStartRoulette = () => {
  start()
  playWheelSpinSound()
}

export const pixiStopRoulette = (stopNumber) => {
  stop(stopNumber)
}

export const pixiResetRoulette = () => {
  resetGame()
}

// function startAndStopRouletteCycle () {
//   pixiStartRoulette()
//   setTimeout(() => {
//     const randomNumber = Math.floor(Math.random() * 38)
//     console.log('LANDING NUMBER IS>>>', randomNumber)
//     pixiStopRoulette(randomNumber, () => {})
//   }, 2000)
// }

// setInterval(startAndStopRouletteCycle, 6000)
