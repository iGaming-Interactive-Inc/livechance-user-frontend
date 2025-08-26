import { lazy, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useHistory } from 'react-router-dom'
import currencyList from '../../../../utils/currency.json'

import { Howl } from 'howler'
import Tooltip from 'rc-tooltip'
import 'rc-tooltip/assets/bootstrap_white.css'
import { isMobile } from 'react-device-detect'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useDeepCompareEffect, useLocalStorage } from 'react-use'
import AboutCurrentGame from '../../../../components/AboutCurrentGame'
import { useToast } from '../../../../components/CustomAddToast'
import ErrorMessage from '../../../../components/ErrorMessage'
import GamePopup from '../../../../components/GamePopup'
import EnableMaxBet from '../../../../components/GamePopupContent/EnableMaxBet'
import FairnessContent from '../../../../components/GamePopupContent/FairnessContent'
import GameRuleContent from '../../../../components/GamePopupContent/GameRuleContent'
import { assetsLoaded, startLoadingAssets } from '../../../../GamePixiLogic/CrashGame/scripts/assetsLoad'
import { createCashout } from '../../../../GamePixiLogic/CrashGame/scripts/gameManager'
import useAsyncState from '../../../../Hooks/useAsyncState'
import { setLiveStatsData } from '../../../../redux-store/redux-slices/games'
import { setPlacedCrashBetId, setRoundBetResult } from '../../../../redux-store/redux-slices/Games/crashGame'
import { setGameWiseSounds } from '../../../../redux-store/redux-slices/gameSetting'
import { setShowSideNav } from '../../../../redux-store/redux-slices/settings'
import { setRedirectToAfterLogin } from '../../../../redux-store/redux-slices/Users/user'
import { cancelCrashBet, escapeCrashBet, getAllRoundHistory, placedBetCrashGame } from '../../../../redux-store/redux/thunk/Games/crashGame'
import { BET_RESULT, DEFAULT_GAME_ID, MAX_BET_COUNT, MAX_INCREASED_BY_PERCENTAGE, MIN_PAYOUT, ROUTE_PATHS } from '../../../../utils/constants/index'
import { blockInvalidChar, blockInvalidCharWithDecimal, cryptoToFiat } from '../../../../utils/helper'
import loginState from '../../../../utils/userSession'
import GameSettingsFooter from '../../../GameSettingFooter'
import HighlightedBetsSection from '../../../HighlightedBetsSection'
import CrashGamePlacedBets from '../CrashGamePlacedBets'
import './crashGame.scss'
import useCrashGameSocketNameSpace from './socket/useCrashGameSocketNameSpace'

// const CrashGameAllBets = lazy(() => import('../AllBets/index'))
const CrashGameResultSection = lazy(() => import('../CrashGameResultSection'))
const CrashGameTimer = lazy(() => import('../CrashGameTimer'))
const CrashGameButton = lazy(() => import('../CrashGameButton'))

export const CRASH_BET_MODES = {
  MANUAL: 'manual',
  AUTO: 'auto'
}

export const AUTO_BET_TABS = {
  CONTROLS: 'controls',
  LEADERBOARD: 'leaderboard'
}
const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50
const gameName = 'crash'

const CrashGame = () => {
  const {
    listenGraphTimer, listenPlacedBets, listenRoundBettingOnHold, listenRoundStart,
    listenRoundStop, listenWaitingTimer
  } = useCrashGameSocketNameSpace()
  const history = useHistory()
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { t } = useTranslation('crashGame')
  const isDemoGame = !!window?.location?.pathname?.match('/demo')

  const [crashGameRoundStartedData, setCrashGameRoundStartedData] = useState(null)
  const [crashGameRoundStoppedData, setCrashGameRoundStoppedData] = useState(null)
  const [crashGameRoundOnHoldData, setCrashGameRoundOnHoldData] = useState(null)
  const [crashGameTimerData, setCrashGameTimerData] = useState(null)
  const [crashGameGraphTimerData, setCrashGameGraphTimerData] = useState(null)
  const [crashGamePlacedBetData, setCrashGamePlacedBetData] = useState(null)
  const [betAmount, setBetAmount] = useState('1')
  const [targetPayout, setTargetPayout] = useState('2')
  const [disableInput, setDisableInput] = useState(false)
  const [crashGameSetting, setCrashGameSetting] = useState(null)
  const [betAmountError, setBetAmountError] = useState('')
  const [autoRateError, setAutoRateError] = useState('')
  const [rollOverCount, setRollOverCount] = useAsyncState(0)
  const [betPlaceDisabled, setBetPlaceDisabled] = useState(false)
  const [autoBetCounter, setAutoBetCounter] = useState(0)
  const [roundStarted, setRoundStarted] = useState(false)
  const [autoEscapeResult, SetAutoEscapeResult] = useState('')
  const [currentWallet, setCurrentWallet] = useState(null)
  const [convertedFiatBetAmount, setConvertedFiatBetAmount] = useState('0')
  const [enableTheatreMode, setEnableTheatreMode] = useState(true)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [launched, setLaunched] = useState(false)

  const [betMode, setBetMode] = useState(CRASH_BET_MODES.MANUAL)
  const [autoBetTab, setAutoBetTab] = useState(AUTO_BET_TABS.CONTROLS)

  const [resetOnWin, setResetOnWin] = useState(false)
  const [resetOnLoss, setResetOnLoss] = useState(false)
  const [increasedByOnWin, setIncreasedByOnWin] = useState(0)
  const [increasedByOnLoss, setIncreasedByOnLoss] = useState(0)
  const [isBetAmountIncreased, setIsBetAmountIncreased] = useState(false)
  const [isCashedOutShown, setIsCashedOutShown] = useState(false)
  const autoBetProfitRef = useRef(0)
  const [autoBetStopAmountOnProfit, setAutoBetStopAmountOnProfit] = useState(0)
  const [autoBetStopAmountOnLoss, setAutoBetStopAmountOnLoss] = useState(0)
  const [profit, setProfit] = useState(0)
  const [winCount, setWinCount] = useState(0)
  const [lossCount, setLossCount] = useState(0)
  const [wagered, setWagered] = useState(0)
  const [placeBetInAdvance, setPlaceBetInAdvance] = useState(false)
  const [betAmountFocus, setBetAmountFocus] = useState(false)
  const [betCountFocus, setBetCountFocus] = useState(false)
  const [targetPayoutFocus, setTargetPayoutFocus] = useState(false)
  const [isCashOut, setIsCashOut] = useState(false)
  const [showPlayerResult, setShowPlayerResult] = useState(true)
  const [currentRunningBet, setCurrentRunningBet] = useState(null)
  const [autoBetStart, setAutoBetStart] = useAsyncState(0)
  const [showCancelBet, setShowCancelBet] = useState(false)
  const [isMaxBtnEnable, setIsMaxBtnEnable] = useLocalStorage('is-max-btn-enable-crash', false)

  const { user, selectedFiat, displayFiatCurrency, selectedWallet } = useSelector(state => state.user)
  const { betHistoryData, placedCrashBetId, resultData, allRoundHistoryData } = useSelector(state => state?.crashGame)
  const { systemGameData, demoWallet, gameWiseSounds } = useSelector(state => state.gameSetting)
  const { allCustomGames, favoriteGames } = useSelector(state => state.games)

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID?.CRASH, [allCustomGames?.length])
  const isCurrentGameFav = useMemo(() => favoriteGames?.customGames?.count && !!favoriteGames?.customGames?.rows?.find(game => game?.Game?.id === currentGameId), [favoriteGames?.customGames?.count])
  const startBetAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Crash/Xylophone Win.wav'],
      loop: false
    })
    return audio
  }, [])

  const cashoutBetAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Crash/Game Unlock.mp3'],
      loop: false
    })
    return audio
  }, [])

  useEffect(() => {
    !assetsLoaded && startLoadingAssets()

    const handleCrashGameRoundStartedData = (e) => {
      setCrashGameRoundStartedData(e)
    }

    const handleCrashGameRoundOnHoldData = (e) => {
      setCrashGameRoundOnHoldData(e)
    }

    const handleCrashGameRoundStoppedData = (e) => {
      setCrashGameRoundStoppedData(e)
    }

    const handleCrashGameTimerData = (e) => {
      setCrashGameTimerData(e)
    }

    const handleCrashGamePlacedBetData = (e) => {
      setCrashGamePlacedBetData(e)
    }

    const handleCrashGameGraphTimerData = (e) => {
      setCrashGameGraphTimerData(e)
    }
    // as soon as the component is mounted, do the following tasks: subscribe to socket events
    const cleanRoundStart = listenRoundStart(handleCrashGameRoundStartedData)
    const cleanRoundStoppedData = listenRoundStop(handleCrashGameRoundStoppedData)
    const cleanRoundBettingOnHold = listenRoundBettingOnHold(handleCrashGameRoundOnHoldData)
    const cleanWaitingTimer = listenWaitingTimer(handleCrashGameTimerData)
    const cleanGraphTimer = listenGraphTimer(handleCrashGameGraphTimerData)
    const cleanPlacedBets = listenPlacedBets(handleCrashGamePlacedBetData)
    return () => {
      cleanRoundStart()
      cleanRoundStoppedData()
      cleanRoundBettingOnHold()
      cleanWaitingTimer()
      cleanGraphTimer()
      cleanPlacedBets()
    }
  }, [])

  const resetStats = () => {
    setProfit(0)
    setWinCount(0)
    setLossCount(0)
    setWagered(0)
  }

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('crash-wrap-styles', 'game-section-body')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('crash-wrap-styles', 'game-section-body')
    }
  }, [])

  useEffect(() => {
    dispatch(getAllRoundHistory({ addToast, offset: 0, limit: 10 }))
  }, [])

  useDeepCompareEffect(() => {
    const myBet = crashGamePlacedBetData?.data.find(placedBet => placedBet.userId === user?.id)
    if (myBet) {
      const { result, betAmount, winningAmount } = myBet
      dispatch(setLiveStatsData({ result, betAmount, winningAmount }))

      if (myBet?.result === 'won') {
        const profit = parseFloat(myBet?.winningAmount) - parseFloat(myBet?.betAmount)
        setProfit(prevState => (prevState + profit))
        setWagered(prevState => (prevState + parseFloat(myBet?.betAmount)))
        setWinCount(prevState => prevState + 1)
      } else {
        setWagered(prevState => (prevState + parseFloat(myBet?.betAmount)))
        setLossCount(prevState => prevState + 1)
      }
    }
  }, [crashGamePlacedBetData])

  // useEffect(() => {
  //   // subscribe to socket events
  //   !assetsLoaded && startLoadingAssets()
  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/roundStarted', handleCrashGameRoundStartedData)

  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/roundStopped', handleCrashGameRoundStoppedData)

  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/roundBettingOnHold', handleCrashGameRoundOnHoldData)

  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/waitingTimer', handleCrashGameTimerData)

  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/graphTimer', handleCrashGameGraphTimerData)

  //   manager
  //     .socket('/crash-game')
  //     .on('/crash-game/placedBets', handleCrashGamePlacedBetData)

  //   return () => {
  //     // before the component is destroyed, unbind all event handlers used in this component
  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/roundStarted', handleCrashGameRoundStartedData)

  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/roundStopped', handleCrashGameRoundStoppedData)

  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/roundBettingOnHold', handleCrashGameRoundOnHoldData)

  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/waitingTimer', handleCrashGameTimerData)

  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/graphTimer', handleCrashGameGraphTimerData)

  //     manager
  //       .socket('/crash-game')
  //       .off('/crash-game/placedBets', handleCrashGamePlacedBetData)
  //   }
  // }, [manager])

  const { token } = loginState.userSession || {}

  useEffect(() => {
    return () => {
      if (
        !localStorage.getItem('rollOver') ||
        (localStorage.getItem('rollOver') &&
          parseInt(localStorage.getItem('rollOver')) < 1)
      ) {
        localStorage.setItem('rollOver', rollOverCount.toString())
      }
    }
  }, [rollOverCount])

  useEffect(() => {
    if (crashGameTimerData) {
      setRoundStarted(crashGameTimerData?.data?.runningStatus)
      if (crashGameTimerData?.data?.runningStatus === true && placeBetInAdvance && !isDemoGame) {
        handleBetPlace()
      }
      // if (isDemoGame && crashGameTimerData?.data?.runningStatus === true && placeBetInAdvance) {
      //   handleDemoBetPlace()
      // }
    }
  }, [crashGameTimerData?.data?.runningStatus])

  useEffect(() => {
    if (betHistoryData.length > 0 && placedCrashBetId.length > 0) {
      const ownBet = betHistoryData.filter(
        ele => ele.id === placedCrashBetId
      )[0]
      if (ownBet && ownBet.result && ownBet.result.length > 0) {
        SetAutoEscapeResult(ownBet.result)
      }
    }
  }, [betHistoryData])

  useEffect(() => {
    let currentWalletData = null
    if (selectedWallet?.currencyId) {
      currentWalletData = user?.wallets.find(
        ele => ele.currencyId === selectedWallet?.currencyId
      )
    }
    if (systemGameData) {
      const gamesSettings = systemGameData?.find(
        ele => ele.gameId === DEFAULT_GAME_ID.CRASH)
      const maxBetData = gamesSettings.maxBet?.[currentWalletData?.currency.code]
      const maxProfitData =
        gamesSettings.maxProfit?.[currentWalletData?.currency.code]
      const minBetData = gamesSettings.minBet?.[currentWalletData?.currency.code]
      setCrashGameSetting({ maxBetData, maxProfitData, minBetData })
    }

    if (systemGameData && user && currentWalletData) {
      // const currentWalletData = user?.wallets.find(
      //   ele => ele.currencyId === selectedWallet?.currencyId
      // )
      const gamesSettings = systemGameData?.find(
        ele => ele.gameId === DEFAULT_GAME_ID.CRASH
      )
      const maxBetData = gamesSettings.maxBet?.[currentWalletData?.currency.code]

      const maxProfitData =
        gamesSettings.maxProfit[currentWalletData?.currency.code]
      const minBetData = gamesSettings.minBet?.[currentWalletData?.currency.code]
      setCrashGameSetting({ maxBetData, maxProfitData, minBetData })
      if (minBetData) {
        // const currentUnit = allCurrencies?.find(
        //   ele => ele.code === currentWalletData?.currency.code
        // )?.units
        const minCurrentUnitAmount = minBetData
        if (!betAmount) {
          setBetAmount(
            parseFloat(
              Number(minCurrentUnitAmount)
                .toFixed(10)
                .replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1')
            ))
        }
      }
    }
  }, [user?.id, selectedWallet?.currencyId, systemGameData])

  useEffect(() => {
    if (systemGameData && user && selectedWallet) {
      const currentWalletData = user?.wallets.find(
        ele => ele.currencyId === selectedWallet.currencyId
      )
      setCurrentWallet(currentWalletData)
    }
  }, [user, selectedWallet, systemGameData])

  const handleCancelBetPlace = async () => {
    try {
      dispatch(cancelCrashBet({ addToast }))
    } catch (e) {
      addToast({ message: e.message, appearance: 'error' })
    }
  }

  const handleEscapeBet = async () => {
    try {
      dispatch(escapeCrashBet({ addToast }))
    } catch (e) {
      addToast({ message: e.message, appearance: 'error' })
    }
  }

  const handleBetPlace = async () => {
    const currentCurrency = currentWallet?.currency.code.toUpperCase()
    const realBetAmount = betAmount
    if (realBetAmount > currentWallet?.amount) {
      setBetAmountError(t('messages.noBalance'))
    } else {
      if (realBetAmount > crashGameSetting?.maxBetData) {
        setBetAmountError(
          `${t('messages.maxBetAmount')} ${crashGameSetting?.maxBetData
          } ${currentCurrency} ${t('messages.limit')}`
        )
      } else if (realBetAmount < crashGameSetting?.minBetData) {
        setBetAmountError(
          `${t('messages.minBetAmount')} ${Number(crashGameSetting?.minBetData)?.toFixed(10)
          } ${currentCurrency} ${t('messages.notAchieved')}`
        )
      } else if (!targetPayout || parseFloat(targetPayout) < 1.01) {
        setAutoRateError(t('messages.autoRateWarning'))
      } else {
        const payload = {
          currencyId: selectedWallet?.currencyId,
          betAmount: Number(realBetAmount),
          autoRate: Number(targetPayout)
        }
        dispatch(placedBetCrashGame({ payload, addToast }))
        setPlaceBetInAdvance(false)
      }
    }
  }

  // const handleDemoBetPlace = async () => {
  //   const currentCurrency = currentWallet?.currency.code.toUpperCase()
  //   const realBetAmount = betAmount
  //   if (realBetAmount > currentWallet?.amount) {
  //     setBetAmountError(t('messages.noBalance'))
  //   } else {
  //     if (realBetAmount > crashGameSetting?.maxBetData) {
  //       setBetAmountError(
  //         `${t('messages.maxBetAmount')} ${crashGameSetting?.maxBetData
  //         } ${currentCurrency} ${t('messages.limit')}`
  //       )
  //     } else if (realBetAmount < crashGameSetting?.minBetData) {
  //       setBetAmountError(
  //         `${t('messages.minBetAmount')} ${Number(crashGameSetting?.minBetData)?.toFixed(10)
  //         } ${currentCurrency} ${t('messages.notAchieved')}`
  //       )
  //     } else if (!targetPayout || parseFloat(targetPayout) < 1.01) {
  //       setAutoRateError(t('messages.autoRateWarning'))
  //     } else {
  //       // TODO DEDUCT BET AMOUNT FROM DEMO WALLET
  //       dispatch(setDemoBetPlaced(true))
  //       dispatch(setDemoBetAmount(realBetAmount))
  //       dispatch(setDemoTargetPayout(Number(targetPayout)))
  //       const updatedDemoWallet = demoWallet - Number(realBetAmount)
  //       dispatch(setDemoWallet(updatedDemoWallet))
  //       addToast({message: ('Bet Placed  successfully'), appearance: 'success' })
  //       setPlaceBetInAdvance(false)
  //     }
  //   }
  // }

  const confirmRollOver = async () => {
    if (!user) {
      setBetPlaceDisabled(false)
      setRollOverCount(0)
      setAutoBetStart(0)
      addToast({ message: t('messages.placeBetWarning'), appearance: 'error' })
      return
    }
    const realBetAmount = betAmount
    if (rollOverCount === 0) setAutoBetStart(prev => prev + 1)

    if (realBetAmount > currentWallet?.amount) {
      setRollOverCount(0)
      setAutoBetStart(0)
      setBetAmountError(t('messages.inSufficientBalanceWarning'))
    } else {
      const currentCurrency = currentWallet?.currency.code.toUpperCase()
      if (realBetAmount > crashGameSetting?.maxBetData) {
        setRollOverCount(0)
        setAutoBetStart(0)
        setBetAmountError(
          `${t('messages.maxBetAmount')} ${crashGameSetting?.maxBetData
          } ${currentCurrency} ${t('messages.limit')}`
        )
      } else if (realBetAmount < crashGameSetting?.minBetData) {
        setRollOverCount(0)
        setAutoBetStart(0)
        setBetAmountError(
          `${t('messages.minBetAmount')} ${crashGameSetting?.minBetData?.toFixed(10)
          } ${currentCurrency} ${t('messages.notAchieved')}`
        )
      } else if (parseFloat(targetPayout) < 1.01) {
        setAutoRateError(t('messages.autoRateWarning'))
      } else {
        if (roundStarted && rollOverCount >= 0) {
          setDisableInput(true)
          try {
            const payload = {
              currencyId: selectedWallet?.currencyId,
              betAmount: Number(realBetAmount),
              autoRate: Number(targetPayout)
            }
            dispatch(placedBetCrashGame({ payload, addToast }))
            if (rollOverCount !== 0) setAutoBetCounter(prevCount => prevCount + 1)
          } catch (e) {
            addToast({ message: e.message, appearance: 'error' })
            setBetPlaceDisabled(false)
            setRollOverCount(0)
            setIsBetAmountIncreased(false)
            setAutoBetCounter(0)
            setAutoBetStart(0)
            setDisableInput(false)
          }
        }
        if (rollOverCount >= 0 || autoBetStart > 0) {
          setBetPlaceDisabled(true)
          setDisableInput(true)
          setIsBetAmountIncreased(false)
        }
      }
    }
  }

  useEffect(() => {
    dispatch(setShowSideNav(false))
  }, [])

  useEffect(async () => {
    setIsCashedOutShown(false)
    if ((rollOverCount > 0 || autoBetStart > 0) && betPlaceDisabled) {
      setAutoBetCounter(prevCount => prevCount + 1)
      setIsBetAmountIncreased(false)
      if ((rollOverCount > 0 && autoBetCounter < rollOverCount) || autoBetStart > 0) {
        if (!disableInput) setDisableInput(true)
        try {
          const realBetAmount = betAmount
          const payload = {
            currencyId: selectedWallet.currencyId,
            betAmount: Number(realBetAmount),
            autoRate: Number(targetPayout)
          }
          if (autoBetStart) setAutoBetStart(prev => prev + 1)
          dispatch(placedBetCrashGame({ payload, addToast }))
        } catch (e) {
          addToast({ message: e.message, appearance: 'error' })
          setBetPlaceDisabled(false)
          setRollOverCount(0)
          setAutoBetCounter(0)
          setAutoBetStart(0)
          setDisableInput(false)
        }
      } else {
        setBetPlaceDisabled(false)
        autoBetProfitRef.current = 0
        setRollOverCount(0)
        setAutoBetCounter(0)
        setAutoBetStart(0)
        setDisableInput(false)
      }
    }
  }, [crashGameRoundStartedData?.data.roundId])

  useEffect(() => {
    if (crashGameRoundOnHoldData) {
      setRoundStarted(false)
    }
  }, [crashGameRoundOnHoldData?.data.roundId])

  useEffect(() => {
    if (crashGameRoundStoppedData) {
      setRoundStarted(false)
      dispatch(setPlacedCrashBetId(''))
      SetAutoEscapeResult('')
      dispatch(setRoundBetResult(null))
      setCurrentRunningBet(null)
      if (autoBetStart === MAX_AUTO_BET_LIMIT_WITHOUT_INPUT && betHistoryData?.find(bet => bet.userId === user?.id && !!bet.result)) {
        setShowCancelBet(false)
        cancelAutoBet()
      }
    }
  }, [crashGameRoundStoppedData?.data.roundId])

  useEffect(() => {
    if (selectedWallet?.currency?.code && selectedFiat) {
      const realBetAmount = betAmount
      cryptoToFiat(selectedWallet?.currency?.code, selectedFiat, realBetAmount).then(res => {
        setConvertedFiatBetAmount(res)
      }).catch(e => {
        console.log(e)
      })
    }
  }, [betAmount, selectedWallet?.currency?.code, selectedFiat])

  const validateBetAmount = (amount) => {
    let minBetAmt = 1
    let maxBetAmt = 1
    if (crashGameSetting) {
      minBetAmt = parseFloat(
        crashGameSetting?.minBetData
      )
      maxBetAmt = parseFloat(
        crashGameSetting?.maxBetData
      )
    }
    if (amount > maxBetAmt) {
      return maxBetAmt
    }
    if (amount < minBetAmt) {
      return amount
    } else {
      return amount
    }
  }

  const validateBetCount = (count) => {
    if (count > MAX_BET_COUNT.CRASH_AUTO_BET) {
      return MAX_BET_COUNT.CRASH_AUTO_BET
    }
    return count
  }

  const validateIncreasedAmount = (amount) => {
    if (amount > MAX_INCREASED_BY_PERCENTAGE.CRASH_AUTO_BET) {
      return MAX_INCREASED_BY_PERCENTAGE.CRASH_AUTO_BET
    }
    return amount
  }

  const validateTargetPayout = (payout) => {
    if (payout < MIN_PAYOUT.CRASH && payout >= 1) {
      return payout
    }
    return payout
  }

  const cancelAutoBet = () => {
    setAutoBetCounter(0)
    setAutoBetStart(0)
    setRollOverCount(0)
    setBetPlaceDisabled(false)
    setDisableInput(false)
    handleCancelBetPlace()
    setAutoBetStopAmountOnProfit(0)
    setAutoBetStopAmountOnLoss(0)
    autoBetProfitRef.current = 0
    addToast({ message: t('messages.autoBetFinish'), appearance: 'success' })
  }

  let currencyListMapObj = {}
  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  const handleBetAmountChange = e => {
    if (setBetAmountError?.length) {
      setBetAmountError('')
    }
    const validatedAmount = validateBetAmount(parseFloat(e.target.value))
    setBetAmount(validatedAmount)
  }

  const handleTargetPayoutChange = e => {
    setAutoRateError('')
    const validatedTargetPayout = validateTargetPayout(parseFloat(e.target.value))
    setTargetPayout(validatedTargetPayout)
  }

  const halfBetAmount = () => {
    const minCurrentUnitAmount = crashGameSetting?.minBetData

    if (parseFloat(betAmount) > 0) {
      const newBetAmount =
        parseFloat(betAmount) / 2 < minCurrentUnitAmount
          ? parseFloat(minCurrentUnitAmount)
          : parseFloat(betAmount) / 2

      setBetAmount(
        parseFloat(newBetAmount?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1'))
      )
    }
  }

  const doubleBetAmount = () => {
    const maxCurrentUnitAmount = crashGameSetting?.maxBetData

    if (parseFloat(betAmount) > 0) {
      const newBetAmount =
        parseFloat(betAmount) * 2 > maxCurrentUnitAmount
          ? parseFloat(maxCurrentUnitAmount)
          : parseFloat(betAmount) * 2
      setBetAmount(
        parseFloat(newBetAmount?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1'))
      )
    }
  }

  const maxBetAmount = () => {
    const currentWalletBalance =
      user && user.wallets
        ? user.wallets.find(
            wallet => wallet.currencyId === selectedWallet.currencyId
          ).amount
        : 0
    const maxCurrentUnitAmount = crashGameSetting?.maxBetData
    const currentWalletBalanceUnit = currentWalletBalance

    const maxAmount =
      currentWalletBalanceUnit > maxCurrentUnitAmount
        ? parseFloat(maxCurrentUnitAmount)
        : currentWalletBalanceUnit
    setBetAmount(
      parseFloat(Number(maxAmount)?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1'))
    )
  }

  useEffect(() => {
    if (
      systemGameData &&
      !systemGameData?.find(ele => ele.gameId === DEFAULT_GAME_ID.CRASH)
    ) {
      history.push(ROUTE_PATHS.HOME)
    }
  }, [systemGameData])

  useEffect(() => {
    if (!token) {
      dispatch(setRedirectToAfterLogin(ROUTE_PATHS.CRASH_GAME))
    }
  }, [token])

  useEffect(() => {
    if (selectedWallet) {
      setBetAmountError('')
    }
  }, [selectedWallet])

  let disableHalf = true
  let disableDouble = true
  let disableMax = true

  if (currentWallet || demoWallet) {
    const realBetAmount = betAmount
    if (parseFloat(realBetAmount) > crashGameSetting?.minBetData) {
      disableHalf = false
    } else {
      disableHalf = true
    }

    // Current wallet available when user is logged in
    const amount = !isDemoGame ? currentWallet?.amount : demoWallet
    if (
      parseFloat(realBetAmount) > amount ||
      parseFloat(realBetAmount) >= crashGameSetting?.maxBetData
    ) {
      disableDouble = true
      disableMax = true
    } else if (parseFloat(realBetAmount) > 0) {
      disableDouble = false
      disableMax = false
    }
  }

  // Conditions for the stopping autobet on specific profit or loss
  const shouldStopAutobet = () => {
    if (autoBetStopAmountOnProfit && autoBetProfitRef.current >= autoBetStopAmountOnProfit) {
      return true
    }
    if (autoBetStopAmountOnLoss && autoBetProfitRef.current < 0 && (Math.abs(autoBetProfitRef.current) >= autoBetStopAmountOnLoss)) {
      return true
    }
    return false
  }

  // Check for win or loss and set new bet amount based on it
  useDeepCompareEffect(() => {
    if (crashGamePlacedBetData?.data?.length) {
      if (!isBetAmountIncreased || !isCashedOutShown) {
        let newBetAmount = 0
        const myBet = crashGamePlacedBetData?.data.find(placedBet => placedBet.userId === user?.id)
        if (!isBetAmountIncreased && ((rollOverCount > 0 && autoBetCounter < rollOverCount) || (rollOverCount === 0 && autoBetCounter >= rollOverCount)) && crashGamePlacedBetData && myBet && myBet.result) {
          const profit = parseFloat(myBet?.winningAmount) > 0
            ? (parseFloat(myBet?.winningAmount) - parseFloat(myBet?.betAmount))
            : ((-1) * parseFloat(myBet?.betAmount))
          autoBetProfitRef.current = autoBetProfitRef.current + profit
          if (increasedByOnLoss || increasedByOnWin) {
            if (increasedByOnLoss && myBet?.result === 'lost') {
              newBetAmount = parseFloat((+betAmount + ((+betAmount * increasedByOnLoss) / 100)))
              // setBetAmount(newBetAmount)
            }
            if (increasedByOnWin && myBet?.result === 'won') {
              newBetAmount = parseFloat((+betAmount + ((+betAmount * increasedByOnWin) / 100)))
              // setBetAmount(newBetAmount)
            }

            if (newBetAmount > parseFloat(crashGameSetting?.maxBetData)) setBetAmount(parseFloat(crashGameSetting?.maxBetData))
            else if (newBetAmount < parseFloat(crashGameSetting?.minBetData)) setBetAmount(parseFloat(crashGameSetting?.minBetData))
            else setBetAmount(newBetAmount)

            setIsBetAmountIncreased(true)
          }
        }
        if (!isCashedOutShown && crashGamePlacedBetData && myBet && myBet.result === BET_RESULT.WON) {
          createCashout(myBet?.escapeRate)
          setIsCashedOutShown(true)
        }
      }

      if (betMode === CRASH_BET_MODES.AUTO) {
        if ((rollOverCount > 0 && autoBetCounter < rollOverCount && crashGamePlacedBetData) && shouldStopAutobet()) {
          if (autoBetStopAmountOnProfit > 0 && autoBetProfitRef.current >= autoBetStopAmountOnProfit) {
            cancelAutoBet()
          }
          if (autoBetStopAmountOnLoss > 0 && autoBetProfitRef.current < 0 && (Math.abs(autoBetProfitRef.current) >= autoBetStopAmountOnLoss)) {
            cancelAutoBet()
          }
        }
      }
    }
  }, [crashGamePlacedBetData])

  const getNetGainValue = useMemo(() => {
    return (Math.min(betAmount * targetPayout, crashGameSetting?.maxProfitData) - betAmount).toFixed(2)
  }, [betAmount, crashGameSetting?.maxProfitData, targetPayout])

  const showTooltip =
    betAmountFocus
      ? (betAmount > (selectedWallet?.amount)) ||
      (betAmount > crashGameSetting?.maxBetData) ||
      (betAmount < crashGameSetting?.minBetData) ||
      !betAmount
      : false

  const isInvalidBetAmount =
    (betAmount > (user ? selectedWallet?.amount : demoWallet)) ||
    (betAmount > crashGameSetting?.maxBetData) ||
    (betAmount < crashGameSetting?.minBetData) ||
    !betAmount

  const tooltipContent = (betAmount > 0)
    ? (betAmount > (user ? selectedWallet?.amount : demoWallet))
        ? t('toolTip.noBalance')
        : t('toolTip.minBetAmount', { minBetData: crashGameSetting?.minBetData })
    : t('toolTip.minBetAmount', { minBetData: crashGameSetting?.minBetData })

  // const isOnGame = useMemo(() => {
  //   const isPlacedBet = !!betHistoryData?.find(bet => bet.userId === user?.id && !bet.result)
  //   return isPlacedBet || placeBetInAdvance
  // }, [betHistoryData, user?.id, placeBetInAdvance, autoBetCounter, betPlaceDisabled ])

  // useEffect(() => {
  //   console.log('isOnGame', isOnGame)
  //   betMode === CRASH_BET_MODES.MANUAL && setDisableInput(isOnGame)
  // }, [betMode ,isOnGame])

  useEffect(() => {
    const currentPlacedBet = !!betHistoryData?.find(bet => bet.userId === user?.id && !bet.result)
    setCurrentRunningBet(currentPlacedBet)
    const isPlacedBet = !!currentPlacedBet
    if (betMode === CRASH_BET_MODES.MANUAL) setDisableInput(isPlacedBet || placeBetInAdvance)
  }, [betHistoryData, user?.id, placeBetInAdvance, betMode])

  useEffect(() => {
    if (autoBetStart === MAX_AUTO_BET_LIMIT_WITHOUT_INPUT && betHistoryData?.find(bet => bet.userId === user?.id && !!bet.result)) {
      setShowCancelBet(false)
      cancelAutoBet()
    }
  }, [crashGameGraphTimerData?.data?.roundId, betHistoryData])

  const handleMaxBtnEnable = useCallback(() => {
    setIsMaxBtnEnable(true)
  })

  const setVolume = (volume) => {
    startBetAudio.volume(volume)
    cashoutBetAudio.volume(volume)
  }

  const onGameVolumeChange = (volume) => {
    setVolume(volume)
    const soundInfo = { game: 'crash', volume }
    dispatch(setGameWiseSounds(soundInfo))
    sessionStorage.setItem('gameSounds', JSON.stringify({ ...gameWiseSounds, [soundInfo.game]: soundInfo.volume }))
  }

  return (
    // <!-- MAIN SECTION START -->
    <main className='main-section'>
      <div className={`crash-game-wrap container ${enableTheatreMode ? 'crash-container px-3 px-md-4' : 'px-3 px-md-2'}`}>
        <div className='game-box'>
          <div className='row game-row flex-lg-nowrap gx-0'>
            <div className='col-lg-auto order-1 order-lg-0'>
              {/* // <!-- PLACE BET SECTION START --> */}
              <div className='place-bet-section col-lg-auto order-1 order-lg-0'>
                <div className='place-bet-card h-100 overflow-auto'>
                  <img src='/assets/images/crash-game/overlay-pink-img.png' alt='overlay-img' className='img-fluid d-lg-none mobile-overlay-img' />
                  <div className='content-box d-flex flex-column-reverse flex-lg-column'>
                    <div className='nav-box px-3 pt-lg-3'>
                      <ul className='nav nav-pills nav-fill w-100 mb-1' role='tablist'>
                        <li className='nav-item'>
                          <a
                            className='nav-link active'
                            data-bs-toggle='pill'
                            href='#place-bet'
                            style={disableInput ? { cursor: 'not-allowed' } : {}}
                            onClick={() => {
                              !disableInput && setBetMode(CRASH_BET_MODES.MANUAL)
                            }}
                            disabled={disableInput}
                          >
                            {t('gameTab.manual')}
                          </a>
                        </li>
                        <li className='nav-item'>
                          <a
                            className='nav-link'
                            data-bs-toggle='pill'
                            href='#autobet'
                            style={disableInput ? { cursor: 'not-allowed' } : {}}
                            onClick={() => {
                              !disableInput && setBetMode(CRASH_BET_MODES.AUTO)
                            }}
                            disabled={disableInput}
                          >
                            {t('gameTab.auto')}
                          </a>
                        </li>
                      </ul>
                    </div>

                    <div className='tab-content mb-3 ms-3 me-3 mt-2'>
                      <div id='place-bet' className='tab-pane active'>
                        <div className='d-flex flex-column'>
                          <div className='mb-2 order-1 order-md-0'>
                            <label className='form-label'>{t('inputField.betAmount')}</label>
                            {/* {!!selectedWallet?.currency?.code && displayFiatCurrency && (
                              <div>
                                {convertedFiatBetAmount}
                              </div>
                            )} */}
                            <div className='input-group'>
                              <Tooltip
                                placement='top'
                                visible={showTooltip}
                                overlayStyle={{ fontSize: '16px', zIndex: 10000 }}
                                overlay={
                                  <span>
                                    {tooltipContent}
                                  </span>
                                }
                              >
                                <input
                                  id='betAmountInput'
                                  value={betAmount}
                                  onChange={handleBetAmountChange}
                                  disabled={disableInput}
                                  aria-label='Username'
                                  type='number'
                                  min={0}
                                  className={`form-control input-coin ${isInvalidBetAmount ? 'is-invalid' : ''}`}
                                  style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                  placeholder={t('inputField.betAmount')}
                                  aria-describedby='button-addon1'
                                  onKeyDown={blockInvalidChar}
                                  onFocus={() => {
                                    setBetAmountFocus(true)
                                  }}
                                  onBlur={() => {
                                    setBetAmountFocus(false)
                                  }}
                                />
                              </Tooltip>
                              {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                                <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                              </span> */}
                              <button
                                type='button'
                                onClick={halfBetAmount}
                                className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                disabled={disableHalf || disableInput}
                              >
                                {t('inputField.btn.half')}
                              </button>
                              {/* </span> */}
                              <button
                                type='button'
                                onClick={doubleBetAmount}
                                className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                disabled={disableDouble || disableInput}
                              >
                                {t('inputField.btn.double')}
                              </button>
                              {isMaxBtnEnable && (
                                <button
                                  type='button'
                                  onClick={maxBetAmount}
                                  className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                  disabled={disableMax || disableInput}
                                >
                                  <a>{t('inputField.btn.max')}</a>
                                </button>
                              )}

                            </div>
                          </div>

                          <div className='row gx-2 order-1 order-md-0'>
                            <div className='mb-2'>
                              <label className='form-label'>{t('inputField.cashoutAt')}</label>
                              <div className='input-group'>
                                <Tooltip
                                  placement='top'
                                  visible={targetPayoutFocus && (!targetPayout || targetPayout < MIN_PAYOUT.CRASH)}
                                  overlayStyle={{ fontSize: '16px' }}
                                  overlay={
                                    <span>
                                      {t('toolTip.minAutoRate', { minPayout: MIN_PAYOUT.CRASH })}
                                    </span>
                                  }
                                >
                                  <input
                                    id='cashoutAtInput'
                                    aria-label='Username'
                                    type='number'
                                    placeholder={t('inputField.cashoutAt')}
                                    className={`form-control ${(!targetPayout || targetPayout < MIN_PAYOUT.CRASH) ? 'is-invalid' : ''}`}
                                    aria-describedby='button-addon1'
                                    disabled={disableInput}
                                    min={0}
                                    step='0.01'
                                    max={(Number.MAX_SAFE_INTEGER * 0.01).toFixed(2)}
                                    value={targetPayout}
                                    onChange={handleTargetPayoutChange}
                                    onKeyDown={blockInvalidCharWithDecimal}
                                    onFocus={() => {
                                      setTargetPayoutFocus(true)
                                    }}
                                    onBlur={() => {
                                      setTargetPayoutFocus(false)
                                      setTargetPayout(prevValue => parseFloat(prevValue).toFixed(2))
                                    }}
                                  />
                                </Tooltip>
                                <button
                                  onClick={() => { setTargetPayout(value => value ? (+value + 1).toFixed(2) : 1) }}
                                  type='button'
                                  className='btn bet-amount-btn py-0 input-group-text'
                                  disabled={disableInput}
                                >
                                  <i className='fa fa-chevron-up small' aria-hidden='true' />
                                </button>
                                <button
                                  disabled={!targetPayout || targetPayout <= 1.1 || disableInput || targetPayout - 1 < MIN_PAYOUT.CRASH}
                                  onClick={() => { setTargetPayout(value => (+value - 1).toFixed(2)) }}
                                  type='button'
                                  className='btn bet-amount-btn py-0 input-group-text'
                                >
                                  <i className='fa fa-chevron-down small' aria-hidden='true' />
                                </button>
                              </div>
                              {!!autoRateError.length && (
                                <ErrorMessage
                                  className='color-red error-msg text-white'
                                  message={autoRateError}
                                />
                              )}
                            </div>
                          </div>
                          <div className='mb-2 order-1 order-md-0'>
                            <label className='form-label'>{t('inputField.netGain')}</label>
                            <div className='input-group'>
                              <input
                                id='netGain'
                                aria-label='Username'
                                type='number'
                                className='form-control light-input input-coin'
                                style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                placeholder='0'
                                value={getNetGainValue}
                              />
                              {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#00355D' }}>
                                <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                              </span> */}
                            </div>
                          </div>
                          <div className='order-0 order-md-2'>
                            <CrashGameButton
                              // Below two lines used to check the bet mode ( whether to show Bet or Auto Bet)
                              isVisibleAutoBet={false}
                              isVisibleplacedBet
                              crashGameTimerData={crashGameTimerData}
                              handleCancelBetPlace={handleCancelBetPlace}
                              handleEscapeBet={handleEscapeBet}
                              handleBetPlace={handleBetPlace}
                              crashGameRoundStartedData={crashGameRoundStartedData}
                              crashGameRoundStoppedData={crashGameRoundStoppedData}
                              crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                              setDisableInput={setDisableInput}
                              user={user}
                              betPlaceDisabled={betPlaceDisabled}
                              cancelAutoBet={cancelAutoBet}
                              betAmountError={betAmountError}
                              autoRateError={autoRateError}
                              autoEscapeResult={autoEscapeResult}
                              placeBetError={false}
                              setBetPlaceDisabled={setBetPlaceDisabled}
                              betHistoryData={betHistoryData}
                              betId={placedCrashBetId}
                              autoBetCounter={rollOverCount}
                              showLoading={
                                !crashGameTimerData?.data.runningStatus &&
                                !crashGameGraphTimerData?.data.runningStatus
                              }
                              // handleDemoBetPlace={handleDemoBetPlace}
                              betAmount={betAmount}
                              launched={launched}
                              setLaunched={setLaunched}
                              placeBetInAdvance={placeBetInAdvance}
                              setPlaceBetInAdvance={setPlaceBetInAdvance}
                              targetPayout={targetPayout}
                              isCashOut={isCashOut}
                              setIsCashOut={setIsCashOut}
                              currentRunningBet={currentRunningBet}
                              showCancelBet={showCancelBet}
                              setShowCancelBet={setShowCancelBet}
                              startBetAudio={startBetAudio}
                            />
                          </div>
                        </div>
                        <CrashGamePlacedBets
                          crashGameTimerData={crashGameTimerData}
                          crashGameGraphTimerData={crashGameGraphTimerData}
                          crashGamePlacedBetData={crashGamePlacedBetData}
                          user={user}
                          cashoutBetAudio={cashoutBetAudio}
                          selectedCurrencyCode={selectedWallet?.currency?.code.toLowerCase()}
                        />
                      </div>

                      <div id='autobet' className='tab-pane fade'>
                        <div className='d-flex flex-column'>
                          <div className='nav-box px-0 pt-lg-0  order-2 order-lg-0'>
                            <ul className='nav nav-pills nav-fill w-100 mb-1 rounded' role='tablist'>
                              <li className='nav-item'>
                                <a
                                  className='nav-link small rounded py-1 active'
                                  data-bs-toggle='pill'
                                  href='#controls'
                                  onClick={() => {
                                    setAutoBetTab(AUTO_BET_TABS.CONTROLS)
                                  }}
                                >
                                  {t('gameTab.controls')}
                                </a>
                              </li>
                              <li className='nav-item'>
                                <a
                                  className='nav-link small rounded py-1'
                                  data-bs-toggle='pill'
                                  href='#leaderboard'
                                  onClick={() => {
                                    setAutoBetTab(AUTO_BET_TABS.LEADERBOARD)
                                  }}
                                >
                                  {t('gameTab.leaderboard')}
                                </a>
                              </li>
                            </ul>
                          </div>
                          {/* //mine/ */}
                          {autoBetTab === AUTO_BET_TABS.CONTROLS
                            ? (
                              <>
                                <div className='mb-2 order-1 order-md-0'>
                                  <label className='form-label'>{t('inputField.betAmount')}</label>
                                  {!!selectedWallet?.currency?.code && displayFiatCurrency && (
                                    <div>
                                      {convertedFiatBetAmount}
                                    </div>
                                  )}
                                  <div className='input-group'>
                                    <Tooltip
                                      placement='top'
                                      visible={showTooltip}
                                      overlayStyle={{ fontSize: '16px' }}
                                      overlay={
                                        <span>
                                          {tooltipContent}
                                        </span>
                                      }
                                    >
                                      <input
                                        id='betAmountInput1'
                                        value={betAmount}
                                        onChange={handleBetAmountChange}
                                        disabled={disableInput}
                                        aria-label='Username'
                                        type='number'
                                        min={0}
                                        className={`form-control input-coin ${isInvalidBetAmount ? 'is-invalid' : ''}`}
                                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                        placeholder={t('inputField.betAmount')}
                                        aria-describedby='button-addon1'
                                        onKeyDown={blockInvalidChar}
                                        onFocus={() => {
                                          setBetAmountFocus(true)
                                        }}
                                        onBlur={() => {
                                          setBetAmountFocus(false)
                                        }}
                                      />
                                    </Tooltip>
                                    {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                                      <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                                    </span> */}

                                    {betAmountError !== '' && (
                                      <ErrorMessage
                                        className='color-red error-msg'
                                        message={betAmountError}
                                      />
                                    )}
                                    <button
                                      type='button'
                                      onClick={halfBetAmount}
                                      className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                      disabled={disableHalf || disableInput}
                                    >
                                      {t('inputField.btn.half')}
                                    </button>
                                    <button
                                      type='button'
                                      onClick={doubleBetAmount}
                                      className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                      disabled={disableDouble || disableInput}
                                    >
                                      {t('inputField.btn.double')}
                                    </button>
                                    {isMaxBtnEnable && (
                                      <button
                                        onClick={maxBetAmount}
                                        type='button'
                                        className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
                                        disabled={disableMax || disableInput}
                                      >
                                        <a>{t('inputField.btn.max')}</a>
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <div className='row gx-2 order-1 order-md-0'>
                                  <div className='col-6 col-sm-7 mb-2'>
                                    <label className='form-label'>{t('inputField.cashoutAt')}</label>
                                    <div className='input-group'>
                                      <Tooltip
                                        placement='top'
                                        visible={targetPayoutFocus && (!targetPayout || targetPayout < MIN_PAYOUT.CRASH)}
                                        overlayStyle={{ fontSize: '16px' }}
                                        overlay={
                                          <span>
                                            {t('toolTip.minAutoRate', { minPayout: MIN_PAYOUT.CRASH })}
                                          </span>
                                        }
                                      >
                                        <input
                                          id='cashoutAtInput1'
                                          aria-label='Username'
                                          type='number'
                                          disabled={disableInput}
                                          placeholder={t('inputField.cashoutAt')}
                                          className={`form-control ${(!targetPayout || targetPayout < MIN_PAYOUT.CRASH) ? 'is-invalid' : ''}`}
                                          aria-describedby='button-addon1'
                                          value={targetPayout}
                                          onChange={handleTargetPayoutChange}
                                          onKeyDown={blockInvalidChar}
                                          onFocus={() => {
                                            setTargetPayoutFocus(true)
                                          }}
                                          onBlur={() => {
                                            setTargetPayoutFocus(false)
                                          }}
                                        />
                                      </Tooltip>
                                      <button
                                        onClick={() => { setTargetPayout(value => value ? (+value + 1) : 1) }}
                                        type='button'
                                        className='btn bet-amount-btn py-0 input-group-text'
                                        disabled={disableInput}
                                      >
                                        <i className='fa fa-chevron-up small' aria-hidden='true' />
                                      </button>
                                      <button
                                        disabled={!targetPayout || targetPayout <= 1.1 || disableInput}
                                        onClick={() => { setTargetPayout(value => value - 1) }}
                                        type='button'
                                        className='btn bet-amount-btn py-0 input-group-text'
                                      >
                                        <i className='fa fa-chevron-down small' aria-hidden='true' />
                                      </button>
                                    </div>
                                  </div>
                                  <div className='col-6 col-sm-5 mb-2'>
                                    <label className='form-label'>{t('inputField.numbersOfBets')}</label>
                                    <Tooltip
                                      placement='top'
                                      visible={betCountFocus ? (rollOverCount < 0) : false}
                                      overlayStyle={{ fontSize: '16px' }}
                                      overlay={
                                        <span>
                                          {/* Should be more than or equal to 0 */}
                                        </span>
                                      }
                                    >
                                      <input
                                        id='betAmountInput'
                                        aria-label='Username'
                                        type='number'
                                        disabled={disableInput}
                                        className={`form-control ${(rollOverCount >= 0) ? '' : 'is-invalid'}`} // TO ADD PERCENTAGE ICON ADD THE FOLLOWING CLASS "percentage-icon"
                                        placeholder='0'
                                        min={0}
                                        aria-describedby='button-addon1'
                                        value={rollOverCount}
                                        onChange={(e) => {
                                          const validatedCount = validateBetCount(parseInt(e?.target?.value))
                                          setRollOverCount(validatedCount)
                                        }}
                                        onFocus={() => {
                                          setBetCountFocus(true)
                                        }}
                                        onBlur={() => {
                                          setBetCountFocus(false)
                                        }}
                                      />
                                    </Tooltip>
                                  </div>
                                </div>
                                <div className='mb-2 order-1 order-md-0'>
                                  <label className='form-label'>{t('inputField.onWin')}</label>
                                  <div className='input-group'>
                                    <button
                                      type='button'
                                      disabled={disableInput}
                                      className={`btn bet-amount-btn input-group-text ${!resetOnWin ? 'active' : ''}`}
                                      onClick={() => {
                                        setIncreasedByOnWin(0)
                                        setResetOnWin(false)
                                      }}
                                    >
                                      {t('buttonText.reset')}
                                    </button>
                                    <button
                                      type='button'
                                      disabled={disableInput}
                                      className={`btn bet-amount-btn input-group-text ${resetOnWin ? 'active' : ''}`}
                                      onClick={() => {
                                        setResetOnWin(true)
                                      }}
                                    >
                                      {t('buttonText.increaseBy')}
                                    </button>
                                    <input
                                      id='betAmountInput'
                                      aria-label='Username'
                                      type='number'
                                      className='form-control percentage-icon'
                                      placeholder='0'
                                      aria-describedby='button-addon1'
                                      min={0}
                                      value={increasedByOnWin}
                                      onChange={(e) => {
                                        const validatedIncreasedBy = validateIncreasedAmount(parseFloat(e?.target?.value))
                                        setIncreasedByOnWin(validatedIncreasedBy)
                                      }}
                                      disabled={!resetOnWin || disableInput}
                                    />
                                  </div>
                                </div>
                                <div className='mb-2 order-1 order-md-0'>
                                  <label className='form-label'>{t('inputField.onLoss')}</label>
                                  <div className='input-group'>
                                    <button
                                      type='button'
                                      disabled={disableInput}
                                      className={`btn bet-amount-btn input-group-text ${!resetOnLoss ? 'active' : ''}`}
                                      onClick={() => {
                                        setIncreasedByOnLoss(0)
                                        setResetOnLoss(false)
                                      }}
                                    >{t('buttonText.reset')}
                                    </button>
                                    <button
                                      type='button'
                                      disabled={disableInput}
                                      className={`btn bet-amount-btn input-group-text ${resetOnLoss ? 'active' : ''}`}
                                      onClick={() => {
                                        setResetOnLoss(true)
                                      }}
                                    >{t('buttonText.increaseBy')}
                                    </button>
                                    <input
                                      id='betAmountInput'
                                      aria-label='Username'
                                      type='number'
                                      className='form-control percentage-icon'
                                      placeholder='0'
                                      min={0}
                                      aria-describedby='button-addon1'
                                      value={increasedByOnLoss}
                                      onChange={(e) => {
                                        const validatedIncreasedBy = validateIncreasedAmount(parseFloat(e?.target?.value))
                                        setIncreasedByOnLoss(validatedIncreasedBy)
                                      }}
                                      disabled={!resetOnLoss || disableInput}
                                    />
                                  </div>
                                </div>
                                <div className='mb-2 order-1 order-md-0'>
                                  <label className='form-label small mb-1'>{t('inputField.stopOnProfit')}</label>
                                  <div className='input-group'>
                                    <input
                                      type='number'
                                      disabled={disableInput}
                                      aria-label='Username'
                                      id='stop_profit'
                                      placeholder='0.00000'
                                      min={0}
                                      className='form-control input-coin'
                                      style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                      value={autoBetStopAmountOnProfit}
                                      onChange={(e) => setAutoBetStopAmountOnProfit(e?.target?.value)}
                                    />
                                    {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                                      <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                                    </span> */}
                                  </div>
                                </div>
                                <div className='mb-2 order-1 order-md-0'>
                                  <label className='form-label small mb-1'>{t('inputField.stopOnLoss')}</label>
                                  <div className='input-group'>
                                    <input
                                      type='number'
                                      disabled={disableInput}
                                      aria-label='Username'
                                      id='stop_profit'
                                      placeholder='0.00000'
                                      min={0}
                                      className='form-control input-coin'
                                      style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                      value={autoBetStopAmountOnLoss}
                                      onChange={(e) => setAutoBetStopAmountOnLoss(e?.target?.value)}
                                    />
                                    {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                                      <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                                    </span> */}
                                  </div>
                                </div>
                              </>
                              )
                            : (
                              <div className='auto-leaderboard-tab order-1 order-md-0'>
                                <CrashGamePlacedBets
                                  crashGameTimerData={crashGameTimerData}
                                  crashGameGraphTimerData={crashGameGraphTimerData}
                                  crashGamePlacedBetData={crashGamePlacedBetData}
                                  user={user}
                                  cashoutBetAudio={cashoutBetAudio}
                                  selectedCurrencyCode={selectedWallet?.currency?.code.toLowerCase()}
                                />
                                <div className='my-2'>
                                  <label className='form-label'>{t('inputField.netGain')}</label>
                                  <div className='input-group'>
                                    <input
                                      id='netGain'
                                      aria-label='Username'
                                      type='number'
                                      className='form-control percentage-icon light-input input-coin'
                                      style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                      placeholder='0'
                                      value={getNetGainValue}
                                    />
                                    {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#00355D' }}>
                                      <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                                    </span> */}
                                  </div>
                                </div>
                              </div>
                              )}
                          <div className='order-0 order-md-2'>
                            {/* <button className="btn mainBtn w-100">Place A Bet</button> */}
                            <CrashGameButton
                              isVisibleAutoBet
                              isVisibleplacedBet={false}
                              crashGameTimerData={crashGameTimerData}
                              handleCancelBetPlace={handleCancelBetPlace}
                              handleEscapeBet={handleEscapeBet}
                              handleBetPlace={handleBetPlace}
                              crashGameRoundStartedData={
                                crashGameRoundStartedData
                              }
                              crashGameRoundStoppedData={
                                crashGameRoundStoppedData
                              }
                              crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                              setDisableInput={setDisableInput}
                              user={user}
                              betPlaceDisabled={betPlaceDisabled}
                              cancelAutoBet={cancelAutoBet}
                              betAmountError={betAmountError}
                              autoRateError={autoRateError}
                              autoEscapeResult={autoEscapeResult}
                              placeBetError={false}
                              setBetPlaceDisabled={setBetPlaceDisabled}
                              betHistoryData={betHistoryData}
                              betId={placedCrashBetId}
                              autoBetCounter={rollOverCount}
                              rollCounting={autoBetCounter}
                              confirmRollOver={confirmRollOver}
                              showLoading={
                                !crashGameTimerData?.data.runningStatus &&
                                !crashGameGraphTimerData?.data.runningStatus
                              }
                              betAmount={betAmount}
                              launched={launched}
                              setLaunched={setLaunched}
                              placeBetInAdvance={placeBetInAdvance}
                              setPlaceBetInAdvance={setPlaceBetInAdvance}
                              targetPayout={targetPayout}
                              isCashOut={isCashOut}
                              setIsCashOut={setIsCashOut}
                              currentRunningBet={currentRunningBet}
                              showCancelBet={showCancelBet}
                              setShowCancelBet={setShowCancelBet}
                              startBetAudio={startBetAudio}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* </section> */}
              {/* // <!-- PLACEBET SECTION END --> */}
            </div>

            <div className='col-md order-0 order-lg-1 mb-2 mb-lg-0'>
              {/* // <!-- GAME SECTION START --> */}
              <section className='crash-game-section h-100'>
                <div
                  className={`game-card ${roundStarted ? '' : 'play-game-shadow'
                    }`}
                >
                  <div className='content-box position-relative overflow-hidden'>
                    <div className='btn-container' id='expandContainer'>
                      <div
                        className={`game-btn-box ${isMobile ? 'd-none' : ''}`}
                      >
                        <CrashGameResultSection
                          crashGameRoundStoppedData={crashGameRoundStoppedData}
                        />
                      </div>
                      {isMobile && (
                        <div className='game-btn-box'>
                          <CrashGameResultSection
                            crashGameRoundStoppedData={
                              crashGameRoundStoppedData
                            }
                          />
                        </div>
                      )}
                      {/* <span className='history-text'>{t('tabs.roundHistory')}</span>
                      <button
                        type='button'
                        className='btn expandBtn my-2'
                        onClick={() => expandHistory()}
                      >
                        <img
                          src='/assets/images/svg/accordion-pointer-down.svg'
                          className='img-fluid down-img'
                          alt='Down Arrow'
                        />
                        <img
                          src='/assets/images/svg/accordion-pointer-up.svg'
                          className='img-fluid up-img'
                          alt='Up Arrow'
                        />
                      </button> */}
                    </div>
                    <div>
                      <CrashGameTimer
                        crashGameTimerData={crashGameTimerData}
                        crashGameGraphTimerData={crashGameGraphTimerData}
                        crashGameRoundStartedData={crashGameRoundStartedData}
                        crashGameRoundStoppedData={crashGameRoundStoppedData}
                        crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                        setLaunched={setLaunched}
                        launched={launched}
                        setIsCashOut={setIsCashOut}
                        showPlayerResult={showPlayerResult}
                        setVolume={setVolume}
                        gameWiseSounds={gameWiseSounds}
                      />
                    </div>

                  </div>
                </div>
              </section>
              {/* // <!-- GAME SECTION END --> */}
            </div>
          </div>
          <GameSettingsFooter
            setIsMaxBtnEnable={setIsMaxBtnEnable}
            isMaxBtnEnable={isMaxBtnEnable}
            setEnableTheatreMode={setEnableTheatreMode}
            profit={profit}
            wins={winCount}
            losses={lossCount}
            wagered={wagered}
            showAnimation={false}
            showInstantBet={false}
            resetStats={resetStats}
            customGameId={currentGameId}
            showInfoModal={showInfoModal}
            setShowInfoModal={setShowInfoModal}
            enableTheatreMode={enableTheatreMode}
            setShowPlayerResult={setShowPlayerResult}
            showPlayerResult={showPlayerResult}
            isShowPlayerResultBtn
            onGameVolumeChange={onGameVolumeChange}
            currentGameVolume={gameWiseSounds.crash}
            isCurrentGameFav={isCurrentGameFav}
            gameName={gameName}
          />
        </div>
        <AboutCurrentGame currentGame={t('gameName')} />
        <div className='game-bet-list-mobile'>
          <HighlightedBetsSection />
        </div>
        <GamePopup id='gameInfoModal' title={t('gameInfo')}>
          <GameRuleContent game={t('gameName')} setShowInfoModal={setShowInfoModal} gameMaxBet={crashGameSetting?.maxBetData} />
        </GamePopup>
        {/* {showInfoModal && <GameInfo game={t('gameName')} setShowInfoModal={setShowInfoModal} gameMaxBet={crashGameSetting?.maxBetData} />} */}
      </div>
      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('fairness')}>
        <FairnessContent
          currentClientSeed=''
          setCurrentClientSeed={() => { }}
          lastMyBet={resultData?.length ? resultData[0] : allRoundHistoryData?.rows?.length ? allRoundHistoryData?.rows[0] : []}
          nextServerSeedHash={crashGameRoundStartedData?.data?.roundSignature || ''}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Crash'
          generateClientSeed={() => { }}
        />
      </GamePopup>
      {/* MAX BET MODAL START */}
      <GamePopup id='maxBetModal' title={t('maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>
    </main>
  )
}

export default memo(CrashGame)
