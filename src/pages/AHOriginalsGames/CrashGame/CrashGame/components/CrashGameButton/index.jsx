import React, { useState, memo, useEffect } from 'react'

import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
// import { setDemoBetAmount, setDemoBetPlaced, setDemoTargetPayout } from '../../redux-store/redux-slices/Games/demoCrashGame'
import { setShowLoginPopup } from '../../../../../../redux-store/redux-slices/gameSetting'
import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { MIN_PAYOUT } from '../../../../../../utils/constants'
import LobbyWin from '../../../../../../components/LobbyWins/LobbyWin'

const CrashGameButton = props => {
  const {
    handleEscapeBet,
    autoBetCounter,
    betId,
    cancelAutoBet,
    betHistoryData,
    setBetPlaceDisabled,
    handleBetPlace,
    betPlaceDisabled, // used in autobet mode
    handleCancelBetPlace,
    setDisableInput,
    user,
    betAmountError,
    autoEscapeResult,
    autoRateError,
    placeBetError,
    crashGameTimerData,
    crashGameRoundStoppedData,
    showLoading,
    isVisibleAutoBet,
    isVisibleplacedBet,
    confirmRollOver,
    rollCounting,
    // handleDemoBetPlace,
    betAmount,
    placeBetInAdvance,
    setPlaceBetInAdvance,
    launched,
    targetPayout,
    isCashOut,
    setIsCashOut,
    currentRunningBet,
    showCancelBet,
    setShowCancelBet,
    startBetAudio
  } = props

  const [gameTimerRunning, setGameTimerRunning] = useState(false)
  const dispatch = useDispatch()

  const { t } = useTranslation('crashGame')
  const isLoggedIn = getAuthToken()

  useEffect(() => {
    if (placeBetInAdvance) {
      setShowCancelBet(true)
    }
  }, [placeBetInAdvance])

  useEffect(() => {
    if (crashGameTimerData) {
      setGameTimerRunning(crashGameTimerData?.data?.runningStatus)
    }
  }, [crashGameTimerData?.data?.runningStatus])

  useEffect(() => {
    if (crashGameRoundStoppedData && !placeBetInAdvance) {
      setShowCancelBet(false)
    }
  }, [crashGameRoundStoppedData])

  useEffect(() => {
    // array of users who place bets
    if (betHistoryData?.length > 0 && betId?.length > 0) {
      const rollOverFromStorage = localStorage.getItem('rollOver')

      const ownBet = betHistoryData.filter(ele => ele?.id === betId)[0]
      if (ownBet && autoBetCounter < 1 && parseInt(rollOverFromStorage) < 1) {
        setShowCancelBet(parseFloat(ownBet?.escapeRate) < 1)
      }
    }
  }, [betHistoryData, betId])

  const placeBetOnClick = () => {
    if (betAmountError.length === 0 && autoRateError.length === 0) {
      startBetAudio.play()
      if (user && gameTimerRunning) {
        handleBetPlace()
        setShowCancelBet(true)
      }

      if (!gameTimerRunning) {
        setPlaceBetInAdvance(true)
        setShowCancelBet(true)
      }
    }
  }

  useEffect(() => {
    if (placeBetError) {
      setShowCancelBet(false)
      setBetPlaceDisabled(false)
    }
  }, [placeBetError, betPlaceDisabled])

  // Cancel manual bet
  const cancelManualBetOnClick = () => {
    if (user && gameTimerRunning) {
      handleCancelBetPlace()
      setDisableInput(false)
    }
    setPlaceBetInAdvance(false)
    setShowCancelBet(false)
  }

  const cashOutOnClick = () => {
    handleEscapeBet()
    // setDisableInput(false)
    // setShowCancelBet(false)
  }

  useEffect(() => {
    if (autoEscapeResult.length > 0) {
      setShowCancelBet(false)
    }
  }, [autoEscapeResult])

  useEffect(() => {
    if (
      betAmountError.length > 0 ||
      autoRateError.length > 0 ||
      placeBetError?.length > 0
    ) {
      setShowCancelBet(false)
    }
  }, [betAmountError, autoRateError, placeBetError])

  // To cancel autobet
  const cancelAutoBetClick = e => {
    e.stopPropagation()
    setShowCancelBet(false)
    cancelAutoBet()
  }
  if (!user) {
    return (
      <div className='mb-md-0 mt-md-2'>
        <button type='button' className='game-button' data-bs-toggle='modal' data-bs-target='#registerModal'>Place Bet</button>
      </div>
    )
  }

  return (
    <div className='mb-md-0 mt-md-2'>
      {isVisibleplacedBet && // BetMode manual
        ((showCancelBet)
          ? (
              (gameTimerRunning || placeBetInAdvance)
                ? (
                  <button
                    disabled={betPlaceDisabled}
                    className='game-button'
                    onClick={() => {
                      if (user) {
                        cancelManualBetOnClick()
                      }
                      // else if (isDemoGame) {
                      //   handleCancelDemoBet()
                      // }
                      setIsCashOut(false)
                    }}
                  >
                    <div>
                      {(placeBetInAdvance && launched) ? t('buttonText.cancelNext') : t('buttonText.cancelBet')}
                    </div>
                  </button>
                  )
                : showLoading
                  ? (
                    <button disabled className='game-button'>
                      {t('buttonText.loading')}
                    </button>
                    )
                  : (
                    <button
                      className='game-button'
                      id='cashout-btn'
                      disabled={isCashOut}
                      onClick={() => {
                        if (user) {
                          cashOutOnClick()
                        }
                        setIsCashOut(true)
                      }}
                    >
                      <div>
                        {t('buttonText.escapeBet')}
                      </div>
                    </button>
                    )
            )
          : (
            <>
              <button
                className='game-button'
                disabled={
                  betPlaceDisabled ||
                  // !gameTimerRunning ||
                  !betAmount ||
                  (targetPayout < MIN_PAYOUT.CRASH) ||
                  !targetPayout
                  // ||
                  // (localStorage.getItem('rollOver') &&
                  //   parseInt(localStorage.getItem('rollOver')) > 0)
                }
                onClick={() => {
                  placeBetOnClick()
                  setIsCashOut(false)
                }}
              >
                <div>
                  {(betPlaceDisabled || !gameTimerRunning) ? t('buttonText.playNext') : t('buttonText.placeBet')}
                </div>
              </button>
            </>
            ))}

      {isVisibleAutoBet && // BetMode Auto
        (betPlaceDisabled
          ? (!!currentRunningBet && !gameTimerRunning && !placeBetInAdvance)
              ? (
                <button
                  className='game-button'
                  onClick={(e) => {
                    cashOutOnClick()
                    setIsCashOut(true)
                  }}
                >
                  <div>
                    {t('buttonText.escapeBet')}
                  </div>
                </button>
                )
              : (
                <button
                  className='game-button'
                  onClick={(e) => {
                    cancelAutoBetClick(e)
                    setIsCashOut(false)
                  }}
                >
                  <div>
                    {t('buttonText.cancelAutoBet')}
                    {(autoBetCounter - rollCounting) > 0 ? `( ${(autoBetCounter - rollCounting)} )` : ''}
                  </div>
                </button>
                )
          : (
            <>
              <button
                type='button'
                className='game-button'
                disabled={
                  // !gameTimerRunning ||
                  showCancelBet ||
                  // autoBetCounter <= 0 ||
                  // !autoBetCounter ||
                  !betAmount ||
                  (targetPayout < MIN_PAYOUT.CRASH) ||
                  !targetPayout
                  // ||
                  // (localStorage.getItem('rollOver') &&
                  //   parseInt(localStorage.getItem('rollOver')) > 0)
                }
                onClick={() => {
                  if (isLoggedIn) {
                    confirmRollOver(true)
                    startBetAudio.play()
                  } else {
                    dispatch(setShowLoginPopup(true))
                  }
                  setIsCashOut(false)
                }}
                data-toggle={betPlaceDisabled ? '' : 'modal'}
              >
                <div>
                  {(betPlaceDisabled || !gameTimerRunning) ? t('buttonText.autoNext') : t('buttonText.startAutoBet')}
                </div>
              </button>
            </>
            ))}

      {!isVisibleAutoBet && <LobbyWin gameId={1} />}
    </div>
  )
}

export default memo(CrashGameButton)
