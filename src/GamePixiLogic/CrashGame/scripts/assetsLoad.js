import { gameManager } from './gameManager.js'

const { PIXI } = window
export let promiseAssets
export let assetsLoaded = false

export function startLoadingAssets () {
  assetsLoaded = false

  loadAssets()
    .then(function () {
      onAssetsLoaded()
    })
    .catch(function (e) {
      console.error(e)
    })
}

async function loadAssets () {
  PIXI.Assets.addBundle('Fonts', {
    proximaFont: '/pixiAssets/fonts/proxima-nova.otf',
    myriadpro: '/pixiGameAssets/Blackjack/assets/fonts/MyriadPro-Regular.otf',
    Montserrat: '/pixiAssets/fonts/Montserrat-SemiBold.ttf'
  })
  promiseAssets = await PIXI.Assets.loadBundle('Fonts')
}

function onAssetsLoaded () {
  assetsLoaded = true
  console.log('assetsLoaded')

  gameManager()
}
