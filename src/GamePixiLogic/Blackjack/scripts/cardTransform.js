import {
  app
} from './appPixi.js'

const dealerInitialPosX = app.screen.width * 0.5
const dealerInitialPosY = app.screen.height * 0.25

const playerCardInitialPosX = app.screen.width * 0.5
const playerCardInitialPosY = app.screen.height * 0.7

const splittedLeftCardPosX = app.screen.width * 0.25
const splittedLeftCardPosY = app.screen.height * 0.7

const splittedRightCardPosX = app.screen.width * 0.75
const splittedRightCardPosY = app.screen.height * 0.7

export const dealerCardTranformSetting = [

  [{
    x: dealerInitialPosX,
    y: dealerInitialPosY
  }],

  [{
    x: dealerInitialPosX - 20,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX + 20,
    y: dealerInitialPosY + 10
  }
  ],

  [{
    x: dealerInitialPosX - 40,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX + 40,
    y: dealerInitialPosY + 20
  }
  ],

  [{
    x: dealerInitialPosX - 60,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX - 20,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX + 20,
    y: dealerInitialPosY + 20
  },
  {
    x: dealerInitialPosX + 60,
    y: dealerInitialPosY + 30
  }
  ],

  [{
    x: dealerInitialPosX - 80,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX - 40,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX,
    y: dealerInitialPosY + 20
  },
  {
    x: dealerInitialPosX + 40,
    y: dealerInitialPosY + 30
  },
  {
    x: dealerInitialPosX + 80,
    y: dealerInitialPosY + 40
  }
  ],

  [{
    x: dealerInitialPosX - 100,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX - 60,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX - 20,
    y: dealerInitialPosY + 20
  },
  {
    x: dealerInitialPosX + 20,
    y: dealerInitialPosY + 30
  },
  {
    x: dealerInitialPosX + 60,
    y: dealerInitialPosY + 40
  },
  {
    x: dealerInitialPosX + 100,
    y: dealerInitialPosY + 50
  }
  ],

  [{
    x: dealerInitialPosX - 120,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX - 80,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX - 40,
    y: dealerInitialPosY + 20
  },
  {
    x: dealerInitialPosX,
    y: dealerInitialPosY + 30
  },
  {
    x: dealerInitialPosX + 40,
    y: dealerInitialPosY + 40
  },
  {
    x: dealerInitialPosX + 80,
    y: dealerInitialPosY + 50
  },
  {
    x: dealerInitialPosX + 120,
    y: dealerInitialPosY + 60
  }

  ],

  [{
    x: dealerInitialPosX - 140,
    y: dealerInitialPosY
  },
  {
    x: dealerInitialPosX - 100,
    y: dealerInitialPosY + 10
  },
  {
    x: dealerInitialPosX - 60,
    y: dealerInitialPosY + 20
  },
  {
    x: dealerInitialPosX - 20,
    y: dealerInitialPosY + 30
  },
  {
    x: dealerInitialPosX + 20,
    y: dealerInitialPosY + 40
  },
  {
    x: dealerInitialPosX + 60,
    y: dealerInitialPosY + 50
  },
  {
    x: dealerInitialPosX + 100,
    y: dealerInitialPosY + 60
  },
  {
    x: dealerInitialPosX + 140,
    y: dealerInitialPosY + 70
  }
  ]

]

export const playerCardTranformSetting = [

  [{
    x: playerCardInitialPosX,
    y: playerCardInitialPosY
  }],

  [{
    x: playerCardInitialPosX - 20,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX + 20,
    y: playerCardInitialPosY + 10
  }
  ],

  [{
    x: playerCardInitialPosX - 40,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX + 40,
    y: playerCardInitialPosY + 20
  }
  ],

  [{
    x: playerCardInitialPosX - 60,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX - 20,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX + 20,
    y: playerCardInitialPosY + 20
  },
  {
    x: playerCardInitialPosX + 60,
    y: playerCardInitialPosY + 30
  }
  ],

  [{
    x: playerCardInitialPosX - 80,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX - 40,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX,
    y: playerCardInitialPosY + 20
  },
  {
    x: playerCardInitialPosX + 40,
    y: playerCardInitialPosY + 30
  },
  {
    x: playerCardInitialPosX + 80,
    y: playerCardInitialPosY + 40
  }
  ],

  [{
    x: playerCardInitialPosX - 100,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX - 60,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX - 20,
    y: playerCardInitialPosY + 20
  },
  {
    x: playerCardInitialPosX + 20,
    y: playerCardInitialPosY + 30
  },
  {
    x: playerCardInitialPosX + 60,
    y: playerCardInitialPosY + 40
  },
  {
    x: playerCardInitialPosX + 100,
    y: playerCardInitialPosY + 50
  }
  ],

  [{
    x: playerCardInitialPosX - 120,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX - 80,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX - 40,
    y: playerCardInitialPosY + 20
  },
  {
    x: playerCardInitialPosX,
    y: playerCardInitialPosY + 30
  },
  {
    x: playerCardInitialPosX + 40,
    y: playerCardInitialPosY + 40
  },
  {
    x: playerCardInitialPosX + 80,
    y: playerCardInitialPosY + 50
  },
  {
    x: playerCardInitialPosX + 120,
    y: playerCardInitialPosY + 60
  }

  ],

  [{
    x: playerCardInitialPosX - 140,
    y: playerCardInitialPosY
  },
  {
    x: playerCardInitialPosX - 100,
    y: playerCardInitialPosY + 10
  },
  {
    x: playerCardInitialPosX - 60,
    y: playerCardInitialPosY + 20
  },
  {
    x: playerCardInitialPosX - 20,
    y: playerCardInitialPosY + 30
  },
  {
    x: playerCardInitialPosX + 20,
    y: playerCardInitialPosY + 40
  },
  {
    x: playerCardInitialPosX + 60,
    y: playerCardInitialPosY + 50
  },
  {
    x: playerCardInitialPosX + 100,
    y: playerCardInitialPosY + 60
  },
  {
    x: playerCardInitialPosX + 140,
    y: playerCardInitialPosY + 70
  }
  ]

]

export const splitLeftCardTranformSetting = [

  [{
    x: splittedLeftCardPosX,
    y: splittedLeftCardPosY
  }],

  [{
    x: splittedLeftCardPosX - 20,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX + 20,
    y: splittedLeftCardPosY + 10
  }
  ],

  [{
    x: splittedLeftCardPosX - 40,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX + 40,
    y: splittedLeftCardPosY + 20
  }
  ],

  [{
    x: splittedLeftCardPosX - 60,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX - 20,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX + 20,
    y: splittedLeftCardPosY + 20
  },
  {
    x: splittedLeftCardPosX + 60,
    y: splittedLeftCardPosY + 30
  }
  ],

  [{
    x: splittedLeftCardPosX - 80,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX - 40,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX,
    y: splittedLeftCardPosY + 20
  },
  {
    x: splittedLeftCardPosX + 40,
    y: splittedLeftCardPosY + 30
  },
  {
    x: splittedLeftCardPosX + 80,
    y: splittedLeftCardPosY + 40
  }
  ],

  [{
    x: splittedLeftCardPosX - 100,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX - 60,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX - 20,
    y: splittedLeftCardPosY + 20
  },
  {
    x: splittedLeftCardPosX + 20,
    y: splittedLeftCardPosY + 30
  },
  {
    x: splittedLeftCardPosX + 60,
    y: splittedLeftCardPosY + 40
  },
  {
    x: splittedLeftCardPosX + 100,
    y: splittedLeftCardPosY + 50
  }
  ],

  [{
    x: splittedLeftCardPosX - 120,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX - 80,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX - 40,
    y: splittedLeftCardPosY + 20
  },
  {
    x: splittedLeftCardPosX,
    y: splittedLeftCardPosY + 30
  },
  {
    x: splittedLeftCardPosX + 40,
    y: splittedLeftCardPosY + 40
  },
  {
    x: splittedLeftCardPosX + 80,
    y: splittedLeftCardPosY + 50
  },
  {
    x: splittedLeftCardPosX + 120,
    y: splittedLeftCardPosY + 60
  }

  ],

  [{
    x: splittedLeftCardPosX - 140,
    y: splittedLeftCardPosY
  },
  {
    x: splittedLeftCardPosX - 100,
    y: splittedLeftCardPosY + 10
  },
  {
    x: splittedLeftCardPosX - 60,
    y: splittedLeftCardPosY + 20
  },
  {
    x: splittedLeftCardPosX - 20,
    y: splittedLeftCardPosY + 30
  },
  {
    x: splittedLeftCardPosX + 20,
    y: splittedLeftCardPosY + 40
  },
  {
    x: splittedLeftCardPosX + 60,
    y: splittedLeftCardPosY + 50
  },
  {
    x: splittedLeftCardPosX + 100,
    y: splittedLeftCardPosY + 60
  },
  {
    x: splittedLeftCardPosX + 140,
    y: splittedLeftCardPosY + 70
  }
  ]

]

export const splitRightCardTranformSetting = [

  [{
    x: splittedRightCardPosX,
    y: splittedRightCardPosY
  }],

  [{
    x: splittedRightCardPosX - 20,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX + 20,
    y: splittedRightCardPosY + 10
  }
  ],

  [{
    x: splittedRightCardPosX - 40,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX + 40,
    y: splittedRightCardPosY + 20
  }
  ],

  [{
    x: splittedRightCardPosX - 60,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX - 20,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX + 20,
    y: splittedRightCardPosY + 20
  },
  {
    x: splittedRightCardPosX + 60,
    y: splittedRightCardPosY + 30
  }
  ],

  [{
    x: splittedRightCardPosX - 80,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX - 40,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX,
    y: splittedRightCardPosY + 20
  },
  {
    x: splittedRightCardPosX + 40,
    y: splittedRightCardPosY + 30
  },
  {
    x: splittedRightCardPosX + 80,
    y: splittedRightCardPosY + 40
  }
  ],

  [{
    x: splittedRightCardPosX - 100,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX - 60,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX - 20,
    y: splittedRightCardPosY + 20
  },
  {
    x: splittedRightCardPosX + 20,
    y: splittedRightCardPosY + 30
  },
  {
    x: splittedRightCardPosX + 60,
    y: splittedRightCardPosY + 40
  },
  {
    x: splittedRightCardPosX + 100,
    y: splittedRightCardPosY + 50
  }
  ],

  [{
    x: splittedRightCardPosX - 120,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX - 80,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX - 40,
    y: splittedRightCardPosY + 20
  },
  {
    x: splittedRightCardPosX,
    y: splittedRightCardPosY + 30
  },
  {
    x: splittedRightCardPosX + 40,
    y: splittedRightCardPosY + 40
  },
  {
    x: splittedRightCardPosX + 80,
    y: splittedRightCardPosY + 50
  },
  {
    x: splittedRightCardPosX + 120,
    y: splittedRightCardPosY + 60
  }

  ],

  [{
    x: splittedRightCardPosX - 140,
    y: splittedRightCardPosY
  },
  {
    x: splittedRightCardPosX - 100,
    y: splittedRightCardPosY + 10
  },
  {
    x: splittedRightCardPosX - 60,
    y: splittedRightCardPosY + 20
  },
  {
    x: splittedRightCardPosX - 20,
    y: splittedRightCardPosY + 30
  },
  {
    x: splittedRightCardPosX + 20,
    y: splittedRightCardPosY + 40
  },
  {
    x: splittedRightCardPosX + 60,
    y: splittedRightCardPosY + 50
  },
  {
    x: splittedRightCardPosX + 100,
    y: splittedRightCardPosY + 60
  },
  {
    x: splittedRightCardPosX + 140,
    y: splittedRightCardPosY + 70
  }
  ]

]
