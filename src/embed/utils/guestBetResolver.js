import { ROULETTE_PAYOUTS, ROULETTE_BETS } from '../../pages/AHOriginalsGames/AtomicRouletteGame/game-helper'

/**
 * Resolve guest bets client-side against a winning number.
 *
 * @param {Object} betDetailsMap - The bet details map (keyed by position, e.g. STRAIGHT_5, COLUMN_1)
 * @param {number} winningNumber - The winning roulette number (0-37, where 37 = 00)
 * @returns {{ won: boolean, payout: number, netResult: number, bets: Array }}
 */
export const resolveGuestBets = (betDetailsMap, winningNumber) => {
  let totalBet = 0
  let totalPayout = 0
  const resolvedBets = []

  for (const [key, bet] of Object.entries(betDetailsMap)) {
    const amount = bet.amount || 0
    if (amount <= 0 || bet.hostBet) continue

    totalBet += amount

    // Parse bet type and number from key (e.g. "STRAIGHT_5", "COLUMN_1")
    const parsed = parseBetKey(key)
    if (!parsed) continue

    const { betTypeId, betNumber } = parsed

    // Special case: STRAIGHT_00 covers winningNumber 37 (double zero)
    let coveredNumbers
    if (betTypeId === 1 && betNumber === 37) {
      coveredNumbers = [37]
    } else {
      coveredNumbers = ROULETTE_BETS[betTypeId]?.(betNumber)
    }
    if (!coveredNumbers) continue

    const isWin = coveredNumbers.includes(winningNumber)
    if (isWin) {
      const multiplier = ROULETTE_PAYOUTS[betTypeId] || 0
      const winAmount = amount * multiplier
      totalPayout += winAmount
      resolvedBets.push({ key, amount, won: true, payout: winAmount })
    } else {
      resolvedBets.push({ key, amount, won: false, payout: 0 })
    }
  }

  return {
    won: totalPayout > 0,
    payout: totalPayout,
    netResult: totalPayout - totalBet,
    totalBet,
    bets: resolvedBets
  }
}

/**
 * Parse a bet detail map key into betTypeId and betNumber.
 * Keys follow the pattern: TYPE_NUMBER (e.g. STRAIGHT_5, SPLIT_HORIZONTAL_3, COLUMN_1)
 */
const parseBetKey = (key) => {
  const typeMap = {
    STRAIGHT: 1,
    SPLIT_HORIZONTAL: 2,
    STREET: 3,
    CORNER: 4,
    LINE: 5,
    COLUMN: 6,
    DOZEN: 7,
    ODD_EVEN: 8,
    COLOR: 9,
    LOW_HIGH: 10,
    SPLIT_VERTICAL: 11
  }

  for (const [prefix, betTypeId] of Object.entries(typeMap)) {
    if (key.startsWith(prefix + '_')) {
      const numberPart = key.slice(prefix.length + 1)
      const betNumber = numberPart === '00' ? 37 : parseInt(numberPart, 10)
      if (isNaN(betNumber)) continue
      return { betTypeId, betNumber }
    }
  }
  return null
}

/**
 * Calculate total bet amount from a bet details map.
 */
export const calculateTotalBet = (betDetailsMap) => {
  let total = 0
  for (const bet of Object.values(betDetailsMap)) {
    if ((bet.amount || 0) > 0 && !bet.hostBet) {
      total += bet.amount
    }
  }
  return total
}
