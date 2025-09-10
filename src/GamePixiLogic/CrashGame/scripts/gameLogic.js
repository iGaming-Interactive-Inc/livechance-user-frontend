import * as UI from './gameUI.js'
import {
  app
} from './appPixi.js'
import {
  settings
} from './settings.js'

let boolLaunch = false
// let timeUp = false;
let isloading = false

const appWidth = app.screen.width
// const appHeight = app.screen.height

// const appAspectRatio = app.screen.width / app.screen.height

const appAspectRatioX = appWidth / 1920
// const appAspectRatioY = appHeight / 1080

let playerPosition = {
  x: app.screen.width * settings.axisGapX,
  y: app.screen.height * settings.axisGapY
}
let speed = settings.speed * appAspectRatioX

const maxWidth = app.screen.width * 0.9
// let maxHeight = app.screen.height * 0.1

let loaderCounter = 0
let copyLoaderWidth = 0

let xCurveFactor = app.screen.width * settings.axisGapX
let yCurveFactor = app.screen.height * settings.axisGapY

let cacheTopGraphColor = settings.topGraphColor
let cacheBottonGraphColor = settings.bottomGraphColor

let beepSignalWidth = 0
let currentSignalColor = 0x97a1a8

let boolIsCashoutActive = false

//= ============Methods==============================================================

function loadGame(time = 480) {
  loaderCounter = UI.loaderWidth / time
  isloading = true
  copyLoaderWidth = UI.loaderWidth
}

function startGame() {
  boolLaunch = true
  UI.containers.loadingContainer.visible = false
}

function crashGame() {
  cacheTopGraphColor = settings.crashTopGraphColor
  cacheBottonGraphColor = settings.crashBottomGraphColor

  boolLaunch = false
  defineGraph(0.1)
  UI.gameAssets.centerBigText.tint = '0xB30000'

  UI.containers.crashContainer.visible = !boolIsCashoutActive

  // if (boolIsCashoutActive) UI.gameAssets.cashoutAmountText.tint = '0xB30000'

  UI.gameAssets.player.clear()
  UI.gameAssets.player.beginFill(settings.crashTopGraphColor, 1)
  UI.gameAssets.player.drawCircle(0, 0, 30 * UI.appAspectRatioX)
  UI.gameAssets.player.endFill()

  UI.gameAssets.LineGraphInitialCurve.clear()
  UI.gameAssets.LineGraphInitialCurve.beginFill(settings.crashTopGraphColor, 1)
  UI.gameAssets.LineGraphInitialCurve.drawCircle(0, 0, 15 * appAspectRatioX)
  UI.gameAssets.LineGraphInitialCurve.endFill()
}

function setValuesToInitial() {
  boolLaunch = false
  isloading = false

  speed = settings.speed * appAspectRatioX
  boolIsCashoutActive = false

  copyLoaderWidth = UI.loaderWidth
  UI.gameAssets.loaderFront.clear()
  UI.gameAssets.loaderFront.lineStyle(0, 0xFF9D00, 1)
  UI.gameAssets.loaderFront.beginFill(settings.bottomGraphColor, 1)
  UI.gameAssets.loaderFront.drawRoundedRect(app.screen.width / 2 - UI.loaderWidth / 2, app.screen.height / 2 + UI.loaderHeight, copyLoaderWidth, UI.loaderHeight, 5)
  UI.gameAssets.loaderFront.endFill()
  UI.containers.loadingContainer.visible = true

  UI.containers.playerContainer.position.set(app.screen.width * settings.axisGapX,
    app.screen.height * settings.axisGapY)

  playerPosition = {
    x: app.screen.width * settings.axisGapX,
    y: app.screen.height * settings.axisGapY
  }

  xCurveFactor = app.screen.width * settings.axisGapX
  yCurveFactor = app.screen.height * settings.axisGapY

  UI.gameAssets.topLineGraph.clear()
  UI.gameAssets.bottomGraph.clear()
  UI.gameAssets.shadowTopLineGraph.clear()

  cacheTopGraphColor = settings.topGraphColor
  cacheBottonGraphColor = settings.bottomGraphColor

  UI.gameAssets.player.clear()
  UI.gameAssets.player.lineStyle(2, 0x016e80, 1);
  UI.gameAssets.player.beginFill(0x00E0EA, 1)
  UI.gameAssets.player.drawCircle(0, 0, 30 * appAspectRatioX)
  UI.gameAssets.player.endFill()

  UI.gameAssets.LineGraphInitialCurve.clear()
  UI.gameAssets.LineGraphInitialCurve.beginFill(settings.topGraphColor, 1)
  UI.gameAssets.LineGraphInitialCurve.drawCircle(0, 0, 15 * appAspectRatioX)
  UI.gameAssets.LineGraphInitialCurve.endFill()

  divideOnXaxis(5)
  divideOnYaxis(1.8)

  UI.gameAssets.bottomGraph.beginFill(settings.bottomGraphColor, 1)
  UI.gameAssets.topLineGraph.beginFill(settings.topGraphColor, 1)

  UI.gameAssets.centerBigText.tint = '0xFFFFFF'

  UI.gameAssets.cashoutAmountText.tint = '#B30000'
  UI.containers.crashContainer.visible = false
  UI.containers.cashoutContainer.visible = false

  UI.gameAssets.totalAxisText.text = 'Total 0s'
}

function divideOnXaxis(num) {
  const Div = num / UI.numOfXaxisDivision
  for (let index = 0; index < UI.gameAssets.xAxis.length; index++) {
    UI.gameAssets.xAxis[index].text = (Div * index).toFixed(0) + 's'
  }
}

function divideOnYaxis(num) {
  num = num - 1
  const Div = num / UI.numOfYaxisDivision
  for (let index = 0; index < UI.gameAssets.yAxis.length; index++) {
    if (index === 0) {
      UI.gameAssets.yAxis[index].text = '1.0x'
    } else {
      UI.gameAssets.yAxis[index].text = (1 + (Div * index)).toFixed(1) + 'x'
    }
  }
}

function setCenterText(num) {
  UI.gameAssets.centerBigText.text = num + 'x'
}

function setCashoutAmount(num) {
  if (!boolLaunch) return
  boolIsCashoutActive = true
  UI.gameAssets.cashoutAmountText.text = num + 'x'
  UI.gameAssets.cashoutAmountText.tint = '0x00E349'
  UI.containers.cashoutContainer.visible = true
  UI.gameAssets.cashoutAmountText.position.x = app.screen.width * 0.57 + UI.gameAssets.cashoutAmountText.width / 2
}

// Graph ticker===============================================
app.ticker.add((delta) => {
  beepSignal(delta)

  if (!boolLaunch) return
  defineGraph(delta)
  displayTotalOnXAxis()
})

// loader ticker===============================
app.ticker.add((delta) => {
  if (!isloading) return
  if (copyLoaderWidth > 0) {
    copyLoaderWidth -= loaderCounter * 1
  } else {
    isloading = false
    UI.containers.loadingContainer.visible = false
  }

  UI.gameAssets.loaderFront.clear()
  UI.gameAssets.loaderFront.lineStyle(0, 0xFF9D00, 1)
  UI.gameAssets.loaderFront.beginFill(settings.bottomGraphColor, 1)
  UI.gameAssets.loaderFront.drawRoundedRect(app.screen.width / 2 - UI.loaderWidth / 2, app.screen.height / 2 + UI.loaderHeight, copyLoaderWidth, UI.loaderHeight, 5)
  UI.gameAssets.loaderFront.endFill()
})

function speedCalculator(speedReductor) {
  speed -= (speed - (maxWidth - playerPosition.x) * speedReductor)
}

function defineGraph(delta) {
  if (playerPosition.x > maxWidth * 0.2 && playerPosition.x < maxWidth * 0.7) {
    speedCalculator(0.002)
    yCurveFactor = UI.containers.playerContainer.position.y + (UI.gameAssets.LineGraphInitialCurve.y - UI.containers.playerContainer.position.y) / 2
    xCurveFactor = UI.gameAssets.LineGraphInitialCurve.x + (UI.containers.playerContainer.position.x - UI.gameAssets.LineGraphInitialCurve.x) / 2
  }

  if (playerPosition.x > maxWidth * 0.7 && playerPosition.x < maxWidth) {
    speedCalculator(0.001)

    if (xCurveFactor < maxWidth) {
      yCurveFactor += yCurveFactor * 0.0001
      xCurveFactor += xCurveFactor * 0.0003
    }
    // yCurveFactor = UI.gameAssets.LineGraphInitialCurve.y - UI.gameAssets.player.y

    // if (xCurveFactor < app.screen.width * 0.8) {
    //   xCurveFactor += delta * 0.15
    // }
    // if (yCurveFactor > app.screen.height * 0.8) {
    //   yCurveFactor -= (delta / UI.appAspectRatio) * 0.2
    // }
  }

  if (playerPosition.x < maxWidth) {
    playerPosition.x += delta * speed
    playerPosition.y -= delta * speed / UI.appAspectRatio
  }

  UI.containers.playerContainer.position.x = playerPosition.x
  UI.containers.playerContainer.position.y = playerPosition.y

  UI.gameAssets.topLineGraph.clear()
  UI.gameAssets.topLineGraph.lineStyle(30 * UI.appAspectRatioX, cacheTopGraphColor)
  UI.gameAssets.topLineGraph.moveTo(app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY)
  UI.gameAssets.topLineGraph.quadraticCurveTo(xCurveFactor, yCurveFactor, playerPosition.x, playerPosition.y)
  UI.gameAssets.topLineGraph.quadraticCurveTo(xCurveFactor, yCurveFactor,
    app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY)
  UI.gameAssets.topLineGraph.closePath()
  UI.gameAssets.topLineGraph.endFill()

  UI.gameAssets.shadowTopLineGraph.clear()
  UI.gameAssets.shadowTopLineGraph.lineStyle(30 * UI.appAspectRatioX, 0x000000, 0.05)
  UI.gameAssets.shadowTopLineGraph.moveTo(app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY + 10 * UI.appAspectRatioX)
  UI.gameAssets.shadowTopLineGraph.quadraticCurveTo(xCurveFactor, yCurveFactor + 10, playerPosition.x, playerPosition.y + 10 * UI.appAspectRatioX)
  UI.gameAssets.shadowTopLineGraph.quadraticCurveTo(xCurveFactor, yCurveFactor + 10 * UI.appAspectRatioX,
    app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY + 10 * UI.appAspectRatioX)
  UI.gameAssets.shadowTopLineGraph.closePath()
  UI.gameAssets.shadowTopLineGraph.endFill()

  UI.gameAssets.bottomGraph.clear()
  UI.gameAssets.bottomGraph.lineStyle(0)
  UI.gameAssets.bottomGraph.beginFill(cacheBottonGraphColor, 1)
  UI.gameAssets.bottomGraph.moveTo(app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY)
  UI.gameAssets.bottomGraph.quadraticCurveTo(xCurveFactor, yCurveFactor, playerPosition.x, playerPosition.y)
  UI.gameAssets.bottomGraph.lineTo(playerPosition.x, app.screen.height * settings.axisGapY)
  UI.gameAssets.bottomGraph.lineTo(app.screen.width * settings.axisGapX, app.screen.height * settings.axisGapY)
  UI.gameAssets.bottomGraph.closePath()
  UI.gameAssets.bottomGraph.endFill()
}

function beepSignal(delta) {
  if (beepSignalWidth > 40) {
    beepSignalWidth = -1
  } else if (beepSignalWidth >= 0) {
    beepSignalWidth += 5 * delta
  }

  UI.gameAssets.networkSignal.clear()
  UI.gameAssets.networkSignal.lineStyle(beepSignalWidth, currentSignalColor, 0.5)
  UI.gameAssets.networkSignal.beginFill(currentSignalColor, 1)
  UI.gameAssets.networkSignal.drawCircle(UI.gameAssets.networkStatusText.width + 50, UI.gameAssets.networkStatusText.height / 2, 20)
  UI.gameAssets.networkSignal.endFill()
}

function getSignal() {
  beepSignalWidth = 0
}

function changeSignalStatus(status) { // online or offline
  if (status) {
    currentSignalColor = '0x00E349'
  } else {
    currentSignalColor = '0xF10260'
  }

  // console.log(currentSignalColor)
}

function displayTotalOnXAxis() {
  if (UI.gameAssets.xAxis.length > 0) {
    const xInitialPos = UI.gameAssets.xAxis[0].position.x
    // const xInitialVal = parseInt(UI.gameAssets.xAxis[0].text)
    const xFinalPos = UI.gameAssets.xAxis[UI.gameAssets.xAxis.length - 1].position.x
    const xFinalVal = parseInt(UI.gameAssets.xAxis[UI.gameAssets.xAxis.length - 1].text)
    // console.log(xFinalVal)

    const fullLength = xFinalPos - xInitialPos
    const multiplier = xFinalVal / fullLength
    // console.log(UI.containers.playerContainer.position.x)
    if (UI.gameAssets.totalAxisText) {
      const cal = Math.trunc((UI.containers.playerContainer.position.x - xInitialPos) * multiplier)
      UI.gameAssets.totalAxisText.text = 'Total ' + cal + 's'
      UI.gameAssets.totalAxisText.position.set((app.screen.width * settings.axisGapX) + ((app.screen.width * 0.9 - app.screen.width * settings.axisGapX) / 5) * (5) - UI.gameAssets.totalAxisText.width * 0.1,
        app.screen.height * settings.axisGapY + UI.gameAssets.totalAxisText.height)

      // console.log("Xlength=",UI.gameAssets.xAxis.length)
    }
  }
}

export {
  startGame,
  setValuesToInitial,
  crashGame,
  loadGame,
  divideOnXaxis,
  divideOnYaxis,
  setCenterText,
  getSignal,
  changeSignalStatus,
  setCashoutAmount,
  displayTotalOnXAxis
}
