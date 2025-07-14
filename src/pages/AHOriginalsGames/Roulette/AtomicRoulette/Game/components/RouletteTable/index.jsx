import React from 'react'
import './AtomicRouletteTable.css'
import { v4 as uuid } from 'uuid'
import { useSelector } from 'react-redux'
import { DOZEN_MAP, LOW_HIGH_MAP, ROULETTE, ROULETTE_COLORS_INDICES, defaultBetDetails } from '../../game-helpers'
import { ClearIcon, UndoIcon } from '../../../../../../../icons'
import UtcClock from '../../../../../../../components/UtcClock'
import { ROULETTE_BET_TYPES } from '../../constants'
import { showChipsInFormat } from '../../../../../../../utils/helper'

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
  hostModal,
  autoBet,
  handleClearBets,
  handleUndoLastChip,
  handleSetBetDetails
}) => {
  // const { placedBetData, showWin } = useSelector(state => state.rouletteGame)
  const { betLock } = useSelector((state) => state.atomicRouletteGame)

  return (
    <div className={`${betLock ? 'table-disable' : ' '} flex-1 table-roulette-table`}>
      <div className='roulette-btn-box align-items-center'>
        <button
          type='button' className='btn text-btn'
          onClick={handleUndoLastChip}
        >
          <UndoIcon />
          <span className='text fw-bold'>Undo</span>
        </button>
        {/* <p className=' fs-large m-0 text-white'> */}
        <UtcClock classes='fs-5 m-0 text-white' />
        {/* </p> */}
        <button
          type='button' className='btn text-btn'
          onClick={handleClearBets}
        >
          <span className='text fw-bold'>
            Clear
          </span>
          <ClearIcon />
        </button>
      </div>
      <div className={`${betLock ? 'table-disable' : ' '} roulette-table`}>
        {
          defaultBetDetails && defaultBetDetails.map(item => {
            const lastUnderscoreIndex = item.lastIndexOf('_')
            const betType = item.substring(0, lastUnderscoreIndex)
            const typeDetail = item.substring(lastUnderscoreIndex + 1)
            let content
            const classes = []
            switch (betType) {
              // Make sure to handle all the cases specified in the defaultBetDetails
              // Straight bet
              case 'STRAIGHT': {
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
                // if (showWin && +typeDetail === placedBetData?.winningNumber) {
                //   classes.push('winNumber')
                // } else if (isReadOnly && rouletteResult && +typeDetail === rouletteResult) {
                //   classes.push('winNumber')
                // }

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
                  classes.push(`select-${+typeDetail % 2 === 0 ? 'even' : 'odd'}`)
                }

                // Specify which column the number is in
                if (+typeDetail !== 0) {
                  classes.push(`select-${LOW_HIGH_MAP[parseInt((+typeDetail - 1) / 18) + 1]}`)
                }

                if (+typeDetail !== 0) {
                  ROULETTE.forEach((column, c) => {
                    if (column.some(num => num === +typeDetail)) {
                      classes.push(`select-row-${c + 1}`)
                    }
                  })
                }

                break
              }
              // Column Bet
              case 'COLUMN': {
                content = '2:1'
                classes.push('straight-bet')
                classes.push(`straight-row-${+typeDetail}`)
                break
              }
              // Dozen Bet
              case 'DOZEN': {
                content = `${12 * (+typeDetail - 1) + 1} to ${12 * (+typeDetail)}`
                classes.push('dozen-bet')
                classes.push(`selected-${12 * (+typeDetail - 1) + 1}-${12 * (+typeDetail)}`)
                break
              }
              // Odd-Even Bet
              case 'ODD_EVEN': {
                content = typeDetail === '1' ? 'Odd' : 'Even'
                classes.push('odd-even-bet')
                classes.push(`selected-${content?.toLowerCase()}`)
                break
              }
              // Color bet
              case 'COLOR': {
                content = ''
                const selectedColor = typeDetail === '1' ? 'red' : 'black'
                classes.push('color-bet')
                classes.push(`selected-${selectedColor} color-${selectedColor}`)
                break
              }
              // low-high
              case 'LOW_HIGH': {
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
                    className={`roulette-btn ${classes.join(' ')} ${betDetailsMap[item].hostBet ? 'host-bet' : ''}`}
                    key={uuid()}
                    onClick={handleSetBetDetails}
                    data-bet-type={item}
                    style={{ gridArea: `${ROULETTE_BET_TYPES[betType]}_${typeDetail}` }}
                    data-chips={betDetailsMap[item].chips}
                  >
                    <div className='text'>{content}</div><div className={`chip ${betDetailsMap[item].chips === 0 ? '' : 'd-flex'}`}>{betDetailsMap[item].chips === 0 ? '' : <div className='chips-coin'>{showChipsInFormat(betDetailsMap[item].chips)}</div>}</div>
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
    </div>
  )
}

export default RouletteTable
