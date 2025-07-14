import { createUI } from './gameUI.js'
import {
  startGame,
  crashGame,
  setValuesToInitial,
  loadGame,
  divideOnXaxis,
  setCenterText,
  divideOnYaxis,
  getSignal,
  changeSignalStatus,
  setCashoutAmount
} from './gameLogic.js'

//= ===========Front-End Calling Methods====================================
export function gameManager () {
  createUI()
}

export function resetGame () {
  setValuesToInitial()
}

export function start () {
  startGame()
}

export function crash () {
  crashGame()
}

export function startLoading (loadTime) {
  loadGame(loadTime)
}

export function setXaxis (num) {
  divideOnXaxis(num)
}

export function setYaxis (num) {
  divideOnYaxis(num)
}

export function CenterText (num) {
  setCenterText(num)
}

export function createCashout (num) {
  setCashoutAmount(num)
}

export function gettingSignal () {
  getSignal()
}

export function changeStatusOfSignal (value = true) {
  changeSignalStatus(value)
}

// Call this method to set total time on X-axis
export function setTotalTime (totalTime) {
//  displayTotalOnXAxis(totalTime)
}

// const LoadDiv = document.createElement('button')
// LoadDiv.innerHTML = 'Load'
// LoadDiv.onclick = startLoading
// document.body.appendChild(LoadDiv);

// const startDiv = document.createElement('button')
// startDiv.innerHTML = 'Start'
// startDiv.onclick = start
// document.body.appendChild(startDiv);

// const crashDiv = document.createElement('button')
// crashDiv.innerHTML = 'Crash'
// crashDiv.onclick = crash
// document.body.appendChild(crashDiv);

// const resetDiv = document.createElement('button')
// resetDiv.innerHTML = 'Reset'
// resetDiv.onclick = resetGame
// document.body.appendChild(resetDiv);

// const CenterTextDiv = document.createElement('button')
// CenterTextDiv.innerHTML = 'Center-Text'
// CenterTextDiv.onclick = CenterText(5.4)
// document.body.appendChild(CenterTextDiv);
