import {
  app
} from './appPixi.js'
import {
  settings
} from './settings.js'

const { PIXI } = window

const appWidth = app.screen.width
const appHeight = app.screen.height

// const aspectRatio = appWidth / appHeight

const aspectRatioX = appWidth / settings.originalWidth
const aspectRatioY = appHeight / settings.originalHeight

export function spriteSettings (spriteName, textureName, containerName) {
  spriteName.texture = textureName
  containerName.addChild(spriteName)
  spriteName.anchor.set(0.5)
  return spriteName
};

export function animatedSpriteSettings (spriteName, frames, containerName) {
  spriteName = new PIXI.AnimatedSprite(frames)
  spriteName.textures = frames
  containerName.addChild(spriteName)
  spriteName.anchor.set(0.5)
  return spriteName
};

export function scale (scale) {
  const ar = (aspectRatioX > aspectRatioY) ? aspectRatioY : aspectRatioX
  return scale * ar
}

export function position (x, y, img) {
  const pos = {
    _x: 0,
    _y: 0
  }
  pos._x = ((x * aspectRatioX) + (img.width / 2)).toFixed(2)
  pos._y = ((y * aspectRatioY) + (img.height / 2)).toFixed(2)
  return pos
}
