import { ChipsIcon, NoteIcon } from '../../icons'
import { getCurrentSelectedCurrency } from '../common-services/cookie.services'
import { LEVELS, TRANSACTION_STATUS } from '../constants'

/**
 * Generate a random card number between [1,52]
 * @returns {number}
 */
export const randomCardGenerate = () => {
  return Math.floor(Math.random() * 52) + 1
}

export const generateClientSeed = () => {
  const availableChars = '0123456789abcdef'
  let seed = ''
  for (let i = 0; i < 32; i++) {
    seed +=
          availableChars[Math.floor(Math.random() * availableChars.length)]
  }
  return seed
}

export const cartesianProductOfArrays = (...a) => a.reduce((a, b) => a.flatMap(d => b.map(e => [d, e].flat())))

export const getPayloadFromToken = (token) => {
  if (token) {
    return JSON.parse(atob(token.split('.')[1]))
  }
}

export const getAmountByCurrencyCode = (wallets, currencyCode) => {
  const wallet = wallets.find(w => w.currency.code === currencyCode)
  return wallet ? wallet.amount : 0
}

export const getWalletById = (wallets, id) => {
  return wallets.find(wallet => String(wallet.id) === String(id)) || null
}

export const getCurrentSelectedCurrencyIcon = () => {
  const currentSelectedCurrency = Number(getCurrentSelectedCurrency())
  return currentSelectedCurrency === 2 ? <ChipsIcon /> : <NoteIcon />
}

export const formatWalletAmount = (amount) => {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
  } else if (amount >= 1000) {
    return (amount / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
  } else if (!amount) {
    return '0'
  } else return amount.toString()
}
export const mergeLiveWinsArrayObjectsToOne = (data) => {
  if (!data || !data.casinoWinners || !data.transactions) return []

  // Add casinoGame: true for all casinoWinners
  const casinoRows = (data.casinoWinners.rows || []).map(item => ({
    ...item,
    casinoGame: true
  }))

  const transactionRows = data.transactions.rows || []

  // merge both casinoWinners + transactions
  const combined = [...casinoRows, ...transactionRows]

  // map to new unified format
  const mapped = combined.map((item, index) => ({
    id: index + 1,
    img: '/assets/images/casinoGameFallback.jpg',
    amount: Number(item.amount).toFixed(3),
    gameId: item.gameId,
    createdAt: item.createdAt,
    casinoGame: !!item.casinoGame, // preserve true for casino ones
    currencyId: item.currencyId,
    gameInfo: item.casinoGame ? item.game : null
  }))

  // sort descending by createdAt
  return mapped.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const getCurrentLevelProgressPercentage = (currentXP) => {
  // Identify last and next level XP breakpoints from LEVELS
  let lastIdx = 0
  for (let i = 0; i < LEVELS.length; i++) {
    const levelXP = Number(LEVELS[i]?.xp || 0)
    if (levelXP <= currentXP) {
      lastIdx = i
    } else {
      break
    }
  }
  const nextIdx = Math.min(lastIdx + 1, LEVELS.length - 1)
  const lastLevelBreakpoint = Number(LEVELS[lastIdx]?.xp || 0)
  const nextLevelBreakpoint = Number(LEVELS[nextIdx]?.xp || lastLevelBreakpoint)

  const denom = nextLevelBreakpoint - lastLevelBreakpoint

  const rawPercent = denom > 0 ? ((currentXP - lastLevelBreakpoint) / denom) * 100 : 100
  return Math.max(0, Math.min(100, rawPercent))
}

export const getTransactionStatusClass = (status) => {
  switch (status?.toLowerCase()) {
    case TRANSACTION_STATUS.PAID:
    case TRANSACTION_STATUS.SUCCESS:
    case TRANSACTION_STATUS.CLAIMED:
    case TRANSACTION_STATUS.COMPLETED:
    case TRANSACTION_STATUS.CREATED:
    case TRANSACTION_STATUS.PROCESSED:
    case TRANSACTION_STATUS.REFUNDED:
    case TRANSACTION_STATUS.SENT:
    case TRANSACTION_STATUS.NEW:
      return 'completed'

    case TRANSACTION_STATUS.PENDING:
    case TRANSACTION_STATUS.PROCESSING:
    case TRANSACTION_STATUS.ON_HOLD:

      return 'pending'

    case TRANSACTION_STATUS.UNPAID:
    case TRANSACTION_STATUS.CANCELLED:
    case TRANSACTION_STATUS.FAILED:
    case TRANSACTION_STATUS.EXPIRED:
      return 'failed'

    default:
      return ''
  }
}

export const giveNamesInProperFormat = (input) => {
  if (!input || typeof input !== 'string') return ''

  // Step 1: Replace snake_case underscores with space
  let str = input.replace(/_/g, ' ')

  // Step 2: Add space before camelCase capital letters (e.g., casualGame → casual Game)
  str = str.replace(/([a-z])([A-Z])/g, '$1 $2')

  // Step 3: Convert multiple spaces to one
  str = str.replace(/\s+/g, ' ').trim()

  // Step 4: Capitalize each word
  str = str
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

  return str
}

export const capitalizeFirstLetter = (str) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}