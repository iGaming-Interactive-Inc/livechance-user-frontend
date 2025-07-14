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

export const MAX_MESSAGE_CHARACTERS_LIMIT = 200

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

export const DEFAULT_LANGUAGE_OPTIONS = [
  { id: uuidv4(), value: 'en', label: 'English' },
  { id: uuidv4(), value: 'es', label: 'Spanish' },
  { id: uuidv4(), value: 'fr', label: 'French' },
  { id: uuidv4(), value: 'it', label: 'Italian' },
  { id: uuidv4(), value: 'pt', label: 'Portuguese' }
]
