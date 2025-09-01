import { ChipsIcon, NoteIcon } from '../../icons'
import { getCurrentSelectedCurrency } from '../common-services/cookie.services'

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
  return currentSelectedCurrency === 1 ? <ChipsIcon /> : <NoteIcon />
}

export const formatWalletAmount = (amount) => {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
  }
  if (amount >= 1000) {
    return (amount / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
  }
  return amount.toString()
}
