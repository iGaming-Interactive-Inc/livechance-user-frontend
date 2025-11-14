import React from 'react'
import { divide, plus } from 'number-precision'
import './rouletteTable.css'
import { v4 as uuid } from 'uuid'
import { useSelector } from 'react-redux'
import { DOZEN_MAP, LOW_HIGH_MAP, ROULETTE, ROULETTE_BET_TYPES, ROULETTE_COLORS_INDICES, defaultBetDetails } from '../../game-helpers'
import { showChipsInFormat } from '../../../../../../utils/helper'
import { getCurrentSelectedCurrency } from '../../../../../../utils/common-services/cookie.services'

const RouletteTable = ({
  isReadOnly,
  rouletteResult,
  betAmount,
  betDetailsMap,
  setBetDetailsMap,
  selectedChip,
  amountLock,
  setAmountLock,
  rouletteGameSetting,
  setBetDetailsUndoSequence,
  auth,
  autoBet
}) => {
  const { betLock, placedBetData, showWin } = useSelector(state => state.rouletteGame)
  const handleSetBetDetails = e => {
    const currentBetDetail = e.currentTarget.getAttribute('data-bet-type')
    const currentChips = e.currentTarget.getAttribute('data-chips')
    const _chips = plus(+currentChips, selectedChip)
    const _amount = divide(_chips, 1)
    const _totalBetAmount = plus(betAmount, divide(+selectedChip, 1))
    if (_totalBetAmount > +rouletteGameSetting?.maxBetData) {
      setAmountLock(true)
      return
    }
    if (amountLock) {
      setAmountLock(false)
    }
    setBetDetailsUndoSequence(prev => {
      return [...prev, { currentBetDetail, undoChips: +selectedChip, undoAmount: divide(+selectedChip, 1) }]
    })
    setBetDetailsMap(prev => ({
      ...prev,
      [currentBetDetail]: {
        chips: _chips,
        amount: _amount
      }
    }))
  }
  const currentSelectedCurrency = Number(getCurrentSelectedCurrency())

  return (
    <div className={`roulette-table ${autoBet ? 'roulette-table-auto' : ''}`}>
      {/* <div className='roulette-board' data-test='board'> */}
      {
          defaultBetDetails && defaultBetDetails.map(item => {
            const betType = item.split('_')[0]
            const typeDetail = item.split('_')[1]
            let content
            const classes = []
            switch (betType) {
              // Make sure to handle all the cases specified in the defaultBetDetails
              // Straight bet
              case '1': {
                content = typeDetail
                // For straight bet
                classes.push('straight-bet')

                let numberColor
                Object.keys(ROULETTE_COLORS_INDICES).forEach(color => {
                  ROULETTE_COLORS_INDICES[color].forEach(colorPoints => {
                    if (+typeDetail === ROULETTE[colorPoints[0]][colorPoints[1]]) {
                      if (+color === 1) {
                        numberColor = 'red'
                      } else if (+color === 2) {
                        numberColor = 'black'
                      }
                    }
                  })
                })
                if (!isReadOnly && showWin && +typeDetail === placedBetData?.winningNumber) {
                  classes.push('winNumber')
                } else if (isReadOnly && rouletteResult && +typeDetail === rouletteResult) {
                  classes.push('winNumber')
                }

                // Specify color of number
                if (+typeDetail !== 0) {
                  classes.push(`color-${numberColor}`)
                } else {
                  classes.push('zero-bet')
                }

                // Specify which dozen number lies in
                if (+typeDetail !== 0) {
                  classes.push(`select-${DOZEN_MAP[parseInt((+typeDetail - 1) / 12) + 1]}`)
                }

                // Specify if number is even or odd
                if (+typeDetail !== 0) {
                  // classes.push('odd-even-bet')
                  classes.push(`select-${+typeDetail % 2 === 0 ? 'even' : 'odd'}`)
                }

                // Specify which column the number is in
                if (+typeDetail !== 0) {
                  // classes.push('low-high-bet')
                  classes.push(`select-${LOW_HIGH_MAP[parseInt((+typeDetail - 1) / 18) + 1]}`)
                }

                if (+typeDetail !== 0) {
                  ROULETTE.forEach((column, c) => {
                    // console.log('c, column', c, column)
                    if (column.some(num => num === +typeDetail)) {
                      // classes.push(`straight-bet-${c + 1}`)
                      classes.push(`select-row-${c + 1}`)
                    }
                  })
                }

                break
              }
              // Column Bet
              case '6': {
                content = '2:1'
                classes.push('straight-bet')
                classes.push(`selected-row-${+typeDetail}`)
                break
              }
              // Dozen Bet
              case '7': {
                content = `${12 * (+typeDetail - 1) + 1} to ${12 * (+typeDetail)}`
                classes.push('dozen-bet')
                classes.push(`selected-${12 * (+typeDetail - 1) + 1}-${12 * (+typeDetail)}`)
                break
              }
              // Odd-Even Bet
              case '8': {
                content = typeDetail === '1' ? 'Odd' : 'Even'
                classes.push('odd-even-bet')
                classes.push(`selected-${content?.toLowerCase()}`)
                break
              }
              // Color bet
              case '9': {
                // This will not have content but Red or Black Color
                content = ''
                const selectedColor = typeDetail === '1' ? 'red' : 'black'
                classes.push('color-bet')
                classes.push(`selected-${selectedColor} color-${selectedColor}`)
                break
              }
              // low-high
              case '10': {
                content = `${18 * (+typeDetail - 1) + 1} to ${18 * (+typeDetail)}`
                classes.push('low-high-bet')
                classes.push(`selected-${18 * (+typeDetail - 1) + 1}-${18 * (+typeDetail)}`)
              }
            }
            return (
              !isReadOnly
                ? (
                  <button
                    type='button'
                    disabled={betLock || !auth}
                    className={`roulette-btn ${classes.join(' ')}`}
                    key={uuid()}
                    onClick={handleSetBetDetails}
                    data-bet-type={item}
                    style={{ gridArea: `${ROULETTE_BET_TYPES[betType]}_${typeDetail}` }}
                    data-chips={betDetailsMap[item].chips}
                  >
                    <div className='text'>{content}</div><div className={`chip ${betDetailsMap[item].chips === 0 ? '' : 'd-flex'}`}>{betDetailsMap[item].chips === 0 ? '' : <div className={`chips-coin ${currentSelectedCurrency === 2 ? 'blue-chip' : 'green-chip'}`}>{showChipsInFormat(betDetailsMap[item].chips)}</div>}</div>
                  </button>)
                : (
                  <button
                    type='button'
                    className={`roulette-btn ${classes.join(' ')}`}
                    key={uuid()}
                    data-bet-type={item}
                    style={{ gridArea: `${ROULETTE_BET_TYPES[betType]}_${typeDetail}` }}
                  >
                    <div className='text'>{content}</div><div className='chip' />
                  </button>)
            )
          })
        }
    </div>
  )
}

export default RouletteTable
