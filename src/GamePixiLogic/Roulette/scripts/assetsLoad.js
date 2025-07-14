import {
  gameManager
} from './gameManager.js'
import {
  path
} from './settings.js'

export let assetsLoaded = false

export function startLoadingAssets (setIsPixiAssetsLoaded) {
  loadAssets()
    .then(function () {
      onAssetsLoaded()
      setIsPixiAssetsLoaded(true)
    })
    .catch(function (err) {
      console.error(err)
    })
}

async function loadAssets () {
  const {
    PIXI
  } = window

  PIXI.Assets.addBundle('Images', {
    wheel: path.imagePath + 'wheel.png'
  })

  await PIXI.Assets.loadBundle('Images')
}

function onAssetsLoaded () {
  assetsLoaded = true
  console.log('assetsLoaded = ')

  gameManager()
}
