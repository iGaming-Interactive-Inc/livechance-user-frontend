import {
  createUI
} from './gameUI.js'
import {
  startGame,
  stopGame,
  setValuesToInitial,
  showCardID,
  hitCard,
  playerStand,
  splitCards,
  addBordertoCards,
  updateTotalOfCards,
  removeBordertoCards,
  lateEntry,
  toggleAnimationFn,
  toggleInstantBetFn,
  updatedSplitServing,
  setAudioVolume
} from './gameLogic.js'
import { settings } from './settings.js'

// startLoadingAssets()

// To Create UI of Game
// This method is called only once, when app was created
export function gameManager (setIsGameUILoaded) {
  createUI(setIsGameUILoaded)
}

// This will reset the game screen to initial
// This will get called when game get over
export function resetGame (isPlaySound = true) {
  setValuesToInitial(isPlaySound)
}

// let initialCards = [2, 3, 4, 5]
// This method will serve a card
export function start (initialCards, initialTotals) {
  // let initialTotals=['1', '2']
  startGame(initialCards, initialTotals)
}

export function stop () {
  stopGame()
}

// This will disclose a Hidden card of a dealer
export function showCard (id = 0) {
  showCardID(id)
}

export function Bet () {}

// This will get a card from a deck
export function Hit (hitCardNo, turn = null) {
  if (turn || turn === 0) { hitCard(hitCardNo, turn) } else { hitCard(hitCardNo) }
}

// To stand a player
export function Stand () {
  playerStand()
}

// This will highlight a card on a border area
export function highlight (deck, action) {
  console.log('Highlight = ', deck, ' || ', action)
  let color = ''
  if (action === 'won') color = settings.Color.Green
  else if (action === 'lost') color = settings.Color.Red
  else if (action === 'push') color = settings.Color.Orange
  else color = settings.Color.Blue

  addBordertoCards(deck, color)
}

// To remove card highlight from border area
export function removeHighlight (split) {
  removeBordertoCards(split)
}

// This will split a player's card into two section
export function split () {
  splitCards()
}

// To add Text and set color for the total card HUD
export function addTextToCardTotal (deckName, text) {
  updateTotalOfCards(deckName, text)
}

// Response when card get splitted
// export function SplittedCardDeckResponse(s){    // 0=Left and 1=Right

// }

// Toggle Animation
export function toggleAnimation (bool) {
  toggleAnimationFn(bool)
}

// Toggle InstantBet
export function toggleInstantBet (bool) {
  toggleInstantBetFn(bool)
}

export function lateEntryCall (lateDeck, isSplitCard = false, playerDeck = 0) {
  lateEntry(lateDeck, isSplitCard, playerDeck)
}

export function splitServing (bool) {
  updatedSplitServing(bool)
}

// volume range 0-1
export function setVolume (v) {
  setAudioVolume(v)
}

// const startDiv = document.createElement('button')
// startDiv.innerHTML = 'Start'
// startDiv.onclick = start
// document.body.appendChild(startDiv);

// const stopDiv = document.createElement('button')
// stopDiv.innerHTML = 'Stop'
// stopDiv.onclick = stop
// document.body.appendChild(stopDiv);

// const resetDiv = document.createElement('button')
// resetDiv.innerHTML = 'Reset'
// resetDiv.onclick = resetGame
// document.body.appendChild(resetDiv);

// const showDiv = document.createElement('button')
// showDiv.innerHTML = 'Show'
// showDiv.onclick = showCard
// document.body.appendChild(showDiv);

// const BetDiv = document.createElement('button')
// BetDiv.innerHTML = 'Bet'
// BetDiv.onclick = Bet
// document.body.appendChild(BetDiv);

// const HitDiv = document.createElement('button')
// HitDiv.innerHTML = 'Hit'
// HitDiv.onclick = Hit
// document.body.appendChild(HitDiv);

// const splitDiv = document.createElement('button')
// splitDiv.innerHTML = 'Split'
// splitDiv.onclick = split
// document.body.appendChild(splitDiv);

// const standDiv = document.createElement('button')
// standDiv.innerHTML = 'Stand'
// standDiv.onclick = Stand
// document.body.appendChild(standDiv);

// const highlightDiv = document.createElement('button')
// highlightDiv.innerHTML = 'Highlight'
// highlightDiv.onclick = highlight
// document.body.appendChild(highlightDiv);
