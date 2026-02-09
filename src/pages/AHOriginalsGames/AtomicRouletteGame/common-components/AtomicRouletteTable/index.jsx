import { useEffect, useRef, useState } from 'react'
// import { useSelector } from 'react-redux'

import { divide, plus } from 'number-precision'
import { v4 as uuid } from 'uuid'

import './style.scss'

import { ChipWithGlowIcon, LiveCashWithGlowIcon } from '../../../../../icons'
import { getCurrentSelectedCurrency } from '../../../../../utils/common-services/cookie.services'
import { defaultBetDetails, DOZEN_MAP, LOW_HIGH_MAP, ROULETTE, ROULETTE_COLORS_INDICES, showChipsInFormat } from '../../game-helper'
import { playPlaceChipSound, playWinSound } from '../../game-helper/soundManagerHook'
import { checkRouletteNumberColor } from '../../utils/common-functions'
import { ROULETTE_BET_TYPES } from '../../utils/constants'
import UtcClock from '../UtcClock'

const AtomicRouletteTable = ({
  betLock,
  isReadOnly,
  isGameRunning,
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
  handleClearBets,
  handleUndoLastChip,
  timeLeft,
  handleRecentRoundBets,
  currentWalletBalance,
  isCreatorMode,
  creatorModeSelectedCurrency,
  isPreviousBetClean = true
}) => {
  const [resultAnnounced, setResultAnnounced] = useState(false)

  const handleSetBetDetails = e => {
    const currentBetDetail = e.currentTarget.getAttribute('data-bet-type')
    const currentChips = e.currentTarget.getAttribute('data-chips')
    const _chips = plus(+currentChips, selectedChip)
    const _amount = divide(_chips, 1)
    const _totalBetAmount = plus(betAmount, divide(+selectedChip, 1))
    if (_totalBetAmount > +rouletteGameSetting?.maxBetData || _totalBetAmount > currentWalletBalance) {
      setAmountLock(true)
      return
    }
    if (amountLock) {
      setAmountLock(false)
    }
    setBetDetailsUndoSequence(prev => {
      return [...prev, { currentBetDetail, undoChips: +selectedChip, undoAmount: divide(+selectedChip, 1) }]
    })

    playPlaceChipSound()

    setBetDetailsMap(prev => {
      return ({
        ...prev,
        [currentBetDetail]: {
          ...prev[currentBetDetail],
          chips: _chips,
          amount: _amount
        }
      })
    })
  }

  const shouldShowTimer = useRef(true)

  const currentSelectedCurrency = isCreatorMode ? creatorModeSelectedCurrency : Number(getCurrentSelectedCurrency())
  const chipIcon = currentSelectedCurrency === 2
    ? '/assets/images/chips.svg'
    : '/assets/images/greenChips.svg'

  useEffect(() => {
    if (timeLeft === 26 && betLock) {
      shouldShowTimer.current = false
    }
  }, [timeLeft])

  useEffect(() => {
    if (rouletteResult) {
      setResultAnnounced(true)

      playWinSound()
      setTimeout(() => setResultAnnounced(false), 3000)
    }
  }, [rouletteResult])

  return (
    <section className='my-lg-3 mb-0 mt-3 position-relative'>
      {betLock &&
        <div className='overlay-state position-absolute d-flex flex-column justify-content-center align-items-center'>
          {shouldShowTimer.current &&
            <p>
              Prepare for next round
            </p>}
          {shouldShowTimer.current && timeLeft > 26 &&
            <span>
              <img src='/assets/images/glow-roulette.svg' alt='' />
              {`${timeLeft - 26} sec`}
            </span>}
        </div>}

      {resultAnnounced &&
        <div className='position-absolute inset-0 winning-score-model'>
          <div className={`score-popup d-flex flex-column align-items-center ${+rouletteResult?.currencyId === 2 ? 'blue-glow' : 'green-glow'}`}>
            <p className={`number d-flex align-items-center justify-content-center ${checkRouletteNumberColor(rouletteResult?.winningNumber)}`}>
              {Number(rouletteResult?.winningNumber) === 37 ? '00' : rouletteResult?.winningNumber}
            </p>
            <p className={`multiplier ${+rouletteResult?.currencyId === 2 ? 'multiplier__blue' : 'multiplier__green'}`}>
              <span className='multiplier-value'>{(rouletteResult?.winningAmount / rouletteResult?.betAmount).toFixed(2)}</span>
              <span className='multiplier-x'>x</span>
            </p>
            <p className={`chip-score ${+rouletteResult?.currencyId === 2 ? 'blue-win-glow' : 'green-win-glow'}`}>
              {rouletteResult?.winningAmount}
              <div className='blur-icon'>
                {+rouletteResult?.currencyId === 2 ? <ChipWithGlowIcon width={35} height={35} /> : <LiveCashWithGlowIcon width={37} height={37} />}
              </div>
            </p>
          </div>
        </div>}
      <div className='d-flex gap-3 align-items-center'>
        <div className='w-100'>
          <div className='d-flex gap-1 gap-lg-3 align-items-center'>
            <div
              className='undo-clear-icon undo-button'
              onClick={handleUndoLastChip}
            >
              <img src='/assets/images/undo-icon.svg ' alt='undo icon' className='me-2' />
              Undo
            </div>

            <div className='cet-time'>
              <p>
                <UtcClock classes='cet-time' />
              </p>
            </div>

            <div
              className='undo-clear-icon'
              onClick={handleRecentRoundBets}
            >
              <img src='/assets/images/repeat-icon.svg ' alt='repeat icon' className='me-2' />
              Repeat bet
            </div>

            <div
              className='undo-clear-icon'
              onClick={handleClearBets}
            >
              <img src='/assets/images/clear.svg ' alt='clear icon' className='me-2' />
              Clear
            </div>
          </div>
          <div className={`position-relative ${betLock ? 'table-disable' : ' '} roulette-table`}>
            {defaultBetDetails && defaultBetDetails.map(item => {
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
                      disabled={betLock || !isPreviousBetClean}
                      className={`roulette-btn ${classes.join(' ')} ${betDetailsMap[item].hostBet ? 'host-bet' : ''} ${betDetailsMap[item].winningNumber ? 'winning-number' : ''}`}
                      key={uuid()}
                      onClick={handleSetBetDetails}
                      data-bet-type={item}
                      style={{ gridArea: `${ROULETTE_BET_TYPES[betType]}_${typeDetail}` }}
                      data-chips={betDetailsMap[item].chips}
                    >
                      <div className='text'>
                        {content}
                      </div>
                      <div
                        className={`chip ${betDetailsMap[item].chips === 0 ? '' : 'd-flex'}`}
                      >
                        {
                          betDetailsMap[item].chips === 0
                            ? ''
                            : (
                              <div
                                className='chips-coin'
                                style={{ '--chip-icon': `url(${chipIcon})` }}
                              >
                                {showChipsInFormat(betDetailsMap[item].chips)}
                              </div>
                              )
                        }
                      </div>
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
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AtomicRouletteTable
