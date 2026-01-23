import { divide } from 'number-precision'
import { cartesianProductOfArrays } from '../../../../utils/common-functions'

// There are 3 horizontals and 12 verticals in this matrix
export const ROULETTE = [[3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36], [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35], [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]]

export const ROULETTE_BET_TYPES = {
  1: 'straight',
  2: 'split-horizontal',
  3: 'street',
  4: 'corner',
  5: 'line',
  6: 'column',
  7: 'dozen',
  8: 'odd-even',
  9: 'color',
  10: 'low-high',
  11: 'split-vertical'
}

export const DOZEN_MAP = {
  1: '1-12',
  2: '13-24',
  3: '25-36'
}

export const LOW_HIGH_MAP = {
  1: '1-18',
  2: '19-36'
}

export const ROULETTE_PAYOUTS = {
  1: 36,
  2: 18,
  3: 12,
  4: 9,
  5: 6,
  6: 3,
  7: 3,
  8: 2,
  9: 2,
  10: 2,
  11: 18
}

export const ROULETTE_COLORS_INDICES = {
  1: [[0, 0], [0, 2], [0, 3], [0, 5], [0, 6], [0, 8], [0, 9], [0, 11], [2, 0], [2, 2], [2, 5], [2, 6], [2, 8], [2, 11], [1, 1], [1, 4], [1, 7], [1, 10]],
  2: [[0, 1], [0, 4], [0, 7], [0, 10], [2, 1], [2, 4], [2, 7], [2, 10], [1, 0], [1, 2], [1, 3], [1, 5], [1, 6], [1, 8], [1, 9], [1, 11], [2, 3], [2, 9]]
}

export const FORMAL_NUMBERS = {
  1: '1st',
  2: '2nd',
  3: '3rd'
}

export const ROULETTE_BETS = {
  1: straightNo => {
    if (straightNo < 0 || straightNo > 36) {
      return null
    }
    return [straightNo]
  },
  2: splitNo => {
    if (splitNo < 1 || splitNo > 33) {
      return null
    }
    const horizontal = Math.ceil(splitNo / 11) - 1
    const vertical = (splitNo - 1) % 11
    return [ROULETTE[horizontal][vertical], ROULETTE[horizontal][vertical + 1]]
  },
  3: streetNo => {
    if (streetNo < 1 || streetNo > 12) {
      return null
    }
    const horizontals = [0, 1, 2]
    const verticals = [streetNo - 1]
    const numbers = cartesianProductOfArrays(horizontals, verticals).map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  4: cornerNo => {
    if (cornerNo < 1 || cornerNo > 22) {
      return null
    }
    const horizontals = [Math.ceil(cornerNo / 11) - 1, Math.ceil(cornerNo / 11) - 1 + 1]
    const verticals = [(cornerNo - 1) % 11, (cornerNo - 1) % 11 + 1]
    const numbers = cartesianProductOfArrays(horizontals, verticals).map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  5: lineNo => {
    if (lineNo < 1 || lineNo > 11) {
      return null
    }
    const horizontals = [0, 1, 2]
    const verticals = [lineNo - 1, lineNo]
    const cartesian = cartesianProductOfArrays(horizontals, verticals)
    const numbers = cartesian.map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  6: columnNo => {
    if (columnNo < 1 || columnNo > 3) {
      return null
    }
    const horizontals = [(columnNo - 1)]
    const verticals = Array.from(Array(12).keys())
    const cartesian = cartesianProductOfArrays(horizontals, verticals)
    const numbers = cartesian.map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  7: dozenNo => {
    // 1 for first 12, 2 for second 12 and 3 for third 12
    if (dozenNo < 1 || dozenNo > 3) {
      return null
    }
    const horizontals = [0, 1, 2]
    const verticals = [0, 1, 2, 3].map(item => (item + (dozenNo - 1) * 4))
    const cartesian = cartesianProductOfArrays(horizontals, verticals)
    const numbers = cartesian.map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  8: oddOrEven => {
    // 1 for odd, 2 for even
    if (oddOrEven < 1 || oddOrEven > 2) {
      return null
    }
    const numbers = oddOrEven === 1 ? Array.from(Array(36).keys(), x => x + 1).filter(x => x % 2 === 1) : Array.from(Array(36).keys(), x => x + 1).filter(x => x % 2 === 0)
    return numbers
  },
  9: color => {
    // 1 for red, 2 for black
    if (color < 1 || color > 2) {
      return null
    }
    const numbers = ROULETTE_COLORS_INDICES[color].map(point => ROULETTE[point[0]][point[1]])
    return numbers
  },
  10: lowOrHigh => {
    // 1 for first 18, 2 for second 18
    if (lowOrHigh < 1 || lowOrHigh > 2) {
      return null
    }
    const horizontals = [0, 1, 2]
    const verticals = [0, 1, 2, 3, 4, 5].map(item => (item + (lowOrHigh - 1) * 6))
    const cartesian = cartesianProductOfArrays(horizontals, verticals)
    const numbers = cartesian.map(item => ROULETTE[item[0]][item[1]])
    return numbers
  },
  11: splitNo => {
    if (splitNo < 1 || splitNo > 24) {
      return null
    }
    const horizontal = Math.ceil(splitNo / 12) - 1
    const vertical = (splitNo - 1) % 12
    return [ROULETTE[horizontal][vertical], ROULETTE[horizontal + 1][vertical]]
  }
}

// Remember all the straight bets should be at the last
export const defaultBetDetails = [
  'COLUMN_3', 'COLUMN_2', 'COLUMN_1',
  'DOZEN_1', 'DOZEN_2', 'DOZEN_3', 'ODD_EVEN_1', 'ODD_EVEN_2', 'COLOR_1', 'COLOR_2', 'LOW_HIGH_1', 'LOW_HIGH_2',
  'STRAIGHT_0', 'STRAIGHT_00', 'STRAIGHT_1', 'STRAIGHT_2', 'STRAIGHT_3', 'STRAIGHT_4',
  'STRAIGHT_5', 'STRAIGHT_6', 'STRAIGHT_7', 'STRAIGHT_8', 'STRAIGHT_9',
  'STRAIGHT_10', 'STRAIGHT_11', 'STRAIGHT_12', 'STRAIGHT_13', 'STRAIGHT_14',
  'STRAIGHT_15', 'STRAIGHT_16', 'STRAIGHT_17', 'STRAIGHT_18', 'STRAIGHT_19',
  'STRAIGHT_20', 'STRAIGHT_21', 'STRAIGHT_22', 'STRAIGHT_23', 'STRAIGHT_24',
  'STRAIGHT_25', 'STRAIGHT_26', 'STRAIGHT_27', 'STRAIGHT_28', 'STRAIGHT_29',
  'STRAIGHT_30', 'STRAIGHT_31', 'STRAIGHT_32', 'STRAIGHT_33', 'STRAIGHT_34',
  'STRAIGHT_35', 'STRAIGHT_36'
]

// export const initialAutoBetConditions = {
//   stopOnProfit: '0.000000',
//   stopOnLoss: '0.0000000',
//   onWin: 0,
//   onLoss: 0
// }

export const initialStateBetDetailsMap = () => {
  const obj = {}
  defaultBetDetails.forEach(item => {
    obj[item] = { chips: 0, amount: 0, hostBet: false, winningNumber: false }
  })
  return obj
}

export const rouletteNumberColor = (num) => {
  let result
  if (num === 0) {
    return 'color-zero'
  }
  Object.keys(ROULETTE_COLORS_INDICES).forEach(color => {
    if (ROULETTE_COLORS_INDICES[color].some(point => ROULETTE[point[0]][point[1]] === num)) {
      result = +color
    }
  })
  return result === 1 ? 'color-red' : 'color-black'
}

export const getWinningBetTypes = winningNumber => {
  const results = []
  defaultBetDetails.forEach(betDetail => {
    const betType = +betDetail.split('_')[0]
    const betNumber = +betDetail.split('_')[1]

    const isWin = ROULETTE_BETS[betType](betNumber).includes(winningNumber)
    let content
    if (isWin) {
      switch (betType) {
        case 6:
          content = `${FORMAL_NUMBERS[betNumber]} Column`
          break
        case 7:
          content = `${12 * (betNumber - 1) + 1} to ${12 * (betNumber)}`
          break
        case 8:
          content = betNumber === 1 ? 'Odd' : 'Even'
          break
        case 9:
          content = betNumber === 1 ? 'Red' : 'Black'
          break
        case 10:
          content = betNumber === 1 ? 'Low' : 'High'
          break
      }
    }
    if (content) {
      results.push(content)
    }
  })
  return results
}

export const manipulateBetDetailsMapForHostBets = (initialObj, hostObj) => {
  const updatedObj = { ...initialObj }

  hostObj.forEach(({ betType, betNumber }) => {
    let key = `${betType}_${betNumber}`
    if (betType === 'STRAIGHT' && betNumber === 37) {
      key = `${betType}_00`
    }
    if (updatedObj[key]) {
      updatedObj[key].hostBet = true
    }
  })

  return updatedObj
}

export const removeWinningNumberFromBetDetailsMap = (betDetailsMap) => {
  const updatedObj = { ...betDetailsMap }
  Object.keys(betDetailsMap).forEach(key => {
    if (updatedObj[key]) {
      updatedObj[key].winningNumber = false
    }
  })

  return betDetailsMap
}

export const makeBetDetailsMapForHostBetsCompletionEnd = (betDetailsMap) => {
  return Object.keys(betDetailsMap).reduce((acc, key) => {
    acc[key] = { ...betDetailsMap[key], hostBet: false, winningNumber: false }
    return acc
  }, {})
}

export const updateInitialBetWithDefault = (defaultBets, initialObj) => {
  const { value, betNumber } = defaultBets?.defaultBet
  const betAmount = defaultBets?.defaultBetAmount?.value
  const key = `${value}_${betNumber}`

  if (initialObj[key]) {
    initialObj[key].chips = betAmount // Set chips to defaultBetAmount
    initialObj[key].amount += betAmount // A
    initialObj[key].winningNumber = false // Reset winning number status
    return initialObj
  }
}

export const defaultTable = {
  '6_1': {
    chips: 0,
    amount: 0
  },
  '6_2': {
    chips: 0,
    amount: 0
  },
  '6_3': {
    chips: 0,
    amount: 0
  },
  '7_1': {
    chips: 0,
    amount: 0
  },
  '7_2': {
    chips: 0,
    amount: 0
  },
  '7_3': {
    chips: 0,
    amount: 0
  },
  '8_1': {
    chips: 0,
    amount: 0
  },
  '8_2': {
    chips: 0,
    amount: 0
  },
  '9_1': {
    chips: 0,
    amount: 0
  },
  '9_2': {
    chips: 1,
    amount: 1
  },
  '10_1': {
    chips: 0,
    amount: 0
  },
  '10_2': {
    chips: 0,
    amount: 0
  },
  '1_0': {
    chips: 0,
    amount: 0
  },
  '1_1': {
    chips: 0,
    amount: 0
  },
  '1_2': {
    chips: 0,
    amount: 0
  },
  '1_3': {
    chips: 0,
    amount: 0
  },
  '1_4': {
    chips: 0,
    amount: 0
  },
  '1_5': {
    chips: 0,
    amount: 0
  },
  '1_6': {
    chips: 0,
    amount: 0
  },
  '1_7': {
    chips: 0,
    amount: 0
  },
  '1_8': {
    chips: 0,
    amount: 0
  },
  '1_9': {
    chips: 0,
    amount: 0
  },
  '1_10': {
    chips: 0,
    amount: 0
  },
  '1_11': {
    chips: 0,
    amount: 0
  },
  '1_12': {
    chips: 0,
    amount: 0
  },
  '1_13': {
    chips: 0,
    amount: 0
  },
  '1_14': {
    chips: 0,
    amount: 0
  },
  '1_15': {
    chips: 0,
    amount: 0
  },
  '1_16': {
    chips: 0,
    amount: 0
  },
  '1_17': {
    chips: 0,
    amount: 0
  },
  '1_18': {
    chips: 0,
    amount: 0
  },
  '1_19': {
    chips: 0,
    amount: 0
  },
  '1_20': {
    chips: 0,
    amount: 0
  },
  '1_21': {
    chips: 0,
    amount: 0
  },
  '1_22': {
    chips: 0,
    amount: 0
  },
  '1_23': {
    chips: 0,
    amount: 0
  },
  '1_24': {
    chips: 0,
    amount: 0
  },
  '1_25': {
    chips: 0,
    amount: 0
  },
  '1_26': {
    chips: 0,
    amount: 0
  },
  '1_27': {
    chips: 0,
    amount: 0
  },
  '1_28': {
    chips: 0,
    amount: 0
  },
  '1_29': {
    chips: 0,
    amount: 0
  },
  '1_30': {
    chips: 0,
    amount: 0
  },
  '1_31': {
    chips: 0,
    amount: 0
  },
  '1_32': {
    chips: 0,
    amount: 0
  },
  '1_33': {
    chips: 0,
    amount: 0
  },
  '1_34': {
    chips: 0,
    amount: 0
  },
  '1_35': {
    chips: 0,
    amount: 0
  },
  '1_36': {
    chips: 0,
    amount: 0
  }
}

export const showChipsInFormat = chips => {
  if (chips >= 1000) {
    return `${parseInt(divide(chips, 1000))}K${chips % 1000 === 0 ? '' : '+'}`
  }
  if (chips >= 1000000) {
    return `${parseInt(divide(chips, 1000))}M${chips % 1000 === 0 ? '' : '+'}`
  }

  return chips
}

export const convertToNumber = (value) => {
  const mapping = {
    1: 1,
    10: 10,
    100: 100,
    '1K': 1000,
    '10K': 10000,
    '100K': 100000
  }

  return mapping[value] || NaN // Return NaN if value is not found
}

export const recentBetMapDetails = (recent, current) => {
  const merged = {}

  for (const key of Object.keys(recent)) {
    merged[key] = {
      chips: Number(recent[key].chips) || 0,
      amount: Number(recent[key].amount) || 0,
      hostBet: current[key].hostBet
    }
  }

  return merged
}
