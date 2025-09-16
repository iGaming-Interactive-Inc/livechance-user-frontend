import * as UI from './gameUI.js'
import {
  app
} from './appPixi.js'
import {
  dealerCardTranformSetting,
  playerCardTranformSetting,
  splitLeftCardTranformSetting,
  splitRightCardTranformSetting
} from './cardTransform.js'
import {
  settings
} from './settings.js'

let boolShow = true
let boolPlayerStand = false

const cardSpeed = 0.08

let isCardSplitted = false
let turnManager = 0

let boolAnimation = true
let boolInstantbet = false

let timeToHighlight = 0

let destroy = false

let boolSplitServing = false

function startGame (deck, initialTotals) { // or Serve a card
  serveCards(deck, initialTotals)
}

function toggleAnimationFn (bool) {
  boolAnimation = bool
  timeToHighlight = boolAnimation ? 1000 : 500
}

function toggleInstantBetFn (bool) {
  boolInstantbet = bool
  timeToHighlight = boolInstantbet ? 0 : 1000
}

function serveCards (deck, totals) {
  console.log('Serve Card =', totals)
  if (!boolInstantbet) {
    let callCount = 0
    // const count = 0
    const repeater = setInterval(function () {
      if (callCount < 4) {
        if (callCount === 3) {
          boolShow = false
        }
        const card = UI.generateNewCard(deck[callCount], boolShow)
        if (callCount % 2 === 0) {
          UI.gameAssets.playerCard.push(card)
          console.log('Player hand')
        } else {
          UI.gameAssets.dealerCard.push(card)
          console.log('Dealer hand')
        }
        // boolFlip=false
        boolShow = true
        callCount += 1
      } else {
        clearInterval(repeater)
      }

      if (callCount < 4) {
        if (callCount === 3) {
          setTimeout(function () { updateTotalOfCards('player', totals[1]) }, 700)
        } else if (callCount === 1) {
          setTimeout(function () { updateTotalOfCards('player', totals[0]) }, 700)
        } else if (callCount === 2) {
          setTimeout(function () { updateTotalOfCards('dealer', totals[2]) }, 700)
        }
      }
    }, 700)

    // let highlightTime = 0
    // if (boolAnimation && !boolInstantbet) {
    //   highlightTime = 800
    // }

    // const repeater2 = setInterval(function () {
    //   if (boolAnimation && !boolInstantbet) {
    //     if (count == 0) {
    //       highlightTime = 20000
    //     } else if (count == 1) {
    //       highlightTime = 0
    //     } else if (count == 2) {
    //       highlightTime = 0
    //     } else if (count == 3) {
    //       highlightTime = 0
    //     }
    //   }
    //   // if (count < 3) {
    //   //     if (!count == 0)
    //   //         updateTotalOfCards('player', totals[count - 1])
    //   //     count += 1
    //   // } else {
    //   //     clearInterval(repeater2)
    //   // }
    // }, highlightTime)
  } else if (boolInstantbet) {
    for (let index = 0; index < 4; index++) {
      if (index === 3) {
        boolShow = false
      }

      const card = UI.generateNewCard(deck[index], boolShow)
      if (boolShow) {
        card.ID.visible = true
        card.cover.visible = false
        card.ID.scale.set(UI.CardXScale)
        card.cover.scale.set(0)
      }
      if (index % 2 === 0) {
        UI.gameAssets.playerCard.push(card)
      } else {
        UI.gameAssets.dealerCard.push(card)
      }

      boolShow = true
    }
    updateTotalOfCards('player', totals[1])
  }
}

function lateEntry (deck, isCardSplit, playerDeck) {
  // boolAnimation = false
  // boolInstantbet = true
  // setValuesToInitial()
  resetCards()
  UI.gameAssets.splitPlayerCardR.Stand = playerDeck
  UI.gameAssets.splitPlayerCardL.Stand = false
  for (let index = 0; index < deck.dealer.length; index++) {
    if (index === 1) {
      boolShow = false
    }
    const card = UI.generateNewCard(deck.dealer[index], boolShow)
    UI.gameAssets.dealerCard.push(card)
    boolShow = true
  }
  isCardSplitted = isCardSplit

  if (isCardSplitted) {
    for (let index = 0; index < deck.splitLeft.length; index++) {
      const card = UI.generateNewCard(deck.splitLeft[index], true)
      UI.gameAssets.splitPlayerCardL.Deck.push(card)
    }
    for (let index = 0; index < deck.splitRight.length; index++) {
      const card = UI.generateNewCard(deck.splitRight[index], true)
      UI.gameAssets.splitPlayerCardR.Deck.push(card)
    }
    playerDeck ? onCardClick(0) : onCardClick(1)
  } else {
    for (let index = 0; index < deck.player.length; index++) {
      const card = UI.generateNewCard(deck.player[index], true)
      UI.gameAssets.playerCard.push(card)
    }
  }

  // onCardClick(playerDeck)
  //   boolAnimation = true
  //   boolInstantbet = false
}

function hitCard (ID, turnM = turnManager) {
  const card = UI.generateNewCard(ID, true)
  UI.serve.play()

  if (!isCardSplitted) {
    if (boolPlayerStand) {
      UI.gameAssets.dealerCard.push(card)
    } else {
      UI.gameAssets.playerCard.push(card)
    }
  } else {
    if (turnM === 1) {
      UI.gameAssets.splitPlayerCardR.Deck.push(card)
      if (!boolSplitServing) {
        highlightCards(UI.gameAssets.splitPlayerCardR.Deck, settings.Color.Blue)
        // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = settings.Color.Blue
        removeHighlightCards(UI.gameAssets.splitPlayerCardL.Deck)
        // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = '0x44475F'
      }
    } else if (turnM === 0) {
      UI.gameAssets.splitPlayerCardL.Deck.push(card)
      if (!boolSplitServing) {
        highlightCards(UI.gameAssets.splitPlayerCardL.Deck, settings.Color.Blue)
        // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = settings.Color.Blue
        removeHighlightCards(UI.gameAssets.splitPlayerCardR.Deck)
        // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = '0x44475F'
      }
    } else if (turnM === 2) {
      UI.gameAssets.dealerCard.push(card)
    }
  }

  if (boolInstantbet) {
    card.ID.visible = true
    card.cover.visible = false
    card.ID.scale.set(UI.CardXScale)
    card.cover.scale.set(0)
  }
}

function playerStand () {
  boolPlayerStand = true
  if (isCardSplitted) {
    if (turnManager) {
      UI.gameAssets.splitPlayerCardR.Stand = true
      turnManager = 0
      if (!UI.gameAssets.splitPlayerCardL.Stand) {
        highlightCards(UI.gameAssets.splitPlayerCardL.Deck, settings.Color.Blue)
      }
      // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = settings.Color.Blue
      removeHighlightCards(UI.gameAssets.splitPlayerCardR.Deck)
      // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = '0x44475F'
    } else {
      UI.gameAssets.splitPlayerCardL.Stand = true
      turnManager = 1
      if (!UI.gameAssets.splitPlayerCardR.Stand) {
        highlightCards(UI.gameAssets.splitPlayerCardR.Deck, settings.Color.Blue)
      }
      // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = settings.Color.Blue
      removeHighlightCards(UI.gameAssets.splitPlayerCardL.Deck)
      // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = '0x44475F'
    }
    boolPlayerStand = false
  }
  if (UI.gameAssets.splitPlayerCardL.Stand && UI.gameAssets.splitPlayerCardR.Stand) {
    //  isCardSplitted = false
    boolPlayerStand = true
  }
}

function stopGame () {
  // UI.gameAssets.dealerCard
}

function addBordertoCards (deck, color) {
  if (deck === 'player') {
    setTimeout(() => {
      highlightCards(UI.gameAssets.playerCard, color)
      // UI.gameAssets.totalDisplay.player.graphic.tint = color
      if (color === '2096928') { UI.gameAssets.totalDisplay.player.text.tint = '0x000000' } else { UI.gameAssets.totalDisplay.player.text.tint = '0xFFFFFF' }
    }, timeToHighlight * 0.4)
  } else if (deck === 'dealer') {
    highlightCards(UI.gameAssets.dealerCard, color)
    // UI.gameAssets.totalDisplay.dealer.graphic.tint = color
    if (color === '2096928') { UI.gameAssets.totalDisplay.dealer.text.tint = '0x000000' } else { UI.gameAssets.totalDisplay.dealer.text.tint = '0xFFFFFF' }
  } else if (deck === 'splitLeft') {
    setTimeout(() => {
      highlightCards(UI.gameAssets.splitPlayerCardL.Deck, color)

      if (color === '31743') {
        UI.gameAssets.arrows.rightArrow.visible = true
        UI.gameAssets.arrows.leftArrow.visible = true
      }
      // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = color
      if (color === '2096928') { UI.gameAssets.totalDisplay.splittedPlayerL.text.tint = '0x000000' } else { UI.gameAssets.totalDisplay.splittedPlayerL.text.tint = '0xFFFFFF' }
    }, timeToHighlight * 0.4)
  } else if (deck === 'splitRight') {
    setTimeout(() => {
      highlightCards(UI.gameAssets.splitPlayerCardR.Deck, color)
      if (color === '31743') {
        UI.gameAssets.arrows.rightArrow.visible = true
        UI.gameAssets.arrows.leftArrow.visible = true
      }
      // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = color
      if (color === '2096928') { UI.gameAssets.totalDisplay.splittedPlayerR.text.tint = '0x000000' } else { UI.gameAssets.totalDisplay.splittedPlayerR.text.tint = '0xFFFFFF' }
    }, timeToHighlight * 0.4)
  }
}

function removeBordertoCards (deck) {
  if (deck === 'player') {
    removeHighlightCards(UI.gameAssets.playerCard)
    // UI.gameAssets.totalDisplay.player.graphic.tint = 0x44475F
  } else if (deck === 'dealer') {
    removeHighlightCards(UI.gameAssets.dealerCard)
    // UI.gameAssets.totalDisplay.dealer.graphic.tint = 0x44475F
  } else if (deck === 'splitLeft') {
    removeHighlightCards(UI.gameAssets.splitPlayerCardL.Deck)
    // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = 0x44475F

    UI.gameAssets.arrows.rightArrow.visible = false
    UI.gameAssets.arrows.leftArrow.visible = false
  } else if (deck === 'splitRight') {
    removeHighlightCards(UI.gameAssets.splitPlayerCardR.Deck)
    // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = 0x44475F

    UI.gameAssets.arrows.rightArrow.visible = false
    UI.gameAssets.arrows.leftArrow.visible = false
  }
}

function highlightCards (deck, color) {
  const cardArray = deck

  for (let index = 0; index < cardArray?.length; index++) {
    cardArray[index].highlighter.visible = true
    cardArray[index].highlighter.tint = color
  }
}

function removeHighlightCards (deck) {
  const cardArray = deck
  for (let index = 0; index < cardArray.length; index++) {
    cardArray[index].highlighter.visible = false
  }
}

function setValuesToInitial (isPlaySound) {
  if (UI.gameAssets.dealerCard.length > 0) {
    destroy = true
    if (isPlaySound) UI.vanish.play()
  } else {
    destroy = false
  }

  if (boolInstantbet) {
    resetCards()
  } else if (!boolAnimation) {
    resetCards()
  } else {
    if (destroy) {
      let callCount = 0
      let callCount2 = 0
      let callCount3 = 0
      let callCount4 = 0

      if (isCardSplitted) {
        const repeater3 = setInterval(function () {
          if (callCount3 < UI.gameAssets.splitPlayerCardL.Deck.length) {
            UI.gameAssets.splitPlayerCardL.Deck[callCount3].destroy = true
            callCount3 += 1
          } else {
            clearInterval(repeater3)
            resetCards()
          }
        }, 100)

        const repeater4 = setInterval(function () {
          if (callCount4 < UI.gameAssets.splitPlayerCardR.Deck.length) {
            UI.gameAssets.splitPlayerCardR.Deck[callCount4].destroy = true
            callCount4 += 1
          } else {
            clearInterval(repeater4)
            resetCards()
          }
        }, 100)
      }
      if (!isCardSplitted) {
        const repeater2 = setInterval(function () {
          if (callCount2 < UI.gameAssets.playerCard.length) {
            UI.gameAssets.playerCard[callCount2].destroy = true
            callCount2 += 1
          } else {
            clearInterval(repeater2)
            resetCards()
          }
        }, 100)
      }

      const repeater = setInterval(function () {
        if (callCount < UI.gameAssets.dealerCard.length) {
          UI.gameAssets.dealerCard[callCount].destroy = true
          callCount += 1
        } else {
          clearInterval(repeater)
        }
      }, 100)
    }
  }
}

function resetCards () {
  // UI.containers.cardsContainer.alpha = 1
  // UI.containers.cardsContainer.position.set(0)
  // UI.containers.HUDContainer.alpha = 1
  // UI.containers.HUDContainer.position.set(0)
  UI.gameAssets.dealerCard = []
  UI.gameAssets.playerCard = []
  UI.gameAssets.splitPlayerCardL.Deck = []
  UI.gameAssets.splitPlayerCardR.Deck = []
  console.log('Reset')

  while (UI.containers.cardsContainer.children[0]) {
    UI.containers.cardsContainer.children[0].destroy()
  }

  boolShow = true
  boolPlayerStand = false
  isCardSplitted = false
  turnManager = 0

  UI.gameAssets.splitPlayerCardL.Stand = false
  UI.gameAssets.splitPlayerCardR.Stand = false

  // UI.gameAssets.totalDisplay.player.text.tint = '0xFFFFFF'
  // UI.gameAssets.totalDisplay.dealer.text.tint = '0xFFFFFF'
  // UI.gameAssets.totalDisplay.splittedPlayerL.text.tint = '0xFFFFFF'
  // UI.gameAssets.totalDisplay.splittedPlayerR.text.tint = '0xFFFFFF'

  // UI.gameAssets.totalDisplay.player.graphic.tint = '0x44475F'
  // UI.gameAssets.totalDisplay.dealer.graphic.tint = '0x44475F'
  // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = '0x44475F'
  // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = '0x44475F'

  UI.gameAssets.totalDisplay.player.graphic.alpha = 1
  UI.gameAssets.totalDisplay.dealer.graphic.alpha = 1
  UI.gameAssets.totalDisplay.splittedPlayerL.graphic.alpha = 1
  UI.gameAssets.totalDisplay.splittedPlayerR.graphic.alpha = 1

  // UI.gameAssets.totalDisplay.player.text.text = ''
  // UI.gameAssets.totalDisplay.dealer.text.text = ''
  // UI.gameAssets.totalDisplay.splittedPlayerL.text.text = ''
  // UI.gameAssets.totalDisplay.splittedPlayerR.text.text = ''

  // removeBordertoCards('player')
  // removeBordertoCards('dealer')
  // removeBordertoCards('splitLeft')
  // removeBordertoCards('splitRight')
}

function showCardID (id) {
  // UI.gameAssets.dealerCard[1].ID.textures.

  UI.gameAssets.dealerCard[1].ID.texture = UI.gameAssets.cachedCardTexture[id]
  UI.gameAssets.dealerCard[1].show = true
}

function distance (currentPos, targetPos) {
  let distance = Math.pow((targetPos.x - currentPos.x), 2) + Math.pow((targetPos.y - currentPos.y), 2)
  distance = Math.sqrt(distance)
  return distance
}

function moveTowards (currentPos, targetPos, speed) {
  if (boolAnimation && !boolInstantbet) {
    const xDirection = targetPos.x - currentPos.x
    const yDirection = targetPos.y - currentPos.y
    currentPos.x += (xDirection * speed)
    currentPos.y += (yDirection * speed)
  } else if (boolInstantbet || !boolAnimation) {
    currentPos.x = targetPos.x
    currentPos.y = targetPos.y
  }
  return currentPos
}

function setAudioVolume (i) {
  UI.serve.volume = parseFloat(i)
  UI.flip.volume = parseFloat(i)
  UI.vanish.volume = parseFloat(i)

  console.log('audio=' + i)
}

function rotateCard (cardObj, speed) {
  if (!cardObj.ID.visible && UI.flip && !UI.flip.isPlaying) { UI.flip.play() }
  if (!boolInstantbet && boolAnimation) {
    if (cardObj.cover.scale.x >= 0) {
      cardObj.cover.scale.x -= speed
      cardObj.ID.scale.x -= speed
    }
    if (cardObj.cover.scale.x <= 0 && cardObj.ID.scale.x <= UI.CardXScale) {
      cardObj.cover.visible = false
      cardObj.ID.visible = true
      cardObj.ID.scale.x += speed
      cardObj.ID.scale.x = Math.min(cardObj.ID.scale.x, UI.CardXScale)
    }
  } else if (boolInstantbet) {
    cardObj.ID.visible = true
    cardObj.cover.visible = false
    cardObj.ID.scale.set(UI.CardXScale)
    cardObj.cover.scale.x = 0
  } else if (!boolAnimation && !boolInstantbet) {
    if (cardObj.scale >= 0) {
      cardObj.scale -= 0.05
    }
    if (cardObj.scale <= 0) {
      cardObj.cover.visible = false
      cardObj.cover.scale.x = 0
      cardObj.ID.scale.x = 0
      cardObj.ID.visible = true
      cardObj.ID.scale.x = UI.CardXScale
    }
  }
}

function splitCards () {
  for (let index = 0; index < UI.gameAssets.playerCard.length; index++) {
    // UI.gameAssets.playerCard[index].ID.interactive = true
    // UI.gameAssets.playerCard[index].ID.cursor = 'pointer'
    if (index % 2 === 0) {
      UI.gameAssets.splitPlayerCardL.Deck.push(UI.gameAssets.playerCard[index])
      UI.gameAssets.playerCard[index].ID.on('pointerdown', () => {
        // onCardClick(0)
      })
    } else {
      UI.gameAssets.splitPlayerCardR.Deck.push(UI.gameAssets.playerCard[index])
      UI.gameAssets.playerCard[index].ID.on('pointerdown', () => {
        // onCardClick(1)
      })
    }
  }

  // onCardClick(1)
  turnManager = 1
  UI.gameAssets.playerCard = []
  isCardSplitted = true
}

function onCardClick (s) {
  turnManager = s
  if (s) {
    highlightCards(UI.gameAssets.splitPlayerCardR.Deck, settings.Color.Blue)
    // UI.gameAssets.totalDisplay.splittedPlayerR.graphic.tint = settings.Color.Blue
  } else {
    highlightCards(UI.gameAssets.splitPlayerCardL.Deck, settings.Color.Blue)
    // UI.gameAssets.totalDisplay.splittedPlayerL.graphic.tint = settings.Color.Blue
  }
  UI.gameAssets.arrows.leftArrow.visible = true
  UI.gameAssets.arrows.rightArrow.visible = true
}

function updateTotalOfCards (deck, text) {
  if (deck === 'player') {
    UI.gameAssets.totalDisplay.player.text.text = text
    if (text.length > 2) {
      UI.gameAssets.totalDisplay.player.graphic.longerShape(UI.gameAssets.totalDisplay.player.text)
    } else {
      UI.gameAssets.totalDisplay.player.graphic.reset()
    }
  } else if (deck === 'dealer') {
    UI.gameAssets.totalDisplay.dealer.text.text = text
    if (text.length > 2) {
      UI.gameAssets.totalDisplay.dealer.graphic.longerShape(UI.gameAssets.totalDisplay.dealer.text)
    } else {
      UI.gameAssets.totalDisplay.dealer.graphic.reset()
    }
  } else if (deck === 'splitLeft') {
    UI.gameAssets.totalDisplay.splittedPlayerL.text.text = text
    if (text.length > 2) {
      UI.gameAssets.totalDisplay.splittedPlayerL.graphic.longerShape(UI.gameAssets.totalDisplay.splittedPlayerL.text)
    } else {
      UI.gameAssets.totalDisplay.splittedPlayerL.graphic.reset()
    }
  } else if (deck === 'splitRight') {
    UI.gameAssets.totalDisplay.splittedPlayerR.text.text = text
    if (text.length > 2) {
      UI.gameAssets.totalDisplay.splittedPlayerR.graphic.longerShape(UI.gameAssets.totalDisplay.splittedPlayerR.text)
    } else {
      UI.gameAssets.totalDisplay.splittedPlayerR.graphic.reset()
    }
  }
}

function updatedSplitServing (bool) {
  boolSplitServing = bool
}

app.ticker.add((delta) => {
  delta = 0.9
  for (let index = 0; index < UI.gameAssets.dealerCard.length; index++) {
    const card = UI.gameAssets.dealerCard[index].cover
    const cardID = UI.gameAssets.dealerCard[index].ID
    const cardHighlighter = UI.gameAssets.dealerCard[index].highlighter

    if (distance(UI.gameAssets.dealerCard[index].cover.position, dealerCardTranformSetting[UI.gameAssets.dealerCard.length - 1][index]) > 0.2) {
      card.position = moveTowards(card.position, dealerCardTranformSetting[UI.gameAssets.dealerCard.length - 1][index], cardSpeed * delta)
      cardID.position = moveTowards(card.position, dealerCardTranformSetting[UI.gameAssets.dealerCard.length - 1][index], cardSpeed * delta)
      cardHighlighter.position = moveTowards(card.position, dealerCardTranformSetting[UI.gameAssets.dealerCard.length - 1][index], cardSpeed * delta)
    } else {
      if (UI.gameAssets.dealerCard[index].show) {
        rotateCard(UI.gameAssets.dealerCard[index], 0.1)
      }
    }
  }

  for (let index = 0; index < UI.gameAssets.playerCard.length; index++) {
    const card = UI.gameAssets.playerCard[index].cover
    const cardID = UI.gameAssets.playerCard[index].ID
    const cardHighlighter = UI.gameAssets.playerCard[index].highlighter

    if (distance(UI.gameAssets.playerCard[index].cover.position, playerCardTranformSetting[UI.gameAssets.playerCard.length - 1][index]) > 0.2) {
      card.position = moveTowards(card.position, playerCardTranformSetting[UI.gameAssets.playerCard.length - 1][index], cardSpeed * delta)
      cardID.position = moveTowards(card.position, playerCardTranformSetting[UI.gameAssets.playerCard.length - 1][index], cardSpeed * delta)
      cardHighlighter.position = moveTowards(card.position, playerCardTranformSetting[UI.gameAssets.playerCard.length - 1][index], cardSpeed * delta)
    } else {
      if (UI.gameAssets.playerCard[index].show) {
        rotateCard(UI.gameAssets.playerCard[index], 0.1)
      }
    }
  }

  for (let index = 0; index < UI.gameAssets.splitPlayerCardL.Deck.length; index++) {
    const card = UI.gameAssets.splitPlayerCardL.Deck[index].cover
    const cardID = UI.gameAssets.splitPlayerCardL.Deck[index].ID
    const cardHighlighter = UI.gameAssets.splitPlayerCardL.Deck[index].highlighter

    if (distance(UI.gameAssets.splitPlayerCardL.Deck[index].cover.position, splitLeftCardTranformSetting[UI.gameAssets.splitPlayerCardL.Deck.length - 1][index]) > 0.2) {
      card.position = moveTowards(card.position, splitLeftCardTranformSetting[UI.gameAssets.splitPlayerCardL.Deck.length - 1][index], cardSpeed * delta)
      cardID.position = moveTowards(card.position, splitLeftCardTranformSetting[UI.gameAssets.splitPlayerCardL.Deck.length - 1][index], cardSpeed * delta)
      cardHighlighter.position = moveTowards(card.position, splitLeftCardTranformSetting[UI.gameAssets.splitPlayerCardL.Deck.length - 1][index], cardSpeed * delta)
    } else {
      if (UI.gameAssets.splitPlayerCardL.Deck[index].show) {
        rotateCard(UI.gameAssets.splitPlayerCardL.Deck[index], 0.1)

        cardHighlighter.width = cardID.width
        cardHighlighter.height = cardID.height
      }
      if (turnManager === 0) {
        if (index === UI.gameAssets.splitPlayerCardL.Deck.length - 1) {
          UI.gameAssets.arrows.leftArrow.position.x = cardID.position.x + cardHighlighter.width * 0.7
          UI.gameAssets.arrows.leftArrow.position.y = (UI.gameAssets.splitPlayerCardL.Deck[0].ID.position.y)

          //  let pos= {x:cardID.position.x+cardHighlighter.width*0.7, y: (UI.gameAssets.splitPlayerCardL.Deck[0].ID.position.y)}
          //   UI.gameAssets.arrows.leftArrow.position=moveTowards(UI.gameAssets.arrows.leftArrow.position,
          //    pos ,cardSpeed * delta )
        }
        if (index === 0) {
          UI.gameAssets.arrows.rightArrow.position.x = cardID.position.x - cardHighlighter.width * 0.7
          UI.gameAssets.arrows.rightArrow.position.y =
            (UI.gameAssets.splitPlayerCardL.Deck[0].ID.position.y)

          //   pos= {x:cardID.position.x-cardHighlighter.width*0.7, y: (UI.gameAssets.splitPlayerCardL.Deck[0].ID.position.y)}
          //     UI.gameAssets.arrows.rightArrow.position=moveTowards(UI.gameAssets.arrows.rightArrow.position,
          //      pos ,cardSpeed * delta )
        }
      }
    }
  }

  for (let index = 0; index < UI.gameAssets.splitPlayerCardR.Deck.length; index++) {
    const card = UI.gameAssets.splitPlayerCardR.Deck[index].cover
    const cardID = UI.gameAssets.splitPlayerCardR.Deck[index].ID
    const cardHighlighter = UI.gameAssets.splitPlayerCardR.Deck[index].highlighter

    if (distance(UI.gameAssets.splitPlayerCardR.Deck[index].cover.position, splitRightCardTranformSetting[UI.gameAssets.splitPlayerCardR.Deck.length - 1][index]) > 0.2) {
      card.position = moveTowards(card.position, splitRightCardTranformSetting[UI.gameAssets.splitPlayerCardR.Deck.length - 1][index], cardSpeed * delta)
      cardID.position = moveTowards(card.position, splitRightCardTranformSetting[UI.gameAssets.splitPlayerCardR.Deck.length - 1][index], cardSpeed * delta)
      cardHighlighter.position = moveTowards(card.position, splitRightCardTranformSetting[UI.gameAssets.splitPlayerCardR.Deck.length - 1][index], cardSpeed * delta)
    } else {
      if (UI.gameAssets.splitPlayerCardR.Deck[index].show) {
        rotateCard(UI.gameAssets.splitPlayerCardR.Deck[index], 0.1)

        cardHighlighter.width = cardID.width
        cardHighlighter.height = cardID.height
      }
      if (turnManager === 1) {
        if (index === UI.gameAssets.splitPlayerCardR.Deck.length - 1) {
          UI.gameAssets.arrows.leftArrow.position.x = cardID.position.x + cardHighlighter.width * 0.7
          UI.gameAssets.arrows.leftArrow.position.y = (UI.gameAssets.splitPlayerCardR.Deck[0].ID.position.y)
        }
        if (index === 0) {
          UI.gameAssets.arrows.rightArrow.position.x = cardID.position.x - cardHighlighter.width * 0.7
          UI.gameAssets.arrows.rightArrow.position.y = (UI.gameAssets.splitPlayerCardR.Deck[0].ID.position.y)
        }
      }
    }
  }

  // For total card popup
  if (UI.gameAssets.playerCard.length >= 1) {
    if (UI.gameAssets.totalDisplay.player.text.text) {
      UI.gameAssets.totalDisplay.player.graphic.visible = true
    } else {
      UI.gameAssets.totalDisplay.player.graphic.visible = false
    }
    const x = playerCardTranformSetting[UI.gameAssets.playerCard.length - 1][UI.gameAssets.playerCard.length - 1].x - 220 * UI.CardXScale
    const y = UI.gameAssets.playerCard[0].ID.position.y - UI.gameAssets.playerCard[0].ID.height * 0.5
    const pos = {
      x,
      y
    }

    if (distance(UI.gameAssets.totalDisplay.player.graphic.position, pos) > 0.5) {
      UI.gameAssets.totalDisplay.player.graphic.position = moveTowards(UI.gameAssets.totalDisplay.player.graphic.position, pos, cardSpeed * delta)
    }
  } else {
    UI.gameAssets.totalDisplay.player.graphic.visible = false
  }

  if (UI.gameAssets.dealerCard.length >= 1) {
    if (UI.gameAssets.totalDisplay.dealer.text.text) {
      UI.gameAssets.totalDisplay.dealer.graphic.visible = true
    } else {
      UI.gameAssets.totalDisplay.dealer.graphic.visible = false
    }
    const x = dealerCardTranformSetting[UI.gameAssets.dealerCard.length - 1][UI.gameAssets.dealerCard.length - 1].x - 220 * UI.CardXScale
    const y = UI.gameAssets.dealerCard[0].ID.position.y - UI.gameAssets.dealerCard[0].ID.height * 0.5
    const pos = {
      x,
      y
    }

    if (distance(UI.gameAssets.totalDisplay.dealer.graphic.position, pos) > 0.5) {
      UI.gameAssets.totalDisplay.dealer.graphic.position = moveTowards(UI.gameAssets.totalDisplay.dealer.graphic.position, pos, cardSpeed * delta)
    }
  } else {
    UI.gameAssets.totalDisplay.dealer.graphic.visible = false
  }

  if (UI.gameAssets.splitPlayerCardL.Deck.length >= 1) {
    if (UI.gameAssets.totalDisplay.splittedPlayerL.text.text) {
      UI.gameAssets.totalDisplay.splittedPlayerL.graphic.visible = true
    } else {
      UI.gameAssets.totalDisplay.splittedPlayerL.graphic.visible = false
    }
    const x = splitLeftCardTranformSetting[UI.gameAssets.splitPlayerCardL.Deck.length - 1][UI.gameAssets.splitPlayerCardL.Deck.length - 1].x - 220 * UI.CardXScale
    const y = UI.gameAssets.splitPlayerCardL.Deck[0].ID.position.y - UI.gameAssets.splitPlayerCardL.Deck[0].ID.height * 0.7
    const pos = {
      x,
      y
    }

    if (distance(UI.gameAssets.totalDisplay.splittedPlayerL.graphic.position, pos) > 0.5) {
      UI.gameAssets.totalDisplay.splittedPlayerL.graphic.position = moveTowards(UI.gameAssets.totalDisplay.splittedPlayerL.graphic.position, pos, cardSpeed * delta)
    }
  } else {
    UI.gameAssets.totalDisplay.splittedPlayerL.graphic.visible = false
  }

  if (UI.gameAssets.splitPlayerCardR.Deck.length >= 1) {
    if (UI.gameAssets.totalDisplay.splittedPlayerR.text.text !== 0) {
      UI.gameAssets.totalDisplay.splittedPlayerR.graphic.visible = true
    } else {
      UI.gameAssets.totalDisplay.splittedPlayerR.graphic.visible = false
    }
    const x = splitRightCardTranformSetting[UI.gameAssets.splitPlayerCardR.Deck.length - 1][UI.gameAssets.splitPlayerCardR.Deck.length - 1].x - 220 * UI.CardXScale
    const y = UI.gameAssets.splitPlayerCardR.Deck[0].ID.position.y - UI.gameAssets.splitPlayerCardR.Deck[0].ID.height * 0.5
    const pos = {
      x,
      y
    }

    if (distance(UI.gameAssets.totalDisplay.splittedPlayerR.graphic.position, pos) > 0.5) {
      UI.gameAssets.totalDisplay.splittedPlayerR.graphic.position = moveTowards(UI.gameAssets.totalDisplay.splittedPlayerR.graphic.position, pos, cardSpeed * delta)
    }
  } else {
    UI.gameAssets.totalDisplay.splittedPlayerR.graphic.visible = false
  }

  // if (destroy) {
  // UI.containers.cardsContainer.alpha -= 0.15
  // UI.containers.cardsContainer.position.y += 1
  // UI.containers.HUDContainer.alpha -= 0.15
  // UI.containers.HUDContainer.position.y += 1

  // if (UI.containers.cardsContainer.alpha < 0 && UI.containers.HUDContainer.alpha < 0) {
  //     destroy = false

  // }

  for (let index = 0; index < UI.gameAssets.dealerCard.length; index++) {
    if (UI.gameAssets.dealerCard[index].ID.alpha > 0 && UI.gameAssets.dealerCard[index].destroy) {
      UI.gameAssets.dealerCard[index].ID.alpha -= 0.15
      UI.gameAssets.dealerCard[index].highlighter.alpha -= 0.15
      //  UI.gameAssets.totalDisplay.dealer.graphic.visible=false
    }
  }
  if (!isCardSplitted) {
    for (let index = 0; index < UI.gameAssets.playerCard.length; index++) {
      if (UI.gameAssets.playerCard[index].ID.alpha > 0 && UI.gameAssets.playerCard[index].destroy) {
        UI.gameAssets.playerCard[index].ID.alpha -= 0.15
        UI.gameAssets.playerCard[index].highlighter.alpha -= 0.15
        //   UI.gameAssets.totalDisplay.player.graphic.visible=false
      }
    }
  }
  // if (isCardSplitted) {
  for (let index = 0; index < UI.gameAssets.splitPlayerCardL.Deck.length; index++) {
    if (UI.gameAssets.splitPlayerCardL.Deck[index].ID.alpha > 0 && UI.gameAssets.splitPlayerCardL.Deck[index].destroy) {
      UI.gameAssets.splitPlayerCardL.Deck[index].ID.alpha -= 0.15
      UI.gameAssets.splitPlayerCardL.Deck[index].highlighter.alpha -= 0.15

      //   UI.gameAssets.totalDisplay.splittedPlayerL.graphic.visible=false
    }
  }

  for (let index = 0; index < UI.gameAssets.splitPlayerCardR.Deck.length; index++) {
    if (UI.gameAssets.splitPlayerCardR.Deck[index].ID.alpha > 0 && UI.gameAssets.splitPlayerCardR.Deck[index].destroy) {
      UI.gameAssets.splitPlayerCardR.Deck[index].ID.alpha -= 0.15
      UI.gameAssets.splitPlayerCardR.Deck[index].highlighter.alpha -= 0.15
      //  UI.gameAssets.totalDisplay.splittedPlayerR.graphic.visible=false
    }
  }
  //   }
  // }
})

export {
  startGame,
  setValuesToInitial,
  stopGame,
  showCardID,
  hitCard,
  playerStand,
  highlightCards,
  splitCards,
  addBordertoCards,
  updateTotalOfCards,
  removeBordertoCards,
  boolAnimation,
  boolInstantbet,
  lateEntry,
  toggleAnimationFn,
  toggleInstantBetFn,
  updatedSplitServing, setAudioVolume
}
