import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { divide, plus } from 'number-precision'
import './style.scss'

import { ChipWithGlowIcon, LiveCashWithGlowIcon } from '../../../../../icons'
import { getCurrentSelectedCurrency } from '../../../../../utils/common-services/cookie.services'
import { playPlaceChipSound, playWinSound } from '../../game-helper/soundManagerHook'
import { checkRouletteNumberColor } from '../../utils/common-functions'
import BettingBoard from './BettingBoard'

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

  const handleSetBetDetails = useCallback((e) => {
    const currentBetDetail = e.currentTarget.getAttribute('data-bet-type')
    const currentChips = e.currentTarget.getAttribute('data-chips')
    const _chips = plus(+currentChips, selectedChip)
    const _amount = divide(_chips, 1)
    const _totalBetAmount = plus(betAmount, divide(+selectedChip, 1))
    if (_totalBetAmount > +rouletteGameSetting?.maxBetData || _totalBetAmount > currentWalletBalance) {
      setAmountLock(true)
      return
    }
    setAmountLock(prev => prev ? false : prev)
    // if (amountLock) {
    //   setAmountLock(false)
    // }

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
  }, [betAmount, selectedChip, rouletteGameSetting?.maxBetData, currentWalletBalance, setAmountLock])

  const stableBetDetailsMap = useMemo(() => betDetailsMap, [betDetailsMap])

  const shouldShowTimer = useRef(true)

  const currentSelectedCurrency = isCreatorMode ? creatorModeSelectedCurrency : Number(getCurrentSelectedCurrency())
  const chipIcon = useMemo(() => {
    return currentSelectedCurrency === 2
      ? '/assets/images/chips.svg'
      : '/assets/images/greenChips.svg'
  }, [currentSelectedCurrency])

  useEffect(() => {
    if (timeLeft === 26 && betLock) {
      shouldShowTimer.current = false
    }
  }, [timeLeft])

  useEffect(() => {
    if (rouletteResult) {
      setResultAnnounced(true)
      playWinSound()
      const timer = setTimeout(() => setResultAnnounced(false), 3000)
      return () => clearTimeout(timer)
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

      <BettingBoard
        handleUndoLastChip={handleUndoLastChip}
        handleRecentRoundBets={handleRecentRoundBets}
        handleClearBets={handleClearBets}
        betLock={betLock}
        isReadOnly={isReadOnly}
        isPreviousBetClean={isPreviousBetClean}
        handleSetBetDetails={handleSetBetDetails}
        betDetailsMap={stableBetDetailsMap}
        chipIcon={chipIcon}
      />
    </section>
  )
}

export default AtomicRouletteTable
