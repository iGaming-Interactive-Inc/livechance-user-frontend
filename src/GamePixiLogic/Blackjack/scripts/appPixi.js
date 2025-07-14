const { PIXI } = window

export const app = new PIXI.Application({
  // width: settings.originalWidth,
  // height: settings.originalHeight,
  backgroundColor: 0x00031b,
  antialias: true,
  resolution: window.devicePixelRatio,
  autoDensity: true,
  resizeTo: document.getElementById('blackjack-game-container')
})
