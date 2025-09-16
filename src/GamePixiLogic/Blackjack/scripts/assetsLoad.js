import {
  gameManager
} from './gameManager.js'
import {
  path
} from './settings.js'
const { PIXI } = window

// let assetsLoaded = false
export let promiseAssets

export function startLoadingAssets (setIsGameAssetLoaded, setIsGameUILoaded) {
  // assetsLoaded = false
  console.log('isGameAssetLoadedaaaaaaaaaaaaaaaa')
  loadAssets()
    .then(function () {
      onAssetsLoaded(setIsGameUILoaded)
      setIsGameAssetLoaded(true)
    })
    .catch(function (e) {
      console.error('Error Loading Assets=', e)
    })
}

async function loadAssets () {
  PIXI.Assets.addBundle('Images', {
    completeAssets: path.spriteSheetsPath + 'texture-0.json',
    myriadpro: '/pixiGameAssets/Blackjack/assets/fonts/MyriadPro-Regular.otf',
    textBg: '/pixiGameAssets/Blackjack/assets/images/textBg.png',
    card_cover: '/pixiGameAssets/Blackjack/assets/images/card_cover.png',
    Background: '/pixiGameAssets/Blackjack/assets/images/Background.png'

  })

  promiseAssets = await PIXI.Assets.loadBundle('Images')
}

function onAssetsLoaded (setIsGameUILoaded) {
  // assetsLoaded = true
  gameManager(setIsGameUILoaded)
  // console.log("pixi assets loaded=",PIXI.Assets.get('serveSound'))
}
