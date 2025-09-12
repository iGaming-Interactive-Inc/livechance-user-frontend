import {
  app
} from './appPixi.js'
import { promiseAssets } from './assetsLoad.js'
import { setValuesToInitial } from './gameLogic.js'
import {
  settings
} from './settings.js'
import { ColorGradientFilter } from '@pixi/filter-color-gradient';

let uiCreated = false

const { PIXI } = window
const appWidth = app.screen.width
const appHeight = app.screen.height

const appAspectRatio = app.screen.width / app.screen.height

const appAspectRatioX = appWidth / 1920
const appAspectRatioY = appHeight / 1080

const loaderWidth = 700 * appAspectRatioX
const loaderHeight = 130 * appAspectRatioY

const numOfXaxisDivision = 5
const numOfYaxisDivision = 5

const containers = {
  rootContainer: new PIXI.Container(),
  axisContainer: new PIXI.Container(),
  graphContainer: new PIXI.Container(),
  playerContainer: new PIXI.Container(),
  loadingContainer: new PIXI.Container(),
  centerTextContainer: new PIXI.Container(),
  crashContainer: new PIXI.Container(),
  cashoutContainer: new PIXI.Container(),
  networkStatusContainer: new PIXI.Container()
}

const gameAssets = {
  player: new PIXI.Graphics(),
  topLineGraph: new PIXI.Graphics(),
  LineGraphInitialCurve: new PIXI.Graphics(),
  topLineGraphBottomCover: new PIXI.Graphics(),
  shadowTopLineGraph: new PIXI.Graphics(),
  bottomGraph: new PIXI.Graphics(),
  loaderBG: new PIXI.Graphics(),
  loaderFront: new PIXI.Graphics(),
  loaderBGShadow: new PIXI.Graphics(),
  bg: new PIXI.Graphics(),

  xAxis: [],
  yAxis: [],

  loadingText: '',
  centerBigText: '',
  totalAxisText: '',

  crashBG: new PIXI.Graphics(),
  crashBGShadow: new PIXI.Graphics(),
  crashText: '',
  networkStatusText: '',
  networkSignal: new PIXI.Graphics(),
  cashoutBG: new PIXI.Graphics(),
  cashoutBGShadow: new PIXI.Graphics(),
  cashoutText: '',
  cashoutAmountText: ''
}

const fonts = {
  proximaFont: {},
  Montserrat: {}
}

function createUI() {
  setupFonts()
  setupContainers()
  setupGameAssets()
  uiCreated = true
}

function setupFonts() {
  fonts.proximaFont.fontFamily = promiseAssets.myriadpro.family
  fonts.Montserrat.fontFamily = promiseAssets.Montserrat.family
}

function setupContainers() {
  app.stage.addChild(containers.rootContainer)

  containers.rootContainer.addChild(containers.axisContainer)
  containers.rootContainer.addChild(containers.graphContainer)
  containers.rootContainer.addChild(containers.playerContainer)
  containers.rootContainer.addChild(containers.centerTextContainer)
  containers.rootContainer.addChild(containers.crashContainer)
  containers.rootContainer.addChild(containers.cashoutContainer)
  containers.rootContainer.addChild(containers.loadingContainer)
  containers.rootContainer.addChild(containers.networkStatusContainer)
}

function setupGameAssets() {
  createAxis()
  createLoadingScreen()
  createPlayer()
  createGraph()
  createNetworkStatus()
  createCenterText()
  createCrashScreen()
  createCashoutScreen()
  //= ==========This method must always be called at last
  setValuesToInitial()
}

function createLoadingScreen() {
  containers.loadingContainer.addChild(gameAssets.loaderBGShadow)
  containers.loadingContainer.addChild(gameAssets.loaderBG)
  containers.loadingContainer.addChild(gameAssets.loaderFront)

  gameAssets.loaderBGShadow.lineStyle(0)
  gameAssets.loaderBGShadow.beginFill(0x000000, 0.2)
  gameAssets.loaderBGShadow.drawRoundedRect(app.screen.width / 2 - loaderWidth / 2, app.screen.height / 2 + loaderHeight + 10, loaderWidth, loaderHeight, 5)

  gameAssets.loaderBG.lineStyle(0, 0x253742, 1)
  gameAssets.loaderBG.beginFill(0x253742, 1)
  gameAssets.loaderBG.drawRoundedRect(app.screen.width / 2 - loaderWidth / 2, app.screen.height / 2 + loaderHeight, loaderWidth, loaderHeight, 5)

  gameAssets.loaderFront.lineStyle(0, 0xFF9D00, 1)
  gameAssets.loaderFront.beginFill(0xFF9D00, 1)
  gameAssets.loaderFront.drawRoundedRect(app.screen.width / 2 - loaderWidth / 2, app.screen.height / 2 + loaderHeight, loaderWidth, loaderHeight, 5)

  gameAssets.loadingText = new PIXI.Text('Starting In..', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50
  }))
  gameAssets.loadingText.anchor.set(0.5)
  gameAssets.loadingText.scale.set(1.2 * appAspectRatioX)
  gameAssets.loadingText.position.set(app.screen.width / 2, app.screen.height / 2 + loaderHeight * 1.5)

  containers.loadingContainer.addChild(gameAssets.loadingText)
}

function createAxis() {
  createYaxis()
  createXaxis()
}

function createYaxis() {
  const yaxisInitial = app.screen.height * settings.axisGapY * 0.96;
  const yaxisFinal = app.screen.height * 0.1;

  const xPos = app.screen.width * settings.axisGapX * 0.1;

  const width = 150 * appAspectRatioX;
  const height = 80 * appAspectRatioY;

  const yBehindGraphic = new PIXI.Graphics();
  yBehindGraphic.lineStyle(10, 0x16745b);
  yBehindGraphic.moveTo(xPos + width / 2, yaxisInitial);
  yBehindGraphic.lineTo(xPos + width / 2, yaxisFinal);
  yBehindGraphic.endFill();
  containers.axisContainer.addChild(yBehindGraphic);

  const yAxisDiff = (yaxisInitial - yaxisFinal) / numOfYaxisDivision;

  for (let index = 0; index <= numOfYaxisDivision; index++) {
    const yPos = yaxisInitial - yAxisDiff * index;

    const rect = new PIXI.Graphics();
    rect.beginFill(0x0D1A46);
    rect.drawRoundedRect(xPos, yPos, width, height, 10);
    rect.endFill();

    const gradientFilter = new ColorGradientFilter({
      type: ColorGradientFilter.LINEAR,
      stops: [
<<<<<<< HEAD
        { offset: 0.6, color: '#0D1A46', alpha: 1.0 },
=======
        { offset: 0.0, color: '#0D1A46', alpha: 1.0 },
>>>>>>> cd5fe24 (crash reskin)
        { offset: 1.0, color: '#0A6C91', alpha: 1.0 },
      ],
      angle: 135,
      alpha: 1.0,
    });
    rect.filters = [gradientFilter];
    containers.axisContainer.addChild(rect);

    const yAxisText = new PIXI.Text(index, new PIXI.TextStyle({
      fontFamily: fonts.Montserrat.fontFamily,
<<<<<<< HEAD
      fontWeight: "400",
      fontSize: 35,
=======
      fontWeight: "900",
      fontSize: 45,
>>>>>>> cd5fe24 (crash reskin)
      fill: "#00E0EA",
      align: "center",
      letterSpacing: 0,
      lineHeight: 72,
    }));
    yAxisText.anchor.set(0.5);
    yAxisText.scale.set(appAspectRatioX * 1.2);
    yAxisText.position.set(xPos + width / 2, yPos + height / 2);

<<<<<<< HEAD
    containers.axisContainer.addChild(yAxisText);
=======
    // Add text on top of axis container (not inside rect)
    containers.axisContainer.addChild(yAxisText);

    // Save reference to text
>>>>>>> cd5fe24 (crash reskin)
    gameAssets.yAxis.push(yAxisText);
  }
}


function createXaxis() {
  const xAxisInitial = app.screen.width * settings.axisGapX
  const xAxisFinal = app.screen.width * 0.9
  const xaxisDiff = (xAxisFinal - xAxisInitial) / numOfXaxisDivision

  for (let index = 0; index <= numOfXaxisDivision; index++) {
    const xAxisText = new PIXI.Text('', new PIXI.TextStyle(new PIXI.TextStyle({
      fontFamily: fonts.Montserrat.fontFamily,
<<<<<<< HEAD
      fontWeight: 100,
      fontSize: 35,
=======
      fontWeight: "700",
      fontSize: 50,
>>>>>>> cd5fe24 (crash reskin)
      fill: "#C0CEFF",
      align: "center",
      letterSpacing: 0,
      lineHeight: 72,
    })))

    xAxisText.anchor.set(0.5)
    xAxisText.scale.set(appAspectRatioX * 1)
    xAxisText.text = index
    xAxisText.position.set(xAxisInitial + xaxisDiff * index, app.screen.height * settings.axisGapY + xAxisText.height)
    containers.axisContainer.addChild(xAxisText)
    if (index === 0 || index === numOfXaxisDivision) { xAxisText.visible = false }
    gameAssets.xAxis.push(xAxisText)

    if ((index + 1) === numOfXaxisDivision) {
      gameAssets.totalAxisText = new PIXI.Text('Total 0s', new PIXI.TextStyle(new PIXI.TextStyle({
        fontFamily: fonts.proximaFont.fontFamily,
        fill: ['#C0CEFF'],
        fontSize: 60
      })))

      gameAssets.totalAxisText.anchor.set(0.5)
      gameAssets.totalAxisText.scale.set(appAspectRatioX * 1)
      gameAssets.totalAxisText.position.set(xAxisInitial + xaxisDiff * (index + 1) - gameAssets.totalAxisText.width * 0.1,
        app.screen.height * settings.axisGapY + gameAssets.totalAxisText.height)
      // UI.gameAssets.totalAxisText.position.set((app.screen.width * settings.axisGapX) + (((app.screen.width * 0.9) - (app.screen.width * settings.axisGapX)) / 5) * (5) - UI.gameAssets.totalAxisText.width * 0.1,
      // app.screen.height * settings.axisGapY + UI.gameAssets.totalAxisText.height)

      containers.axisContainer.addChild(gameAssets.totalAxisText)
    }
  }
}

function createPlayer() {
  gameAssets.player.lineStyle(40, 0x016e80, 1);
  gameAssets.player.beginFill(0x00E0EA, 1)
  gameAssets.player.drawCircle(0, 0, 30 * appAspectRatioX)
  gameAssets.player.endFill()
  containers.playerContainer.addChild(gameAssets.player)
  containers.playerContainer.position.set(app.screen.width * settings.axisGapX,
    app.screen.height * settings.axisGapY)
}

function createGraph() {
  gameAssets.bottomGraph.lineStyle(0)
  gameAssets.bottomGraph.beginFill(settings.bottomGraphColor, 1)
  containers.graphContainer.addChild(gameAssets.bottomGraph)

  gameAssets.shadowTopLineGraph.lineStyle(30 * appAspectRatioX, 0x000000, 0.05)
  containers.graphContainer.addChild(gameAssets.shadowTopLineGraph)

  gameAssets.topLineGraph.lineStyle(30 * appAspectRatioX, settings.topGraphColor)
  containers.graphContainer.addChild(gameAssets.topLineGraph)

  gameAssets.LineGraphInitialCurve.lineStyle(0)
  gameAssets.LineGraphInitialCurve.beginFill(settings.topGraphColor, 1)
  gameAssets.LineGraphInitialCurve.drawCircle(0, 0, 15 * appAspectRatioX)
  gameAssets.LineGraphInitialCurve.endFill()
  containers.graphContainer.addChild(gameAssets.LineGraphInitialCurve)
  gameAssets.LineGraphInitialCurve.position.set(appWidth * settings.axisGapX, appHeight * settings.axisGapY)
}

function createNetworkStatus() {
  return;
  gameAssets.networkStatusText = new PIXI.Text('Network Status', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 100
  }))

  const xAxisFinal = app.screen.width * 0.9
  gameAssets.networkStatusText.tint = 0x97a1a8
  gameAssets.networkStatusText.scale.set(0.5)
  containers.networkStatusContainer.addChild(gameAssets.networkStatusText)
  containers.networkStatusContainer.position.set(xAxisFinal - containers.networkStatusContainer.width * 0.33, appHeight * 0.95)
  containers.networkStatusContainer.scale.set(0.3)

  containers.networkStatusContainer.addChild(gameAssets.networkSignal)
}

function createCenterText() {
<<<<<<< HEAD
  const textValue = '1.0x';
  const centerContainer = containers.centerTextContainer;
  centerContainer.position.set(app.screen.width / 2, (app.screen.height / 2) * 0.90);
  centerContainer.scale.set(1.2 * appAspectRatioX);

  gameAssets.bg = new PIXI.Graphics();
  centerContainer.addChild(gameAssets.bg);

  gameAssets.bg.beginFill(0x00355D);
  gameAssets.bg.drawRoundedRect(0, 0, 500, 150, 25);
  gameAssets.bg.endFill();
  gameAssets.bg.pivot.set(0.5)
  const gradientFilter = new ColorGradientFilter({
    type: ColorGradientFilter.RADIAL,
    stops: [
      { offset: 0.5, color: '#00355D', alpha: 1 },
      { offset: 1.0, color: '#0D1A46', alpha: 1 },
    ],
    alpha: 1.0,
  });
  gameAssets.bg.filters = [gradientFilter];

  gameAssets.centerBigText = new PIXI.Text(textValue, new PIXI.TextStyle({
    fontFamily: fonts.Montserrat.fontFamily,
=======
  gameAssets.centerBigText = new PIXI.Text('1.0x', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
>>>>>>> cd5fe24 (crash reskin)
    fill: ['#FFFFFF'],
    fontSize: 130,
    fontWeight: 'bold'
  }));
  gameAssets.centerBigText.anchor.set(0.5);
  gameAssets.centerBigText.position.set(gameAssets.bg.width / 2, gameAssets.bg.height / 2)
  centerContainer.addChild(gameAssets.centerBigText);
  centerContainer.position.set(app.screen.width / 2.9, app.screen.height / 2.5)
  centerContainer.scale.set(1.2 * appAspectRatioX)
}

<<<<<<< HEAD


=======
>>>>>>> cd5fe24 (crash reskin)
function createCrashScreen() {
  gameAssets.crashBGShadow.lineStyle()
  gameAssets.crashBGShadow.beginFill(0x000000, 0.05)
  gameAssets.crashBGShadow.drawRoundedRect(app.screen.width / 2 - loaderWidth * 0.8 / 2, app.screen.height / 2 + loaderHeight * 0.9 + 10, loaderWidth * 0.8, loaderHeight * 0.9, 5)
  containers.crashContainer.addChild(gameAssets.crashBGShadow)

  gameAssets.crashBG.lineStyle(0, 0x253742, 1)
  gameAssets.crashBG.beginFill(0x253742, 1)
  gameAssets.crashBG.drawRoundedRect(app.screen.width / 2 - loaderWidth * 0.8 / 2, app.screen.height / 2 + loaderHeight * 0.9, loaderWidth * 0.8, loaderHeight * 0.9, 5)
  containers.crashContainer.addChild(gameAssets.crashBG)

  gameAssets.crashText = new PIXI.Text('Crashed', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50
  }))

  gameAssets.crashText.scale.set(1.3 * appAspectRatioX)
  gameAssets.crashText.anchor.set(0.5)
  gameAssets.crashText.position.set(app.screen.width / 2, app.screen.height / 2 + loaderHeight * 1.3)
  containers.crashContainer.addChild(gameAssets.crashText)

  containers.crashContainer.visible = false
}

function createCashoutScreen() {
  gameAssets.cashoutBG.lineStyle()
  gameAssets.cashoutBG.beginFill(0x000000, 0.05)
  gameAssets.cashoutBG.drawRoundedRect(app.screen.width / 2 - loaderWidth * 1.1 / 2, app.screen.height / 2 + loaderHeight * 0.9 + 10, loaderWidth * 1.1, loaderHeight * 0.9, 5)
  containers.cashoutContainer.addChild(gameAssets.cashoutBG)

  gameAssets.cashoutBGShadow.lineStyle(0, 0x253742, 1)
  gameAssets.cashoutBGShadow.beginFill(0x253742, 1)
  gameAssets.cashoutBGShadow.drawRoundedRect(app.screen.width / 2 - loaderWidth * 1.1 / 2, app.screen.height / 2 + loaderHeight * 0.9, loaderWidth * 1.1, loaderHeight * 0.9, 5)
  containers.cashoutContainer.addChild(gameAssets.cashoutBGShadow)

  gameAssets.cashoutText = new PIXI.Text('Cashed Out', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50
  }))
  gameAssets.cashoutText.scale.set(1.3 * appAspectRatioX)
  gameAssets.cashoutText.anchor.set(0.5)
  gameAssets.cashoutText.position.set(app.screen.width * 0.47, app.screen.height / 2 + loaderHeight * 1.3)
  containers.cashoutContainer.addChild(gameAssets.cashoutText)

  gameAssets.cashoutAmountText = new PIXI.Text('', new PIXI.TextStyle({
    fontFamily: fonts.proximaFont.fontFamily,
    fill: ['#FFFFFF'],
    fontSize: 50
  }))
  gameAssets.cashoutAmountText.scale.set(1.3 * appAspectRatioX)
  gameAssets.cashoutAmountText.anchor.set(0.5)
  gameAssets.cashoutAmountText.position.set(app.screen.width * 0.595, app.screen.height / 2 + loaderHeight * 1.3)
  containers.cashoutContainer.addChild(gameAssets.cashoutAmountText)

  containers.cashoutContainer.visible = false
}

export {
  containers,
  gameAssets,
  createUI,
  uiCreated,
  appAspectRatio,
  appAspectRatioX,
  loaderWidth,
  loaderHeight,
  numOfXaxisDivision,
  numOfYaxisDivision
}
