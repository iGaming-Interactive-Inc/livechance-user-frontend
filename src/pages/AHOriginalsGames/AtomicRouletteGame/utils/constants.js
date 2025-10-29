import { v4 as uuidv4 } from 'uuid'

export const ROULETTE_BET_TYPES = {
  STRAIGHT: 'straight',
  SPLIT_HORIZONTAL: 'split-horizontal',
  STREET: 'street',
  CORNER: 'corner',
  LINE: 'line',
  COLUMN: 'column',
  DOZEN: 'dozen',
  ODD_EVEN: 'odd-even',
  COLOR: 'color',
  LOW_HIGH: 'low-high',
  SPLIT_VERTICAL: 'split-vertical'
}

export const DEFAULT_LIMIT = 20
export const DEFAULT_PAGE_CALLS = 10

export const MAX_MESSAGE_CHARACTERS_LIMIT = 200

export const GAME_DEFAULT_SETTINGS = 'default_game_settings_atomicRoulette_player'
export const GAME_DEFAULT_STREAM_SETTINGS = 'default_game_settings_atomicRoulette_streamer'

export const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]
export const BLUE_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35]

// Atomic Roulette

export const TIME_ZONE_CONSTANTS = [
  { id: uuidv4(), value: 'option1', label: 'UTC' },
  // { id: uuidv4(), value: 'option2', label: 'EST' },
  // { id: uuidv4(), value: 'option3', label: 'ETC' },
  { id: uuidv4(), value: 'option2', label: 'Local' }
]

export const DEFAULT_BETS_OPTIONS = [
  { id: uuidv4(), value: 'COLOR', label: 'Black', betNumber: 2, betDetail: '9_2' },
  { id: uuidv4(), value: 'COLOR', label: 'Red', betNumber: 1, betDetail: '9_1' },
  { id: uuidv4(), value: 'ODD_EVEN', label: 'Even', betNumber: 2, betDetail: '8_2' },
  { id: uuidv4(), value: 'ODD_EVEN', label: 'Odd', betNumber: 1, betDetail: '8_1' },
  { id: uuidv4(), value: 'LOW_HIGH', label: '1-18', betNumber: 1, betDetail: '10_1' },
  { id: uuidv4(), value: 'LOW_HIGH', label: '19-36', betNumber: 2, betDetail: '10_2' }
]

export const DEFAULT_BETS_AMOUNT_OPTIONS = [
  { id: uuidv4(), value: '1', label: '1' },
  { id: uuidv4(), value: '5', label: '5' },
  { id: uuidv4(), value: '10', label: '10' },
  { id: uuidv4(), value: '15', label: '15' },
  { id: uuidv4(), value: '20', label: '20' },
  { id: uuidv4(), value: '25', label: '25' }
]
export const DEFAULT_ENTRY_FEES_OPTIONS = [
  { id: uuidv4(), value: '0', label: 'Free' },
  { id: uuidv4(), value: '1000', label: '1K' },
  { id: uuidv4(), value: '2000', label: '2K' },
  { id: uuidv4(), value: '3000', label: '3K' },
  { id: uuidv4(), value: '5000', label: '5K' },
  { id: uuidv4(), value: '10000', label: '10K' },
  { id: uuidv4(), value: '20000', label: '20K' }
]

export const DEFAULT_MAX_SPINS_OPTIONS = [
  { id: uuidv4(), value: '5', label: '5' },
  { id: uuidv4(), value: '10', label: '10' },
  { id: uuidv4(), value: '20', label: '20' },
  { id: uuidv4(), value: '30', label: '30' },
  { id: uuidv4(), value: '50', label: '50' },
  { id: uuidv4(), value: '100', label: '100' },
  { id: uuidv4(), value: '200', label: '200' }
]
export const userItems = [
  {
    image: 'https://randomuser.me/api/portraits/men/32.jpg',
    userName: 'John Doe',
    count: 123,
    rating: 'R',
    title: 'Top Streamer of the Week',
    description: 'Known for interactive gaming sessions and high viewer engagement.'
  },
  {
    userName: 'Jane Smith',
    count: 240,
    rating: 'G',
    title: 'Creative Live Artist',
    description: 'Streams digital illustrations and hosts creative workshops.'
  },
  {
    image: 'https://randomuser.me/api/portraits/men/10.jpg',
    userName: 'Chris Evans',
    count: 180,
    rating: 'R',
    title: 'Roulette Champion',
    description: 'Dominates the roulette tables with calculated strategies.'
  },
  {
    image: 'https://randomuser.me/api/portraits/women/65.jpg',
    userName: 'Emma Watson',
    count: 310,
    rating: 'G',
    title: 'Live Podcast Host',
    description: 'Engaging discussions with special guests from around the world.'
  },
  {
    image: 'https://randomuser.me/api/portraits/men/99.jpg',
    userName: 'Mike Johnson',
    count: 95,
    rating: 'R',
    title: 'Beginner Streamer',
    description: 'New to the scene but rapidly gaining followers with fun content.'
  }
]

export const STREAM_RATINGS = [
  { label: 'G', value: 'G' },
  { label: 'R', value: 'R' },
  { label: '∞', value: 'X' }
]

export const DEFAULT_SORTING_FILTERS = [
  { id: uuidv4(), value: 'atoz', label: 'A => Z' },
  { id: uuidv4(), value: 'ztoa', label: 'Z => A' },
  { id: uuidv4(), value: 'gtox', label: 'Rating G => ∞' },
  { id: uuidv4(), value: 'xtoz', label: 'Rating X => G' },
  { id: uuidv4(), value: 'most-popular', label: 'Most popular' }
]

export const MANUAL_AUTO_BET = [
  { label: 'Manual', value: 'manual' },
  { label: 'Automatic', value: 'auto' }
]

export const STREAM_OPTIONS = [
  { label: 'Public', value: 'public' },
  { label: 'Private', value: 'private' }
]

export const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50

export const FAIRNESS_TABS = [
  { label: 'Seeds', value: 'seeds' },
  { label: 'Verify', value: 'verify' }
]

export const generateStreamId = () => {
  const uuid = uuidv4().replace(/-/g, '')
  const uniqueID = uuid.substring(0, 6)
  return uniqueID
}

export const IS_MP4_STREAM = 'ATOMIC_ROULETTE_IS_STREAM'
export const MP4_LINK = 'ATOMIC_ROULETTE_DEFAULT_STREAM_URL'
export const MP4_STREAM_STARTED_AT = 'ATOMIC_ROULETTE_STREAM_STARTED_AT'

export const freeSpinsConstant = 'ATOMIC_ROULETTE_FREE_SPINS'
export const freeSpinsCount = 4
export const isThisFirstSpin = 'IS_THIS_FIRST_SPIN'
