import {
  app
} from './appPixi.js'
import {
  settings
} from './settings.js'
import {
  spriteSettings
} from './utility.js'
import {
  promiseAssets
} from './assetsLoad.js'
const {
  PIXI
} = window

let uiCreated = false

const appWidth = app.screen.width
const appHeight = app.screen.height

// const appAspectRatio = app.screen.width / app.screen.height

const appAspectRatioX = appWidth / 1920
// const appAspectRatioY = appHeight / 1080

const CardXScale = appAspectRatioX * 0.8

const cardsInitialPos = {
  x: appWidth * 0.9,
  y: -0
}

const containers = {
  rootContainer: new PIXI.Container(),
  bgContainer: new PIXI.Container(),
  cardsContainer: new PIXI.Container(),
  HUDContainer: new PIXI.Container()
}

const gameAssets = {
  Background: new PIXI.Sprite(),
  cachedCardTexture: [],
  dealerCard: [],
  playerCard: [],
  splitPlayerCardL: {
    Deck: [],
    Stand: false
  },
  splitPlayerCardR: {
    Deck: [],
    Stand: false
  },
  ribbon: new PIXI.Sprite(),
  ribbonText1: '',
  ribbonText2: '',
  totalDisplay: {
    dealer: {
      graphic: new PIXI.Graphics(),
      text: ''
    },
    player: {
      graphic: new PIXI.Graphics(),
      text: ''
    },
    splittedPlayerL: {
      graphic: new PIXI.Graphics(),
      text: ''
    },
    splittedPlayerR: {
      graphic: new PIXI.Graphics(),
      text: ''
    }
  },
  arrows: {
    rightArrow: new PIXI.Graphics(),
    leftArrow: new PIXI.Graphics()
  },

  AudioSources: {
    flip: '',
    serve: '',
    vanish: ''
  }

}

let flip
let serve
let vanish

const fonts = {
  myriadproFont: {}
}

function createUI (setIsGameUILoaded) {
  if (!uiCreated) {
    setupFonts()
    setupContainers()
    setupGameAssets()
    uiCreated = true
    loadAudios()
  }
  setIsGameUILoaded(true)
}

function setupFonts () {
  fonts.myriadproFont.fontFamily = promiseAssets.myriadpro.family
}

function setupContainers () {
  app.stage.addChild(containers.rootContainer)
  containers.rootContainer.addChild(containers.bgContainer)
  containers.rootContainer.addChild(containers.cardsContainer)
  containers.rootContainer.addChild(containers.HUDContainer)
}

function setupGameAssets () {
  cacheCards()
  createBG()
  createTotalIndex()
  arrowHighlighter()
}

function createBG () {
  gameAssets.Background = spriteSettings(gameAssets.Background, PIXI.Assets.get('completeAssets').textures.Background, containers.bgContainer)
  gameAssets.Background.width = appWidth
  gameAssets.Background.height = appHeight
  gameAssets.Background.position.set(appWidth / 2, appHeight / 2)

  if (window.innerWidth < 450) {
    gameAssets.Background.visible = false
  } else {
    gameAssets.Background.visible = true
  }

  gameAssets.ribbon = spriteSettings(gameAssets.ribbon, PIXI.Assets.get('completeAssets').textures.ribbon, containers.bgContainer)
  gameAssets.ribbon.position.set(appWidth / 2, appHeight * 0.45)
  gameAssets.ribbon.scale.set(appAspectRatioX * 0.7)

  gameAssets.ribbonText1 = new PIXI.Text('BLACKJACK PAYS 3 TO 2', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 20
  }))
  gameAssets.ribbonText1.anchor.set(0.5)
  gameAssets.ribbonText1.scale.set(2.5)
  gameAssets.ribbonText1.tint = '0xa8b1be'
  gameAssets.ribbon.addChild(gameAssets.ribbonText1)

  gameAssets.ribbonText2 = new PIXI.Text('INSURANCE PAYS 2 TO 1', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 20
  }))
  gameAssets.ribbonText2.anchor.set(0.5)
  gameAssets.ribbonText2.position.set(0, gameAssets.ribbon.height + gameAssets.ribbonText2.height * 2)

  gameAssets.ribbonText2.scale.set(2.5)
  gameAssets.ribbonText2.tint = '0xa8b1be'
  gameAssets.ribbon.addChild(gameAssets.ribbonText2)

  // containers.bgContainer.addChild(gameAssets.ribbonText2)
  // gameAssets.ribbonText2.scale.set(appAspectRatioX * 0.9)
  // gameAssets.ribbonText2.anchor.set(0.5)
  // let width2 = gameAssets.ribbonText2.width
  // gameAssets.ribbonText2.position.set(appWidth * 0.5, appHeight * 0.51)

  // Setting Up Deck at top
  for (let index = 0; index < 4; index++) {
    const cardDeck = new PIXI.Sprite(gameAssets.cachedCardTexture[54])
    cardDeck.scale.set(CardXScale)
    cardDeck.position.set(appWidth * 0.8, (index * -3) - cardDeck.height * 0.6)
    containers.bgContainer.addChild(cardDeck)
  }
}

function createTotalIndex () {
  //= ============Player======================================
  gameAssets.totalDisplay.player.graphic.lineStyle(0)
  gameAssets.totalDisplay.player.graphic.beginFill(0xFFFFFF, 0.9)
  gameAssets.totalDisplay.player.graphic.tint = '0x44475F'
  gameAssets.totalDisplay.player.graphic.drawRoundedRect(0, 0, 40, 15, 16)
  gameAssets.totalDisplay.player.graphic.endFill()
  containers.HUDContainer.addChild(gameAssets.totalDisplay.player.graphic)
  gameAssets.totalDisplay.player.graphic.scale.set(appAspectRatioX * 3)
  gameAssets.totalDisplay.player.graphic.position.set(appWidth / 2, appHeight / 2)

  gameAssets.totalDisplay.player.text = new PIXI.Text('', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50,
    fontWeight: 'bold'
  }))
  gameAssets.totalDisplay.player.text.anchor.set(0.5)
  gameAssets.totalDisplay.player.text.scale.set(0.6 * appAspectRatioX)
  gameAssets.totalDisplay.player.text.position.set(gameAssets.totalDisplay.player.graphic.width / 2.5, gameAssets.totalDisplay.player.graphic.height / 2.5)
  gameAssets.totalDisplay.player.graphic.addChild(gameAssets.totalDisplay.player.text)
  gameAssets.totalDisplay.player.graphic.visible = false

  //= ===========dealer=============================
  gameAssets.totalDisplay.dealer.graphic.lineStyle(0)
  gameAssets.totalDisplay.dealer.graphic.beginFill(0xFFFFFF, 1)
  gameAssets.totalDisplay.dealer.graphic.tint = '0x44475F'
  gameAssets.totalDisplay.dealer.graphic.drawRoundedRect(0, 0, 40, 15, 16)
  gameAssets.totalDisplay.dealer.graphic.endFill()
  containers.HUDContainer.addChild(gameAssets.totalDisplay.dealer.graphic)
  gameAssets.totalDisplay.dealer.graphic.scale.set(appAspectRatioX * 3)
  gameAssets.totalDisplay.dealer.graphic.position.set(appWidth / 2, 0)

  gameAssets.totalDisplay.dealer.text = new PIXI.Text('', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50,
    fontWeight: 'bold'
  }))
  gameAssets.totalDisplay.dealer.text.anchor.set(0.5)
  gameAssets.totalDisplay.dealer.text.scale.set(0.6 * appAspectRatioX)
  gameAssets.totalDisplay.dealer.text.position.set(gameAssets.totalDisplay.dealer.graphic.width / 2.5, gameAssets.totalDisplay.dealer.graphic.height / 2.5)
  gameAssets.totalDisplay.dealer.graphic.addChild(gameAssets.totalDisplay.dealer.text)

  gameAssets.totalDisplay.dealer.graphic.visible = false

  //= ===Splitted Player L==============================================
  gameAssets.totalDisplay.splittedPlayerL.graphic.lineStyle(0)
  gameAssets.totalDisplay.splittedPlayerL.graphic.beginFill(0xFFFFFF, 1)
  gameAssets.totalDisplay.splittedPlayerL.graphic.tint = '0x44475F'
  gameAssets.totalDisplay.splittedPlayerL.graphic.drawRoundedRect(0, 0, 40, 15, 16)
  gameAssets.totalDisplay.splittedPlayerL.graphic.endFill()
  containers.HUDContainer.addChild(gameAssets.totalDisplay.splittedPlayerL.graphic)
  gameAssets.totalDisplay.splittedPlayerL.graphic.scale.set(appAspectRatioX * 3)
  gameAssets.totalDisplay.splittedPlayerL.graphic.position.set(appWidth / 2, appHeight / 2)

  gameAssets.totalDisplay.splittedPlayerL.text = new PIXI.Text('', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50,
    fontWeight: 'bold'
  }))
  gameAssets.totalDisplay.splittedPlayerL.text.anchor.set(0.5)
  gameAssets.totalDisplay.splittedPlayerL.text.scale.set(0.6 * appAspectRatioX)
  gameAssets.totalDisplay.splittedPlayerL.text.position.set(gameAssets.totalDisplay.splittedPlayerL.graphic.width / 2.5, gameAssets.totalDisplay.splittedPlayerL.graphic.height / 2.5)
  gameAssets.totalDisplay.splittedPlayerL.graphic.addChild(gameAssets.totalDisplay.splittedPlayerL.text)
  gameAssets.totalDisplay.splittedPlayerL.graphic.visible = false

  //= ==========Splitted Player R ================================================
  gameAssets.totalDisplay.splittedPlayerR.graphic.lineStyle(0)
  gameAssets.totalDisplay.splittedPlayerR.graphic.beginFill(0xFFFFFF, 1)
  gameAssets.totalDisplay.splittedPlayerR.graphic.tint = '0x44475F'
  gameAssets.totalDisplay.splittedPlayerR.graphic.drawRoundedRect(0, 0, 40, 15, 16)
  gameAssets.totalDisplay.splittedPlayerR.graphic.endFill()
  containers.HUDContainer.addChild(gameAssets.totalDisplay.splittedPlayerR.graphic)
  gameAssets.totalDisplay.splittedPlayerR.graphic.scale.set(appAspectRatioX * 3)
  gameAssets.totalDisplay.splittedPlayerR.graphic.position.set(appWidth / 2, appHeight / 2)

  gameAssets.totalDisplay.splittedPlayerR.text = new PIXI.Text('', new PIXI.TextStyle({
    fontFamily: fonts.myriadproFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50,
    fontWeight: 'bold'
  }))
  gameAssets.totalDisplay.splittedPlayerR.text.anchor.set(0.5)
  gameAssets.totalDisplay.splittedPlayerR.text.scale.set(0.6 * appAspectRatioX)
  gameAssets.totalDisplay.splittedPlayerR.text.position.set(gameAssets.totalDisplay.splittedPlayerR.graphic.width / 2.5, gameAssets.totalDisplay.splittedPlayerR.graphic.height / 2.5)
  gameAssets.totalDisplay.splittedPlayerR.graphic.addChild(gameAssets.totalDisplay.splittedPlayerR.text)
  gameAssets.totalDisplay.splittedPlayerR.graphic.visible = false
}

function cacheCards () {
  const variab = sortFrames(Object.keys((PIXI.Assets.get('completeAssets').data.frames)))
  for (const val of variab) {
    gameAssets.cachedCardTexture.push(PIXI.Assets.get('completeAssets').textures[val])
  }
}

function generateNewCard (ID, boolShow) {
  serve.play()
  const card = {
    cover: new PIXI.Sprite(gameAssets.cachedCardTexture[54]),
    ID: new PIXI.Sprite(gameAssets.cachedCardTexture[ID]),
    highlighter: new PIXI.Graphics(),
    show: boolShow,
    scale: 1,
    destroy: false
  }
  card.cover.anchor.set(0.5)
  card.ID.anchor.set(0.5)

  card.cover.scale.set(CardXScale)
  // card.cover.scale.set(2 * appAspectRatioX, 1.8 * appAspectRatioX)
  card.ID.scale.set(CardXScale)

  containers.cardsContainer.addChild(card.cover)
  containers.cardsContainer.addChild(card.ID)
  containers.cardsContainer.addChild(card.highlighter)

  card.cover.position.set(cardsInitialPos.x, cardsInitialPos.y)

  // HIghLighter
  const width = card.ID.width
  const height = card.ID.height

  const xPos = card.ID.position.x
  const yPos = card.ID.position.y

  const highlightWidth = 5

  card.highlighter.beginFill(0, 0.01)
  card.highlighter.lineStyle(highlightWidth, 0xFFFFFF, 1)
  card.highlighter.drawRoundedRect(xPos - (width / 2), yPos - (height / 2), width, height, 8)
  card.highlighter.endFill()

  card.highlighter.width = width + highlightWidth * 1.45
  card.highlighter.height = height + highlightWidth * 1.45

  card.ID.visible = false
  card.highlighter.visible = false

  return card
}

function arrowHighlighter () {
  gameAssets.arrows.rightArrow.lineStyle(4, settings.Color.Blue)
  gameAssets.arrows.rightArrow.moveTo(0, 0)
  gameAssets.arrows.rightArrow.lineTo(10, 10)
  gameAssets.arrows.rightArrow.lineTo(0, 20)
  containers.HUDContainer.addChild(gameAssets.arrows.rightArrow)
  gameAssets.arrows.rightArrow.scale.set(appAspectRatioX * 2)

  gameAssets.arrows.leftArrow.lineStyle(4, settings.Color.Blue)
  gameAssets.arrows.leftArrow.moveTo(0, 0)
  gameAssets.arrows.leftArrow.lineTo(-10, 10)
  gameAssets.arrows.leftArrow.lineTo(0, 20)
  containers.HUDContainer.addChild(gameAssets.arrows.leftArrow)
  gameAssets.arrows.leftArrow.scale.set(appAspectRatioX * 2)

  gameAssets.arrows.rightArrow.visible = false
  gameAssets.arrows.leftArrow.visible = false

  gameAssets.arrows.rightArrow.position.set(-100, -100)
  gameAssets.arrows.leftArrow.position.set(-100, -100)
}

function loadAudios () {
  serve = PIXI.sound.Sound.from('/music/Game/BlackJack/serve.mp3')
  flip = PIXI.sound.Sound.from('/music/Game/BlackJack/flip.mp3')
  vanish = PIXI.sound.Sound.from('/music/Game/BlackJack/vanish.mp3')
}

function sortFrames (unsortedArray) {
  unsortedArray.sort((a, b) => {
    if (a < b) {
      return -1
    }
    if (a > b) {
      return 1
    }
    return 0
  })

  unsortedArray.sort((a, b) => {
    if (a.length < b.length) {
      return -1
    }
    if (a.length > b.length) {
      return 1
    }
    return 0
  })

  return unsortedArray
}

export {
  containers,
  gameAssets,
  createUI,
  uiCreated,
  generateNewCard,
  cardsInitialPos,
  CardXScale,
  createTotalIndex,
  serve,
  flip,
  vanish
}
