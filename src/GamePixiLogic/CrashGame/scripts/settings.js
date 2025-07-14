const basePath = 'assets/'

export const path = {
  imagePath: basePath + 'images/',
  spriteSheetsPath: basePath + 'spriteSheets/'
}

export const settings = {
  originalWidth: 1920,
  originalHeight: 1080,
  axisGapX: 0.15,
  axisGapY: 0.85,
  speed: 5,

  monstLight: {
    fontFamily: 'Proxima-Nova',
    fontSize: 40,
    fontStyle: '',
    fontWeight: 'bold',
    fill: ['#FFFFFF'],
    wordWrap: true,
    wordWrapWidth: 440
  },

  monstRegular: {
    fontFamily: 'Proxima-Nova',
    fontSize: 150,
    fontStyle: '',
    fontWeight: 'bold',
    fill: ['#FFFFFF'],
    strokeThickness: 0,
    wordWrap: true,
    wordWrapWidth: 800
  },

  monstRegularSmall: {
    fontFamily: 'Monsterrat-Regular',
    fontSize: 50,
    fontStyle: '',
    fontWeight: 'bold',
    fill: ['#FFFFFF'],
    strokeThickness: 0,
    wordWrap: true,
    wordWrapWidth: 200
  },

  monstSemiBold: {
    fontFamily: 'Monsterrat-SemiBold',
    fontSize: 40,
    fontStyle: '',
    fontWeight: 'bold',
    fill: ['#FFFFFF'],
    strokeThickness: 0,
    wordWrap: true,
    wordWrapWidth: 400
  },

  topGraphColor: 0xFFFFFF,
  bottomGraphColor: 0x0048FF,

  crashBottomGraphColor: 0x253742,
  crashTopGraphColor: 0x253742

}
