import * as UI from './gameUI.js'
import { settings } from './settings.js'
import { app } from './appPixi.js'
import { ballStoppedAtTarget } from './gameManager.js'

// const gameValues = {
//   ...UI.gameInitialValues
// }

// const appHeight = app.screen.height
// const appWidth = app.screen.width

// const obj = {
//   0: 242.0,
//   28: 251.47,
//   9: 260.94,
//   26: 270.42,
//   30: 279.89,
//   11: 289.36,
//   7: 298.84,
//   20: 308.31,
//   32: 317.79,
//   17: 327.26,
//   5: 336.73,
//   22: 346.21,
//   34: 355.68,
//   15: 5.15,
//   3: 14.63,
//   24: 24.1,
//   36: 33.58,
//   13: 43.05,
//   1: 52.52,
//   37: 62.0,
//   27: 71.47,
//   10: 80.94,
//   25: 90.42,
//   29: 99.89,
//   12: 109.36,
//   8: 118.84,
//   19: 128.31,
//   31: 137.79,
//   18: 147.26,
//   6: 156.73,
//   21: 166.21,
//   33: 175.68,
//   16: 185.15,
//   4: 194.63,
//   23: 204.1,
//   35: 213.58,
//   14: 223.05,
//   2: 232.52
// }
const obj = {
  0: 242.0,
  1: 52.52,
  2: 232.52,
  3: 14.63,
  4: 194.63,
  5: 336.73,
  6: 156.73,
  7: 298.84,
  8: 118.84,
  9: 260.94,
  10: 80.94,
  11: 289.36,
  12: 109.36,
  13: 43.05,
  14: 223.05,
  15: 5.15,
  16: 185.15,
  17: 327.26,
  18: 147.26,
  19: 128.31,
  20: 308.31,
  21: 166.21,
  22: 346.21,
  23: 204.1,
  24: 24.1,
  25: 90.42,
  26: 270.42,
  27: 71.47,
  28: 251.47,
  29: 99.89,
  30: 279.89,
  31: 137.79,
  32: 317.79,
  33: 175.68,
  34: 355.68,
  35: 213.58,
  36: 33.58,
  37: 62.0
}

let ballSpeed = settings.rouletteBallSpeed
let rouletteSpeed = settings.rouletteWheelSpeed
let boolToStop = false
let boolStopped = false
let boolBounce = false

let netCal = 1

let targetNumber = 0

let bounceHeight = 5
let MAXbounceHeight = 5

let boolInstantBet = false
let boolAnimation = false

let ballMaxHeight = 0
let ballMinHeight = 0

function startGame () {
  ballSpeed = boolInstantBet ? 0 : 8
  UI.gameAssets.rouletteWheel.Ball.visible = !boolInstantBet
}
// let newBallStoppeed

function stopGame (n) {
  boolToStop = true
  targetNumber = n
  // newBallStoppeed = onBallStoppedAfterSpin
  if (boolInstantBet) {
    UI.containers.rouletteBallContainer.angle = (obj[targetNumber]) % 360
    UI.gameAssets.rouletteWheel.Ball.x = ballMinHeight
    UI.gameAssets.rouletteWheel.Ball.visible = true
    BallStopped()
    // onBallStoppedAfterSpin()
  }
}

function setValuesToInitial () {
  ballMaxHeight = UI.gameAssets.wheel.width * 0.33
  ballMinHeight = UI.gameAssets.wheel.width * 0.22

  boolToStop = false
  boolStopped = false
  ballSpeed = (boolInstantBet || !boolAnimation) ? 0 : 0.8
  boolBounce = false
  UI.gameAssets.rouletteWheel.Ball.x = ballMaxHeight // 167
  bounceHeight = 5
  MAXbounceHeight = 5
  UI.gameAssets.rouletteWheel.Ball.visible = false

  console.log(ballMaxHeight + '||' + ballMinHeight)
}

function setAnimation (bool) {
  if (!bool) {
    rouletteSpeed = 0
    ballSpeed = 0
    boolAnimation = false
  } else {
    rouletteSpeed = settings.rouletteWheelSpeed
    ballSpeed = settings.rouletteWheelSpeed
    boolAnimation = true
  }
}

function setInstantBet (bool) {
  if (bool) {
    boolInstantBet = true
  } else {
    boolInstantBet = false
  }
}

function BallStopped () {
  ballStoppedAtTarget()
  // newBallStoppeed()
}

app.ticker.add((delta) => {
  // if (dddx > 0) {
  //     UI.gameAssets.ball.y = appHeight / 2

  //     if (UI.gameAssets.ball.x <= 10) {
  //         dddx -= dddx * 0.1
  //         ddx = dddx
  //     }

  //     ddx -= .5;
  //     UI.gameAssets.ball.x += ddx
  // }
  //= ======================================================Method 1 ==============================================================
  // if (boolToStop) {
  //     if (Math.round(UI.containers.rouletteBallContainer.angle % 360) >= obj[targetNumber] - 1 &&
  //         Math.round(UI.containers.rouletteBallContainer.angle % 360) <= obj[targetNumber] + 3) {
  //         ballSpeed = 0;
  //     }
  // }

  //  console.log(Math.round(UI.containers.rouletteBallContainer.angle % 360));

  // if (boolToStop) {

  //     if (!boolStopped && ballSpeed > 50 && UI.gameAssets.ball.x > 125) {
  //         ballSpeed -= ballSpeed * 0.05;
  //         UI.gameAssets.ball.x -= 0.4;
  //     } else if (!boolStopped && ((obj[targetNumber] + 175) % 360) < Math.round(UI.containers.rouletteBallContainer.angle % 360) &&
  //         ((obj[targetNumber] + 185) % 360) > Math.round(UI.containers.rouletteBallContainer.angle % 360)) {
  //         if (ballSpeed < 40 && ballSpeed > 30) {
  //             ballSpeed -= ballSpeed * 0.15;
  //             UI.gameAssets.ball.x -= UI.gameAssets.ball.x * 0.8;
  //         }
  //     } else if (!boolStopped && ((obj[targetNumber] + 265) % 360) < Math.round(UI.containers.rouletteBallContainer.angle % 360) &&
  //         ((obj[targetNumber] + 270) % 360) > Math.round(UI.containers.rouletteBallContainer.angle % 360)) {
  //         if (ballSpeed < 30 && ballSpeed > 10) {
  //             ballSpeed -= ballSpeed * 0.2;
  //             UI.gameAssets.ball.x -= UI.gameAssets.ball.x * 0.8;
  //         }
  //         console.log("Else If 2");
  //     } else if (!boolStopped && ((obj[targetNumber] - 5) % 360) < Math.round(UI.containers.rouletteBallContainer.angle % 360) &&
  //         ((obj[targetNumber]) % 360) > Math.round(UI.containers.rouletteBallContainer.angle % 360)) {
  //         console.log("Else If 3");
  //         if (ballSpeed > 0 && ballSpeed < 10) {
  //             ballSpeed -= ballSpeed * 0.7;
  //         } else {
  //             ballSpeed = 0;
  //             boolStopped = true;
  //         }

  //         if( UI.gameAssets.ball.x >50){
  //            // UI.gameAssets.ball.x -= UI.gameAssets.ball.x * 0.1;
  //         }
  //     }
  // }

  //= ========================Method 2==========================================================================
  if (boolToStop && !boolInstantBet) {
    if (!boolStopped && (Math.round((obj[targetNumber] - 10)) < Math.round(UI.containers.rouletteBallContainer.angle % 360)) &&
            (((obj[targetNumber])) > Math.round(UI.containers.rouletteBallContainer.angle % 360))) {
      boolStopped = true
    }

    if (boolStopped) {
      if (UI.gameAssets.rouletteWheel.Ball.x > ballMinHeight && !boolBounce) {
        UI.gameAssets.rouletteWheel.Ball.x -= UI.gameAssets.rouletteWheel.Ball.x * 0.2
      } else {
        boolBounce = true
      }
      if (netCal > 0) {
        netCal = 1 - Math.abs(((Math.round(UI.containers.rouletteBallContainer.angle) - obj[targetNumber]) % (360))) / (360)
      }

      if (ballSpeed > 4) {
        ballSpeed -= (ballSpeed * (netCal) * 0.02)
      } else if (ballSpeed < 4) {
        if (Math.round((UI.containers.rouletteBallContainer.angle) % 360) > Math.abs(Math.round((obj[targetNumber] - 35))) &&
                    Math.round((UI.containers.rouletteBallContainer.angle) % 360) < Math.round((obj[targetNumber] - 5))) {
          if (ballSpeed > 0.5) {
            ballSpeed -= ballSpeed * 0.09
            // if (UI.gameAssets.rouletteWheel.Ball.x > 125) {
            //     UI.gameAssets.rouletteWheel.Ball.x -= UI.gameAssets.rouletteWheel.Ball.x * 0.02
            // }
          }
        } else if (Math.round((UI.containers.rouletteBallContainer.angle) % 360) > Math.abs(Math.round((obj[targetNumber] - 3))) &&
                    Math.round((UI.containers.rouletteBallContainer.angle) % 360) < Math.round((obj[targetNumber] + 2))) {
          ballSpeed -= ballSpeed * 0.15
          if (ballSpeed > 0.3) {
            // if (UI.gameAssets.rouletteWheel.Ball.x >= 117) {
            //     UI.gameAssets.rouletteWheel.Ball.x -= UI.gameAssets.rouletteWheel.Ball.x * 0.05
            // }
            // } else {
            //  ballSpeed = 0
            // if (UI.gameAssets.rouletteWheel.Ball.x >= 112)
            //     UI.gameAssets.rouletteWheel.Ball.x = 112
            if (UI.containers.rouletteBallContainer.angle >= Math.round((obj[targetNumber]) % 360)) {
              // UI.containers.rouletteBallContainer.angle = Math.round((obj[targetNumber]) % 360)
              ballSpeed = 0
              BallStopped()
            }
          }
        }
      }

      if (MAXbounceHeight > 0.5) {
        if (boolBounce) {
          if (UI.gameAssets.rouletteWheel.Ball.position.x <= ballMinHeight) {
            MAXbounceHeight -= MAXbounceHeight * 0.1
            bounceHeight = MAXbounceHeight
          }
          bounceHeight -= 0.3
          UI.gameAssets.rouletteWheel.Ball.position.x += bounceHeight
        }
      }
    }
    //  }
  }

  UI.containers.rouletteContainer.angle -= rouletteSpeed * delta
  UI.containers.rouletteBallContainer.angle += ballSpeed * delta
})

export {
  startGame,
  setValuesToInitial,
  stopGame,
  setAnimation,
  setInstantBet
}
