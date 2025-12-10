import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useHistory } from 'react-router-dom'
import currencyList from '../../../../../utils/currency.json'

import { Howl } from 'howler'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useDeepCompareEffect, useLocalStorage } from 'react-use'
import { useToast } from '../../../../../components/CustomAddToast'
import { assetsLoaded, startLoadingAssets } from '../../../../../GamePixiLogic/CrashGame/scripts/assetsLoad'
import { createCashout } from '../../../../../GamePixiLogic/CrashGame/scripts/gameManager'
import useAsyncState from '../../../../../Hooks/useAsyncState'
import { setLiveStatsData } from '../../../../../redux-store/redux-slices/games'
import { setPlacedCrashBetId, setRoundBetResult } from '../../../../../redux-store/redux-slices/Games/crashGame'
import { setGameWiseSounds } from '../../../../../redux-store/redux-slices/gameSetting'
import { setShowSideNav } from '../../../../../redux-store/redux-slices/settings'
import { setRedirectToAfterLogin } from '../../../../../redux-store/redux-slices/Users/user'
import { cancelCrashBet, escapeCrashBet, getAllRoundHistory, placedBetCrashGame } from '../../../../../redux-store/redux/thunk/Games/crashGame'
import { BET_RESULT, DEFAULT_GAME_ID, MAX_BET_COUNT, MAX_INCREASED_BY_PERCENTAGE, MIN_PAYOUT, ROUTE_PATHS } from '../../../../../utils/constants/index'
import { cryptoToFiat } from '../../../../../utils/helper'
import loginState from '../../../../../utils/userSession'
import { AUTO_BET_TABS, CRASH_BET_MODES } from '..'
import useCrashGameSocketNameSpace from '../socket/useCrashGameSocketNameSpace'

const gameName = 'crash'
const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50

const useCrashGameHooks = () => {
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

  const isInvalidBetAmount =
    (betAmount > (user ? selectedWallet?.amount : demoWallet)) ||
    (betAmount > crashGameSetting?.maxBetData) ||
    (betAmount < crashGameSetting?.minBetData) ||
    !betAmount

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
  return {
    t,
    enableTheatreMode,
    disableInput,
    betMode,
    setBetMode,
    betAmount,
    handleBetAmountChange,
    isInvalidBetAmount,
    halfBetAmount,
    disableHalf,
    doubleBetAmount,
    disableDouble,
    isMaxBtnEnable,
    maxBetAmount,
    disableMax,
    targetPayout,
    handleTargetPayoutChange,
    setTargetPayout,
    autoRateError,
    selectedWallet,
    getNetGainValue,
    crashGameTimerData,
    handleCancelBetPlace,
    handleEscapeBet,
    handleBetPlace,
    crashGameRoundStartedData,
    crashGameRoundStoppedData,
    crashGameRoundOnHoldData,
    setDisableInput,
    user,
    betPlaceDisabled,
    cancelAutoBet,
    betAmountError,
    autoEscapeResult,
    setBetPlaceDisabled,
    betHistoryData,
    placedCrashBetId,
    rollOverCount,
    crashGameGraphTimerData,
    launched,
    setLaunched,
    placeBetInAdvance,
    setPlaceBetInAdvance,
    isCashOut,
    setIsCashOut,
    currentRunningBet,
    showCancelBet,
    setShowCancelBet,
    startBetAudio,
    setAutoBetTab,
    autoBetTab,
    displayFiatCurrency,
    convertedFiatBetAmount,
    validateBetCount,
    setRollOverCount,
    resetOnWin,
    setIncreasedByOnWin,
    setResetOnWin,
    increasedByOnWin,
    validateIncreasedAmount,
    resetOnLoss,
    setIncreasedByOnLoss,
    setResetOnLoss,
    increasedByOnLoss,
    autoBetStopAmountOnProfit,
    setAutoBetStopAmountOnProfit,
    autoBetStopAmountOnLoss,
    setAutoBetStopAmountOnLoss,
    crashGamePlacedBetData,
    cashoutBetAudio,
    autoBetCounter,
    confirmRollOver,
    roundStarted,
    showPlayerResult,
    setVolume,
    gameWiseSounds,
    setIsMaxBtnEnable,
    setEnableTheatreMode,
    profit,
    winCount,
    lossCount,
    wagered,
    resetStats,
    currentGameId,
    showInfoModal,
    setShowInfoModal,
    setShowPlayerResult,
    onGameVolumeChange,
    isCurrentGameFav,
    crashGameSetting,
    resultData,
    allRoundHistoryData,
    dispatch,
    addToast,
    handleMaxBtnEnable
  }
}

export default useCrashGameHooks
