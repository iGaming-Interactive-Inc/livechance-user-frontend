import { v4 as uuidv4 } from 'uuid'

/* ==========================================================================
  LANGUAGES
  ========================================================================== */

const LANGUAGES = [
  { label: 'English', languageCode: 'en' },
  { label: 'German', languageCode: 'de' },
  { label: 'Spanish', languageCode: 'es' },
  { label: 'French', languageCode: 'fr' },
  { label: 'Portuguese', languageCode: 'pt' },
  { label: 'Russian', languageCode: 'ru' }
]

/* ==========================================================================
  HTTP Method Types
========================================================================== */
const METHOD_TYPES = {
  get: 'get',
  post: 'post',
  put: 'put',
  delete: 'delete',
  patch: 'patch'
}

/* ==========================================================================
LocalStorage / Cookie data
========================================================================== */
const TOKEN = 'ah_authtoken'
const ZEGO_CLOUD_TOKEN = 'ah_ZC_authtoken'
const LANGUAGE = 'operator_language'
const WALLET_SETTING = 'operator_walletSetting'
const OPERATOR_ID = 'operator_id'
const ROLE = 'operator_role'
const DEFAULT_LIVE_STATS = { profit: 0, wins: 0, wagered: 0, losses: 0 }
const IS_MP4_STREAM = 'ATOMIC_ROULETTE_IS_STREAM'
const MP4_LINK = 'ATOMIC_ROULETTE_DEFAULT_STREAM_URL'
const REFERRAL_CODE = 'REFERRAL_CODE'

/* ==========================================================================
Operator Roles
========================================================================== */
const OPERATOR_ROLES = {
  operator: 'OPERATOR',
  operatorUser: 'OPERATOR_USER'
}

/* ==========================================================================
Loader types
========================================================================== */
const LOADER = {
  BUTTON: 'button',
  CONTENT: 'content',
  TABLE_CELL: 'tableCell',
  STREAM_LOBBY: 'streamLobby',
  CASINO_GAME_PAGE: 'casinoGamePage'
}

/* ==========================================================================
  TOASTER / NOTIFICATION Types
========================================================================== */
const TOASTER_TYPE = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info'
}

/* ==========================================================================
  Loader Types
========================================================================== */
const LOADER_HANDLER_TYPES = {
  page: 'pageLoader',
  submit: 'submitButtonLoader',
  table: 'tableLoader'
}

/* ==========================================================================
  Table Cell Type
========================================================================== */
const TABLE_CELL_TYPE = {
  status: 'status',
  switch: 'switch',
  button: 'button',
  date: 'date',
  text: 'text',
  number: 'number',
  default: 'default',
  updateIconButton: 'updateIconButton',
  deleteIconButton: 'deleteIconButton',
  actionCell: 'actionCell'
}

/* ==========================================================================
  All the navigation route Paths
========================================================================== */

const ROUTE_PATHS = {
  HOME: '/',
  HOME_SIGNUP: '/signUp',
  LOGIN: '/login',
  SIGNUP: '/signUp',
  INVITE: '/invite/:refId/:hostId?',
  FEEDBACK: '/user/feedback',
  PARTNER_PROGRAM: '/user/become-partner',
  LOYALTY_PROGRAM: '/user/loyalty-program',
  BLOG: '/blog',
  LIVE_SUPPORT: '/live-support',
  PROMOTION: '/promotion',
  SPONSORSHIP: '/sponsorship',
  PARTNER_TYPE: '/user/become-partner/:id',
  // Get Coins flow
  GET_COINS: '/get-coins',
  // CRASH_GAME: '/casino/game/crash-game',
  // DICE_GAME: '/casino/game/dice-game',
  // DICE_GAME_DEMO: '/dice-game/demo',
  // MINE_GAME: '/mine-game',
  VERIFY_EMAIL: '/verify/:userId/:verificationToken/:userName',
  RESET_PASSWORD: '/reset-password/:userId/:resetToken',
  ABOUT: '/about',
  SITE_INFO: '/site-info/:pageName',
  GAME_CATEGORY: '/casino/games/:gameCategory',
  FAV_CATEGORY: '/games/favorites',
  TERMS_AND_CONDITION: '/terms-condition',
  PRIVACY_POLICY: '/privacy-policy',
  RULES: '/rules',
  SPORTS_BOOK: '/sports-book',
  CASINO_GAMES: '/casino/play-game/:gameId/:gameCode',
  SETTINGS: '/settings',
  KYC: '/kyc',
  TRANSACTIONS: '/transactions',
  CASINO: '/casino',
  // BLACKJACK_GAME: '/casino/game/blackjack',
  ALL_BLACKJACK_GAMES: '/casino/game/blackjack-category',
  ALL_ROULETTE_GAMES: '/casino/game/roulette-category',
  // ROULETTE: '/casino/game/roulette',

  REWARDS: '/rewards',
  COMING_SOON: '/coming-soon',
  // ATOMIC_ROULETTE: '/casino/game/atomic-roulette',
  // ATOMIC_ROULETTE_ROOMS_LIST: '/casino/game/atomic-roulette/list',
  // ATOMIC_ROULETTE_GAME: '/casino/game/atomic-roulette/:hostId/:streamId/game',

  BACCARAT: '/casino/games/baccarat',
  SLOTS: '/casino/games/slots',
  GAME_SHOW: '/casino/games/game-show',
  RECENTLY_PLAYED: '/games/recently-played',
  PROFILE: {
    ROOT: '/profile',
    BET_HISTORY: '/profile/bet-history',
    TRANSACTIONS: '/profile/transactions',
    DEPOSIT: '/profile/deposit',
    CASHOUT: '/profile/cashout',
    GAME_LIMITS: '/profile/game-limits',
    REFERRAL: '/profile/referral',
    CHANGE_PASSWORD: '/profile/change-password'
  },
  FEEDBACK_PAGE: '/feedback',
  MAINTENANCE_PAGE: '/maintenance',

  // User Profile (/@username)
  USER_PROFILE: '/@:username',

  // Atomic Roulette Pages
  ATOMIC_ROULETTE_LANDING: '/casino/game/atomic-roulette',
  LOBBY_STREAMS_LIST: '/casino/game/atomic-roulette/lobby-streams-list', // Shows listing of all the streams available

  PLAYER_DEFAULT_LOBBY_PAGE: '/casino/game/atomic-roulette/join-stream/:streamerId/:streamId', // After user joins any Stream the options to show default setting of streams page
  PLAYER_LOBBY_GAME: '/casino/game/atomic-roulette/player-lobby/:hostId/:streamId/game', // Game Page for players when they join the stream

  GO_LIVE_SETUP: '/go-live/:hostId', // Page when host wants to start streaming (generic, not tied to any game)
  HOST_DEFAULT_SETTINGS_PAGE: '/casino/game/atomic-roulette/host-stream-lobby/:hostId', // Legacy URL — kept for backward compat
  HOST_LOBBY_GAME: '/casino/game/atomic-roulette/host-lobby/:hostId/:streamId/game', // Game Page for host when they start streaming

  // Embed routes
  EMBED_STREAMS: '/embed/streams',
  EMBED_PLAY: '/embed/play/:username'
}

/* ==========================================================================
  DIALOG Types
========================================================================== */
const DIALOG_TYPE = {
  add: 'add',
  update: 'update',
  delete: 'delete',
  hide: ''
}

const DEFAULT_GAME_ID = {
  CRASH: '1',
  DICE: '2',
  BLACKJACK: '3',
  ROULETTE: '4',
  ATOMIC_ROULETTE: '5'
}

const MAX_BET_COUNT = {
  CRASH: 1
}
const MAX_INCREASED_BY_PERCENTAGE = {
  CRASH: 1
}
const MIN_PAYOUT = {
  CRASH: 1
}
const DEFAULT_SPORTS_BOOK_GAME_ID = 3

const BET_RESULT = {
  WON: 'won',
  LOST: 'lost',
  CANCELLED: 'cancelled'
}

const TABLE_TABS = {
  AFTER_HOURS_ORIGINALS: 'after_hours_originals',
  VIVA_ORIGINALS: 'viva-originals',
  MY_BETS: 'my-bets',
  CASINO: 'casino',
  SPORTS_BOOK: 'sports-book'
}

export const CUSTOM_GAMES_ICONS = {
  dice: '/assets/images/dice/dice-icon.svg',
  crash: '/assets/images/casino/crash-table.svg'
}

export const PAGINATION_LIMIT = 10
export const PAGINATION_LIMIT_FOR_ALL_BETS = 30
export const DEFAULT_PAGE_CALLS = 10
export const MIN_WITHDRAW_AMOUNT = 0.003
export const WITHDRAW_FEES = 0.000006
export const TAB_SELECTION = Object.freeze({
  placed: Symbol('placed'),
  previous: Symbol('previous')
})

export const BET_MODES = {
  MANUAL: 'manual',
  AUTO: 'auto',
  STRATEGY: 'strategy'
}

const LANGUAGE_LIST = [
  {
    label: 'English',
    code: 'en',
    img: '/assets/images/stock-images/united-kingdom.jpg'
  },
  {
    label: 'Spanish',
    code: 'es',
    img: '/assets/images/stock-images/spain-flag.png'
  },
  {
    label: 'Portuguess',
    code: 'pt',
    img: '/assets/images/stock-images/portugal-flag.png'
  },
  {
    label: 'Italian',
    code: 'it',
    img: '/assets/images/stock-images/italy-flag.png'
  },
  {
    label: 'French',
    code: 'fr',
    img: '/assets/images/stock-images/france-flag.png'
  }
]

// Export All constant variables
export {
  BET_RESULT, DEFAULT_GAME_ID, DEFAULT_LIVE_STATS, DEFAULT_SPORTS_BOOK_GAME_ID, DIALOG_TYPE, IS_MP4_STREAM, LANGUAGE, LANGUAGE_LIST, LANGUAGES, LOADER, LOADER_HANDLER_TYPES, MAX_BET_COUNT,
  MAX_INCREASED_BY_PERCENTAGE, METHOD_TYPES, MIN_PAYOUT, MP4_LINK, OPERATOR_ID, OPERATOR_ROLES, REFERRAL_CODE, ROLE, ROUTE_PATHS, TABLE_CELL_TYPE, TABLE_TABS, TOASTER_TYPE,
  TOKEN, WALLET_SETTING, ZEGO_CLOUD_TOKEN
}

export const PartnerProgramsTabs = [
  {
    id: 'investor',
    name: 'Become An Investor',
    path: 'investor'
  },
  {
    id: 'affiliate',
    name: 'Become An Affiliate',
    path: 'affiliate'
  }
]

export const BONUS_STATUS = Object.freeze({
  ACTIVE: 'active',
  CLAIMED: 'claimed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  FORFEIT: 'forfeit',
  READY_TO_CLAIM: 'readyToClaim'
})

export const BONUS_TYPES = Object.freeze({
  CASHBACK: 'cashback',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  REFERRAL: 'referral',
  OTHER: 'other',
  WEEKLY_SPLITTED: 'weeklysplitted'
})

export const DEFAULT_PRECISION = 2

export const DEFAULT_LANGUAGE_OPTIONS = [
  { id: uuidv4(), value: 'en', label: 'English' },
  { id: uuidv4(), value: 'es', label: 'Spanish' },
  { id: uuidv4(), value: 'fr', label: 'French' },
  { id: uuidv4(), value: 'it', label: 'Italian' },
  { id: uuidv4(), value: 'pt', label: 'Portuguese' }
]

// Feature flags
// Toggle notifications visibility in the sidebar without removing existing code
export const SHOW_NOTIFICATIONS = false

export const CURRENCY_CODE = Object.freeze({
  USD: 'USD',
  SC: 'SC',
  GC: 'GC'
})

export const CURRENT_SELECTED_CURRENCY = 'current-selected-currency'

export const gameDefaultDetails = [
  // Ordered for Originals slider as per preference
  {
    id: '14',
    nameUrl: '/assets/images/banner/PlinkoGame.png',
    gameSquareIcon: '/assets/images/banner/PlinkoGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'plinko',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '8',
    nameUrl: '/assets/images/banner/MinesGame.png',
    gameSquareIcon: '/assets/images/banner/MinesGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'mines',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '7',
    nameUrl: '/assets/images/banner/LimboGame.png',
    gameSquareIcon: '/assets/images/banner/LimboGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'limbo',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '3',
    nameUrl: '/assets/images/banner/BlackjackGame.png',
    gameSquareIcon: '/assets/images/banner/BlackjackGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'blackjack',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '2',
    nameUrl: '/assets/images/banner/DiceGame.png',
    gameSquareIcon: '/assets/images/banner/DiceGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'dice',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '19',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'crosstheroad',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '6',
    nameUrl: '/assets/images/banner/KenoGame.png',
    gameSquareIcon: '/assets/images/banner/KenoGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'keno',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '1',
    nameUrl: '/assets/images/banner/CrashGame.png',
    gameSquareIcon: '/assets/images/banner/CrashGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'crash',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '15',
    nameUrl: '/assets/images/banner/WheelGame.png',
    gameSquareIcon: '/assets/images/banner/WheelGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'wheel',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '17',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'slider',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '11',
    nameUrl: '/assets/images/banner/BaccaratGame.png',
    gameSquareIcon: '/assets/images/banner/BaccaratGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'baccarat',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '18',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'dragonstower',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '10',
    nameUrl: '/assets/images/banner/DiamondsGame.png',
    gameSquareIcon: '/assets/images/banner/DiamondsGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'diamonds',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '4',
    nameUrl: '/assets/images/banner/RouletteGame.png',
    gameSquareIcon: '/assets/images/banner/RouletteGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'roulette',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '9',
    nameUrl: '/assets/images/banner/PokerGame.png',
    gameSquareIcon: '/assets/images/banner/PokerGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'videopoker',
    comingSoon: false,
    isVisible: true
  },

  // Additional entries not part of the preferred home order
  {
    id: '5',
    nameUrl: '/assets/images/banner/AtomicRouletteGame.png',
    gameSquareIcon: '/assets/images/banner/AtomicRouletteBanner.jpg',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'atomic_roulette',
    comingSoon: false,
    isVisible: true
  },
  {
    id: '13',
    nameUrl: '/assets/images/banner/HiLoGame.png',
    gameSquareIcon: '/assets/images/banner/HiLoGame.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    name: 'hilo',
    comingSoon: false,
    isVisible: true
  }
]

export const LEVELS = [
  {
    level: 1,
    xp: 0,
    rakeBack: 0,
    rewards: ['Starting Level']
  },
  {
    level: 2,
    xp: 1000,
    rakeBack: 0,
    rewards: ['Level-up Reward']
  },
  {
    level: 3,
    xp: 10000,
    rakeBack: 0,
    rewards: ['Level-up Reward']
  },
  {
    level: 4,
    xp: 100000,
    rakeBack: 3,
    rewards: ['Monthly Reward']
  },
  {
    level: 5,
    xp: 1000000,
    rakeBack: 4,
    rewards: ['Monthly Reward']
  },
  {
    level: 6,
    xp: 4500000,
    rakeBack: 5,
    rewards: ['Monthly Reward', 'Weekly Reward', 'VIP Host']
  },
  {
    level: 7,
    xp: 12000000,
    rakeBack: 5,
    rewards: ['Monthly Reward', 'Weekly Reward', 'VIP Host']
  },
  {
    level: 8,
    xp: 23000000,
    rakeBack: 5,
    rewards: ['Monthly Reward', 'Weekly Reward', 'VIP Host']
  },
  {
    level: 9,
    xp: 58000000,
    rakeBack: 5,
    rewards: ['Monthly Reward', 'Weekly Reward', 'VIP Host']
  },
  {
    level: 10,
    xp: 170000000,
    rakeBack: 5,
    rewards: ['Monthly Reward', 'Weekly Reward', 'VIP Host']
  }
]

export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  ON_HOLD: 'on_hold',
  REFUNDED: 'refunded',
  FAILED: 'failed',
  SENT: 'sent',
  PROCESSING: 'processing',
  NEW: 'new',
  EXPIRED: 'expired',
  UNPAID: 'unpaid',
  PAID: 'paid',
  CREATED: 'created',
  PROCESSED: 'processed',
  SUCCESS: 'success',
  CLAIMED: 'claimed'
}

export const GAME_SLIDER_RESPONSIVE_BREAKPOINTS = [
  {
    breakpoint: 9999,
    settings: {
      slidesToShow: 10,
      slidesToScroll: 10,
      rows: 1
    }
  },
  {
    breakpoint: 5000,
    settings: {
      slidesToShow: 10,
      slidesToScroll: 10,
      rows: 1
    }
  },
  {
    breakpoint: 4000,
    settings: {
      slidesToShow: 9,
      slidesToScroll: 9,
      rows: 1
    }
  },
  {
    breakpoint: 3000,
    settings: {
      slidesToShow: 8,
      slidesToScroll: 8,
      rows: 1
    }
  },
  {
    breakpoint: 2000,
    settings: {
      slidesToShow: 7,
      slidesToScroll: 7,
      rows: 1
    }
  },
  {
    breakpoint: 1800,
    settings: {
      slidesToShow: 6,
      slidesToScroll: 6,
      rows: 1
    }
  },
  {
    breakpoint: 1400,
    settings: {
      slidesToShow: 5.5,
      slidesToScroll: 5,
      rows: 1
    }
  },
  {
    breakpoint: 1264,
    settings: {
      slidesToShow: 4.6,
      slidesToScroll: 4,
      rows: 1
    }
  },
  {
    breakpoint: 1099,
    settings: {
      slidesToShow: 4.6,
      slidesToScroll: 4,
      rows: 1
    }
  },
  {
    breakpoint: 767,
    settings: {
      slidesToShow: 3.8,
      slidesToScroll: 3,
      rows: 2
    }
  },
  {
    breakpoint: 700,
    settings: {
      slidesToShow: 3.5,
      slidesToScroll: 3,
      rows: 2
    }
  },
  {
    breakpoint: 640,
    settings: {
      slidesToShow: 3.2,
      slidesToScroll: 3,
      rows: 2
    }
  },
  {
    breakpoint: 590,
    settings: {
      slidesToShow: 3.1,
      slidesToScroll: 3,
      rows: 2
    }
  },
  {
    breakpoint: 570,
    settings: {
      slidesToShow: 3,
      slidesToScroll: 3,
      rows: 2
    }
  },
  {
    breakpoint: 550,
    settings: {
      slidesToShow: 2.8,
      slidesToScroll: 2,
      rows: 2
    }
  },
  {
    breakpoint: 520,
    settings: {
      slidesToShow: 2.6,
      slidesToScroll: 2,
      rows: 2
    }
  },
  {
    breakpoint: 490,
    settings: {
      slidesToShow: 2.4,
      slidesToScroll: 2,
      rows: 2
    }
  },
  {
    breakpoint: 460,
    settings: {
      slidesToShow: 2.3,
      slidesToScroll: 2,
      rows: 2
    }
  },
  {
    breakpoint: 430,
    settings: {
      slidesToShow: 3,
      slidesToScroll: 3,
      rows: 2
    }
  }
]

export const KYC_STATUS = {
  // Initial state
  INIT: 'init',
  // Pending states (user should return home)
  PENDING: 'pending',
  ON_HOLD: 'onHold',
  // Success (proceed to live stream)
  COMPLETED: 'completed',
  // Failure states (return home)
  REJECTED: 'rejected',
  RETRY: 'retry',
  FAILED: 'failed',
  // Additional states
  ACTION_PENDING: 'actionPending',
  QUEUED: 'queued'
}

export const KYC_STATUS_MESSAGES = {
  // Initial state
  INIT: {
    title: 'ID VERIFICATION',
    subTitle: 'START VERIFICATION',
    message: 'Please complete your identity verification to continue.',
    type: 'info'
  },
  // Pending states (user should return home)
  PENDING_OR_ON_HOLD: {
    title: 'ID VERIFICATION',
    subTitle: 'PENDING',
    message: 'We are reviewing your documents and will get back once approved. Reach out to support if any issues.',
    type: 'warning'
  },
  QUEUED: {
    title: 'ID VERIFICATION',
    subTitle: 'IN QUEUE',
    message: 'Your verification is queued for review. This typically takes a few minutes.',
    type: 'info'
  },
  // Success (proceed to live stream)
  COMPLETED: {
    title: 'ID VERIFICATION',
    subTitle: 'VERIFIED !',
    message: '',
    type: 'success'
  },
  // Failure states (return home)
  REJECTED: {
    title: 'ID VERIFICATION',
    subTitle: 'FAILED',
    message: 'There was an issue with your documents. Please reach out to support to submit additional documents.',
    type: 'error'
  },
  RETRY: {
    title: 'ID VERIFICATION',
    subTitle: 'RETRY REQUIRED',
    message: 'Some documents need to be resubmitted. Please try again with correct documents.',
    type: 'warning'
  },
  FAILED: {
    title: 'ID VERIFICATION',
    subTitle: 'VERIFICATION FAILED',
    message: 'Verification workflow failed. Please try again or contact support.',
    type: 'error'
  },
  ACTION_PENDING: {
    title: 'ID VERIFICATION',
    subTitle: 'ACTION REQUIRED',
    message: 'Additional action required to complete your verification.',
    type: 'warning'
  }
}

export const KYC_LEVELS = {
  BASIC: 'basic-kyc-level',
  ADVANCED: 'advanced-kyc-level'
}

export const PROFILE_PREFIX = '/@'

export const ORIGINAL_GAME_PROVIDER = 'tequity'
