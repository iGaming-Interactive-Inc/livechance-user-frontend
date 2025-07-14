const { PIXI } = window

export const app = new PIXI.Application({
  // width: settings.originalWidth,
  // height: settings.originalHeight,
  backgroundColor: 0x000219,
  antialias: true,
  resolution: window.devicePixelRatio,
  resizeTo: document.getElementById('pixi-crash-game')
})

// document.body.appendChild(app.view);

export function appTransform (x, y) {
  app.renderer.resize(x, y)
}

// appTransform(800, 450)
