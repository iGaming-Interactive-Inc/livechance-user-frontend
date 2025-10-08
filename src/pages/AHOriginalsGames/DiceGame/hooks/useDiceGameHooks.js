import { Howl } from 'howler'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocalStorage, usePrevious } from 'react-use'

import { useTranslation } from 'react-i18next'

import {
  resetDiceGameResult, setDiceBetHistory, setDiceLossCount,
  setDiceWinsCount, setProfit, setWagered
} from '../../../../redux-store/redux-slices/Games/diceGame'
import {
  setGameWiseSounds, setIsDemoGame, setNewSeed
} from '../../../../redux-store/redux-slices/gameSetting'
import { setShowSideNav } from '../../../../redux-store/redux-slices/settings'
import {
  setDiceStrategyResultArray, setLoseStreakCount,
  setResetShouldDo, setShouldDo,
  setStrategyBetCount,
  setStrategyLoseCount, setStrategyWinCount,
  setWinStreakCount
} from '../../../../redux-store/redux-slices/strategy'
import {
  diceGamePlacedBet,
  getAllCustomFavouriteGames,
  getDiceGameBetRecord
} from '../../../../redux-store/redux/thunk/Games/diceGame'

import { delayWithId } from '../../../../utils/helper'
import { getAuthToken } from '../../../../utils/common-services/cookie.services'
import { BET_MODES, BET_RESULT, DEFAULT_GAME_ID } from '../../../../utils/constants'

import { useToast } from '../../../../components/CustomAddToast'
import { BET_TYPE, CONDITIONS } from '../components/BetSidebar/BetConditionModal/BetConditionModal'
import { debounce, gameName, MAX_AUTO_BET_LIMIT_WITHOUT_INPUT } from '../diceGame.helper'

const useDiceGameHooks = () => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { t } = useTranslation('diceGame')
  const isDemoGame = !!window?.location?.pathname?.match('/demo')
  const isLoggedIn = getAuthToken()

  let { selectedWallet, user } = useSelector((state) => state.user)
  const { systemGameData, clientSeed, demoWallet, gameWiseSounds } = useSelector(
    (state) => state?.gameSetting
  )

  const rollAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Dice/Game Slide.wav'],
      loop: false
    })
    return audio
  }, [])

  const autoBetNotifyAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Dice/Coin Dropped.mp3']
    })
    return audio
  }, [])

  const { betResult, diceBetHistory, wins, losses, profit, wagered } = useSelector((state) => state?.diceGame)
  const previousWinningNumber = usePrevious(betResult?.winningNumber || 0)
  const { allCustomGames, favoriteGames } = useSelector(state => state.games)

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID?.DICE, [allCustomGames?.length])
  const isCurrentGameFav = useMemo(() => favoriteGames?.customGames?.count && !!favoriteGames?.customGames?.rows?.find(game => game?.Game?.id === currentGameId), [favoriteGames?.customGames?.count])

  const {
    strategies,
    selectedStrategy,
    strategyBetCount,
    strategyWinCount,
    strategyLoseCount,
    isStrategyMode,
    winStreakCount,
    lossStreakCount,
    strategyResultArray
  } = useSelector(state => state.strategy)

  const diceGameSettings = useMemo(() => {
    return systemGameData?.filter(gameData => gameData?.id === currentGameId)?.[0]
  }, [systemGameData])

  selectedWallet = useMemo(() => {
    return !isDemoGame
      ? selectedWallet
      : ({
          currency: { code: diceGameSettings && Object.keys(diceGameSettings?.minBet)?.[0] },
          amount: demoWallet
        })
  }, [selectedWallet, demoWallet])

  // const [tab, setTab] = useState(TABLE_TABS.AFTER_HOURS_ORIGINALS)
  const [timeoutId, setTimeoutId] = useState()
  const [betAmount, setBetAmount] = useState(1)
  const [number, setNumber] = useState(50.0)
  const [isRollOver, setIsRollOver] = useState(false)
  const [autoBetStarted, setAutoBetStarted] = useState(false)
  const [betCount, setBetCount] = useState(0)
  const [numberOfRecords] = useState(10)
  const [maxBetEnabled, setMaxBetEnabled] = useState(false)
  const [enableTheatreMode, setEnableTheatreMode] = useState(true)
  const [isInstantBet, setIsInsantBet] = useState(false)
  const [enableAnimation, setEnableAnimation] = useState(true)
  const [increasedByOnWin, setIncreasedByOnWin] = useState(0)
  const [increasedByOnLoss, setIncreasedByOnLoss] = useState(0)
  const [autoBetStopAmountOnProfit, setAutoBetStopAmountOnProfit] = useState(0)
  const [autoBetStopAmountOnLoss, setAutoBetStopAmountOnLoss] = useState(0)
  const [showBetConditionModal, setShowBetConditionModal] = useState(false)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [betMode, setBetMode] = useState(BET_MODES.MANUAL)
  const [multiplier, setMultiplier] = useState(0)
  const [winChance, setWinChance] = useState(50)
  const [autoBetStart, setAutoBetStart] = useState(0)
  const [isGameRunning, setIsGameRunning] = useState(false)
  const autoBetProfitRef = useRef(0)
  const rollOverRef = useRef(false)
  const initialBetAmount = useRef(0)
  const initialWinChance = useRef(0)
  const [isMaxBtnEnable, setIsMaxBtnEnable] = useLocalStorage('is-max-btn-enable-dice', false)
  // const [betInputBtnStatus, setBetInputBtnStatus] = useState({
  //   isMin: true,
  //   isHalf: true
  // })

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('dice-wrap-styles', 'game-section-body')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('dice-wrap-styles', 'game-section-body')
    }
  }, [])
  const calculateFirstStreak = (results, resultType, streakCount) => {
    let streak = 0
    for (let i = 0; i < results.length; i++) {
      if (results[i] === resultType) {
        streak++
        if (streak === streakCount) {
          return i - streak + 1 // return streak starting index
        }
      } else {
        streak = 0
      }
    }

    return -1 // If the streak is not found
  }

  const betAmountValidator = (amount) => {
    let minBetAmt = 1
    let maxBetAmt = 1
    if (diceGameSettings && selectedWallet) {
      minBetAmt = parseFloat(
        diceGameSettings?.minBet?.[selectedWallet?.currency?.code]
      )
      maxBetAmt = parseFloat(
        diceGameSettings?.maxBet?.[selectedWallet?.currency?.code]
      )
    }
    if (amount > maxBetAmt) {
      return maxBetAmt
    }
    if (amount < minBetAmt) {
      return minBetAmt
    } else {
      return amount
    }
  }

  const conditionFunction = () => {
    const [strategy] = strategies.filter(strategy => strategy?.label === selectedStrategy)

    strategy?.blocks?.forEach(block => {
      if (block?.on?.value > 0 && block?.type === BET_TYPE.BETS_CONDITION) {
        switch (block?.on?.type) {
          case CONDITIONS.EVERY:
            switch (block?.on?.betType) {
              case CONDITIONS.LOSE:
                if (block?.on?.value === 1 && strategyLoseCount > 0 && (strategyResultArray[strategyResultArray?.length - 1] === BET_RESULT.LOST)) {
                  doFunction(block?.do)
                }
                if (block?.on?.value > 1 && strategyLoseCount > 0 && (strategyLoseCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.WIN:
                if (block?.on?.value === 1 && strategyWinCount > 0 && (strategyResultArray[strategyResultArray?.length - 1] === BET_RESULT.WON)) {
                  doFunction(block?.do)
                }
                if (block?.on?.value > 1 && strategyWinCount > 0 && (strategyWinCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.BET:
                if (block?.on?.value > 0 && strategyBetCount > 0 && (strategyBetCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break
            }
            break

          case CONDITIONS.EVERY_STREAK_OF:
            switch (block?.on?.betType) {
              case CONDITIONS.LOSE:
                if (block?.on?.value > 0 && lossStreakCount > 0 && (lossStreakCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.WIN:
                if (block?.on?.value > 0 && winStreakCount > 0 && (winStreakCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.BET:
                if (block?.on?.value > 0 && strategyBetCount > 0 && (strategyBetCount % block?.on?.value === 0)) {
                  doFunction(block?.do)
                }
                break
            }
            break

          case CONDITIONS.FIRST_STREAK_OF:
            switch (block?.on?.betType) {
              case CONDITIONS.LOSE:
                if (block?.on?.value > 0 && !block?.do?.shouldNotExecute) {
                  const streakStartIndex = calculateFirstStreak(strategyResultArray, BET_RESULT.LOST, block?.on?.value)
                  if (streakStartIndex >= 0) {
                    dispatch(setShouldDo({ label: strategy?.label, blockId: block?.id }))
                    doFunction(block?.do)
                  }
                }
                break

              case CONDITIONS.WIN:
                if (block?.on?.value > 0 && !block?.do?.shouldNotExecute) {
                  const streakStartIndex = calculateFirstStreak(strategyResultArray, BET_RESULT.WON, block?.on?.value)
                  if (streakStartIndex >= 0) {
                    dispatch(setShouldDo({ label: strategy?.label, blockId: block?.id }))
                    doFunction(block?.do)
                  }
                }
                break

              case CONDITIONS.BET:
                if (block?.on?.value > 0 && strategyBetCount > 0 && (strategyBetCount === block?.on?.value)) {
                  doFunction(block?.do)
                }
                break
            }
            break

          case CONDITIONS.STREAK_GREATER_THAN:
            switch (block?.on?.betType) {
              case CONDITIONS.LOSE:
                if (block?.on?.value > 0 && lossStreakCount > 0 && (lossStreakCount > block?.on?.value)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.WIN:
                if (block?.on?.value > 0 && winStreakCount > 0 && (winStreakCount > block?.on?.value)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.BET:
                if (block?.on?.value > 0 && strategyBetCount > 0 && (strategyBetCount > block?.on?.value)) {
                  doFunction(block?.do)
                }
                break
            }
            break

          case CONDITIONS.STREAK_LOWER_THAN:
            switch (block?.on?.betType) {
              case CONDITIONS.LOSE:
                if (block?.on?.value > 0 && lossStreakCount > 0 && (lossStreakCount < block?.on?.value)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.WIN:
                if (block?.on?.value > 0 && winStreakCount > 0 && (winStreakCount < block?.on?.value)) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.BET:
                if (block?.on?.value > 0 && strategyBetCount > 0 && (strategyBetCount < block?.on?.value)) {
                  doFunction(block?.do)
                }
                break
            }
            break
        }
      } else if (block?.on?.value >= 0 && block?.type === BET_TYPE.PROFIT_CONDITION) {
        switch (block?.on?.profitType) {
          case CONDITIONS.BALANCE:
            switch (block?.on?.type) {
              case CONDITIONS.GREATER_THAN:
                if (selectedWallet?.amount > block?.on?.value) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.GREATER_THAN_OR_EQUAL_TO:
                if (selectedWallet?.amount >= block?.on?.value) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.LOWER_THAN:
                if (selectedWallet?.amount < block?.on?.value) {
                  doFunction(block?.do)
                }
                break

              case CONDITIONS.LOWER_THAN_OR_EQUAL_TO:
                if (selectedWallet?.amount <= block?.on?.value) {
                  doFunction(block?.do)
                }
                break
            }
            break

          case CONDITIONS.PROFIT:
            if (autoBetProfitRef.current > 0) {
              switch (block?.on?.type) {
                case CONDITIONS.GREATER_THAN:
                  if (autoBetProfitRef.current > block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.GREATER_THAN_OR_EQUAL_TO:
                  if (autoBetProfitRef.current >= block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.LOWER_THAN:
                  if (autoBetProfitRef.current < block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.LOWER_THAN_OR_EQUAL_TO:
                  if (autoBetProfitRef.current <= block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break
              }
            }
            break

          case CONDITIONS.LOSS:
            if (autoBetProfitRef.current < 0) {
              switch (block?.on?.type) {
                case CONDITIONS.GREATER_THAN:
                  if ((Math.abs(autoBetProfitRef.current)) > block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.GREATER_THAN_OR_EQUAL_TO:
                  if ((Math.abs(autoBetProfitRef.current)) >= block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.LOWER_THAN:
                  if ((Math.abs(autoBetProfitRef.current)) < block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break

                case CONDITIONS.LOWER_THAN_OR_EQUAL_TO:
                  if ((Math.abs(autoBetProfitRef.current)) <= block?.on?.value) {
                    doFunction(block?.do)
                  }
                  break
              }
            }
            break
        }
      }
    })
  }

  const doFunction = (doTask) => {
    switch (doTask?.type) {
      case CONDITIONS.INCREASE_BY_PERCENTAGE:
        setBetAmount(prevState => {
          const newAmount = parseFloat((prevState + ((prevState * doTask?.value) / 100)))
          const amount = betAmountValidator(newAmount)
          return amount
        })
        break

      case CONDITIONS.DECREASE_BY_PERCENTAGE:
        setBetAmount(prevState => {
          const newAmount = parseFloat((prevState - ((prevState * doTask?.value) / 100)))
          const amount = betAmountValidator(newAmount)
          return amount
        })
        break

      case CONDITIONS.INCREASE_WIN_CHANCE_BY: {
        const newWinChance = parseFloat(winChance + ((winChance * doTask?.value) / 100))
        onWinChanceChange(newWinChance)
      }
        break

      case CONDITIONS.DECREASE_WIN_CHANCE_BY: {
        const newWinChance = parseFloat(winChance - ((winChance * doTask?.value) / 100))
        onWinChanceChange(newWinChance)
      }
        break

      case CONDITIONS.ADD_TO_AMOUNT:
        setBetAmount(prevState => {
          const newAmount = parseFloat((prevState + doTask?.value))
          const amount = betAmountValidator(newAmount)
          return amount
        })
        break

      case CONDITIONS.SUBTRACT_FROM_AMOUNT:
        setBetAmount(prevState => {
          const newAmount = parseFloat((prevState - doTask?.value))
          const amount = betAmountValidator(newAmount)
          return amount
        })
        break

      case CONDITIONS.ADD_TO_WIN_CHANCE: {
        const newWinChance = winChance + doTask?.value
        onWinChanceChange(newWinChance)
      }
        break

      case CONDITIONS.SUBTRACT_FROM_WIN_CHANCE: {
        const newWinChance = winChance - doTask?.value
        onWinChanceChange(newWinChance)
      }
        break

      case CONDITIONS.SET_AMOUNT: {
        const amount = betAmountValidator(doTask?.value)
        setBetAmount(amount)
      }
        break

      case CONDITIONS.SET_WIN_CHANCE:
        onWinChanceChange(doTask?.value)
        break

      case CONDITIONS.SWITCH_OVER_UNDER:
        setIsRollOver(false)
        onChangeRollOver()
        break

      case CONDITIONS.RESET_AMOUNT:
        setBetAmount(initialBetAmount.current)
        break

      case CONDITIONS.RESET_WIN_CHANCE:
        onWinChanceChange(initialWinChance.current)
        break

      case CONDITIONS.STOP:
        handleCancelAutoBet()
        break

      default:
        break
    }
  }

  const generateClientSeed = () => {
    const availableChars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let clientSeed = ''
    for (let i = 0; i < 32; i++) {
      clientSeed +=
        availableChars[Math.floor(Math.random() * availableChars.length)]
    }
    dispatch(setNewSeed(clientSeed))
  }

  const resetStats = () => {
    dispatch(setDiceLossCount({ reset: 0 }))
    dispatch(setDiceWinsCount({ reset: 0 }))
    dispatch(setProfit(0))
    dispatch(setWagered(0))
  }

  const calculateMultiplier = (newNumber = number) => {
    const probability = rollOverRef.current ? (100 - newNumber) / 101 : newNumber / 101
    const odds = calculateOdds(diceGameSettings, 1 / probability)
    return odds || 0
  }

  const calculateOdds = (gameSettings, odds) => {
    return (
      Math.floor(
        Math.max(
          parseFloat(gameSettings?.minOdds),
          Math.min(
            parseFloat(gameSettings?.maxOdds),
            odds * (1 - parseFloat(gameSettings?.houseEdge) / 100)
          )
        ) * 100
      ) / 100
    )
  }

  const onNumberChange = (newNumber) => {
    setNumber(newNumber)
    const newMultiplier = calculateMultiplier(newNumber)
    setMultiplier(newMultiplier)
    const newWinChance = parseFloat(rollOverRef.current
      ? (100.0 - newNumber)?.toFixed(2)
      : newNumber?.toFixed(2))
    setWinChance(newWinChance)
  }

  const onMultiplierChange = (newMultiplier) => {
    const newNumber = calculateNumber(isRollOver, newMultiplier)
    setNumber(newNumber)
    const newWinChance = parseFloat(isRollOver
      ? (100.0 - newNumber)?.toFixed(2)
      : newNumber?.toFixed(2))
    setWinChance(newWinChance)
    const inputRange = $('#diceSlider')
    inputRange.val(newNumber).change()
  }

  const onWinChanceChange = (newWinChance) => {
    setWinChance(newWinChance)
    if (newWinChance > 0) {
      const newNumber = parseFloat(isRollOver
        ? (100.0 - newWinChance)?.toFixed(2)
        : newWinChance?.toFixed(2))
      setNumber(newNumber)
      const newMultiplier = calculateMultiplier(newNumber)
      setMultiplier(newMultiplier)
      const inputRange = $('#diceSlider')
      inputRange.val(newNumber).change()
    }
  }

  const onChangeRollOver = () => {
    const newNumber = parseFloat((100.0 - number)?.toFixed(2))
    setNumber(newNumber)
    calculateMultiplier(newNumber)
  }

  const calculatePotentialWin = () => {
    let winningAmount = 0
    const maxBetProfit = parseFloat(
      diceGameSettings?.maxProfit?.[selectedWallet?.currency?.code]
    )
    // const odds = calculateMultiplier(number)
    let odds = multiplier
    odds = Math.floor(
      Math.max(
        parseFloat(diceGameSettings?.minOdds),
        Math.min(parseFloat(diceGameSettings?.maxOdds), odds)
      ) * 100
    ) / 100

    winningAmount = betAmount * odds
    let profit = winningAmount - betAmount

    if (profit > maxBetProfit) {
      winningAmount = betAmount + maxBetProfit
      profit = maxBetProfit
    }
    return parseFloat(profit).toFixed(2)
  }

  const calculateNumber = (isRollOver, newMultiplier) => {
    const fairMultiplier = calculateFairMultiplier(newMultiplier, diceGameSettings)
    const num = Math.floor(101 / fairMultiplier)
    return isRollOver ? (100 - num) : num
  }

  const calculateFairMultiplier = (newMultiplier, gameSettings) => {
    return ((newMultiplier * (100 + parseFloat(gameSettings?.houseEdge))) / 100)
  }

  const placeBet = async (isAutoBet = true) => {
    if (isDemoGame) {
      const demoWalletBalance = parseFloat(demoWallet)
      if (betAmount > demoWalletBalance) {
        addToast({ message: t('messages.noBalance'), appearance: 'error' })
        return
      }
    }
    if (!isAutoBet) setIsGameRunning(true)
    if (strategyBetCount === 0 && isStrategyMode) {
      initialBetAmount.current = betAmount
      initialWinChance.current = winChance
    }
    await dispatch(
      diceGamePlacedBet({
        payload: {
          rollOver: isRollOver,
          number: number,
          betAmount: betAmount,
          currencyId: selectedWallet?.currencyId || '1',
          clientSeed,
          ...(isDemoGame && { demoAmount: demoWallet })
        },
        addToast,
        isDemoGame
      })
    )
    if (!isAutoBet) setIsGameRunning(false)
  }

  const handleAutoBet = () => {
    setIsGameRunning(true)
    addToast({ message: t('messages.autoBetStart'), appearance: 'success' })
    setAutoBetStarted(true)
    // betCount && setBetCount((prev) => --prev)
    if (betCount >= 0) setAutoBetStart(prev => prev + 1)
    placeBet()
  }

  const handleCancelAutoBet = () => {
    setIsGameRunning(false)
    addToast({ message: t('messages.autoBetEnd'), appearance: 'success' })
    clearTimeout(timeoutId)
    setTimeoutId(null)
    setAutoBetStarted(false)
    setAutoBetStart(0)
    // setBetCount(0)
    autoBetProfitRef.current = 0
    if (isStrategyMode) {
      resetStrategyStates()
    }
  }

  // Conditions for the stoping autobet on specific profit or loss
  const shouldStopAutobet = () => {
    if (autoBetStopAmountOnProfit && autoBetProfitRef.current >= autoBetStopAmountOnProfit) {
      return true
    }
    if (autoBetStopAmountOnLoss && autoBetProfitRef.current < 0 && (Math.abs(autoBetProfitRef.current) >= autoBetStopAmountOnLoss)) {
      return true
    }
    return false
  }

  const resetStrategyStates = () => {
    dispatch(setStrategyWinCount({ reset: 0 }))
    dispatch(setStrategyLoseCount({ reset: 0 }))
    dispatch(setStrategyBetCount({ reset: 0 }))
    dispatch(setWinStreakCount({ reset: 0 }))
    dispatch(setLoseStreakCount({ reset: 0 }))
    dispatch(setDiceStrategyResultArray([]))
    dispatch(setResetShouldDo())
  }

  // Auto bet
  useEffect(() => {
    if (betResult) {
      const diceImg = document.getElementsByClassName('dice-img-box')[0]
      if (diceImg.style.display === 'none') diceImg.style.left = `calc(${previousWinningNumber || 0}% - 25px)`
      diceImg.style.display = 'block'

      const timeout1 = setTimeout(() => {
        diceImg.style.left = `calc(${betResult?.winningNumber}% - 25px)`
        enableAnimation && diceImg.classList.add('dice-animation')
      }, 100)
      rollAudio.play()
      autoBetNotifyAudio.currentTime = 0
      // setTimeout(() => {
      //   // rollAudio.loop = false
      //   if (betResult?.result === 'won') {
      //     // autoBetNotifyAudio.play()
      //   }
      //   // diceImg.classList.remove('dice-animation')
      // }, 100)
      const timeout2 = setTimeout(() => {
        rollAudio.loop = false
        if (betResult?.result === 'won') {
          autoBetNotifyAudio.play()
        }
        enableAnimation && diceImg.classList.remove('dice-animation')
      }, 1000)
      const timeout = setTimeout(() => {
        diceImg.style.display = 'none'
      }, 3000)

      return () => {
        clearTimeout(timeout)
        clearTimeout(timeout1)
        clearTimeout(timeout2)
      }
    }
  }, [betResult])

  // Place bet in auto bet in instant and non-instant mode
  useEffect(() => {
    if (autoBetStarted && betCount > 0) {
      const { promise, timeoutId } = delayWithId(isInstantBet ? 200 : 1500)
      promise.then(() => {
        placeBet()
      })
      setTimeoutId(timeoutId)
      return () => {
        clearTimeout(timeoutId)
      }
    }
  }, [betCount])

  // Place bet in auto bet in instant and non-instant mode
  useEffect(() => {
    if (autoBetStarted && autoBetStart > MAX_AUTO_BET_LIMIT_WITHOUT_INPUT) {
      handleCancelAutoBet()
    } else if (autoBetStarted && autoBetStart > 0) {
      const { promise, timeoutId } = delayWithId(isInstantBet ? 200 : 1500)
      promise.then(() => placeBet())
      setTimeoutId(timeoutId)
      return () => {
        clearTimeout(timeoutId)
      }
    }
  }, [autoBetStart])

  // Check for win or loss and set new bet amount based on it
  useEffect(() => {
    let newBetAmount = 0
    const currentCurrencyCode = selectedWallet?.currency?.code || 'USD'
    if (betResult && autoBetStarted) {
      const profit = parseFloat(betResult?.winningAmount) > 0
        ? (parseFloat(betResult?.winningAmount) - parseFloat(betResult?.betAmount))
        : ((-1) * parseFloat(betResult?.betAmount))
      autoBetProfitRef.current = autoBetProfitRef.current + profit
      if (betMode === BET_MODES.STRATEGY) {
        conditionFunction()
      }
    }
    if (betMode === BET_MODES.AUTO) {
      if (increasedByOnLoss || increasedByOnWin) {
        if (increasedByOnLoss && betResult?.result === 'lost') {
          newBetAmount = parseFloat((betAmount + ((betAmount * increasedByOnLoss) / 100)))
        }
        if (increasedByOnWin && betResult?.result === 'won') {
          newBetAmount = parseFloat((betAmount + ((betAmount * increasedByOnWin) / 100)))
        }
        setBetAmount(newBetAmount > +diceGameSettings.maxBet?.[currentCurrencyCode] ? +diceGameSettings.maxBet?.[currentCurrencyCode] : newBetAmount < +diceGameSettings.minBet?.[currentCurrencyCode] ? +diceGameSettings.minBet?.[currentCurrencyCode] : newBetAmount)
      }
    }
    if (autoBetStarted && betCount > 0) {
      setBetCount(prevState => --prevState)
    } else if (autoBetStarted && autoBetStart > 0) {
      setAutoBetStart(prev => prev + 1)
    }
  }, [betResult])

  useEffect(() => {
    if (betMode === BET_MODES.AUTO) {
      if (autoBetStarted && shouldStopAutobet()) {
        if (autoBetStopAmountOnProfit && autoBetProfitRef.current >= autoBetStopAmountOnProfit) {
          handleCancelAutoBet()
          // setBetCount(0)
          // setAutoBetStart(0)
        }
        if (autoBetStopAmountOnLoss && autoBetProfitRef.current < 0 && (Math.abs(autoBetProfitRef.current) >= autoBetStopAmountOnLoss)) {
          // setBetCount(0)
          // setAutoBetStart(0)
          handleCancelAutoBet()
        }
      }
    }
    // else if (autoBetStarted && betCount > 0) {
    //   setBetCount((prev) => --prev)
    // }
  }, [betCount, autoBetStart])

  // Bet amount validation
  useEffect(() => {
    let minBetAmt = 1
    let maxBetAmt = 1
    if (diceGameSettings && selectedWallet) {
      minBetAmt = parseFloat(
        diceGameSettings?.minBet?.[selectedWallet?.currency?.code]
      )
      maxBetAmt = parseFloat(
        diceGameSettings?.maxBet?.[selectedWallet?.currency?.code]
      )
    }
    if (betAmount > maxBetAmt) {
      setBetAmount(maxBetAmt)
    }
    if (betAmount < minBetAmt) {
      setBetAmount(minBetAmt)
    } else {
      setBetAmount(betAmount)
    }
  }, [betAmount, diceGameSettings?.id, selectedWallet?.currency?.code])

  // To stop auto betting
  useEffect(() => {
    if (autoBetStarted && betCount === 0) {
      setTimeoutId(null)
      clearTimeout(timeoutId)
      addToast({ message: t('messages.autoBetEnd'), appearance: 'success' })
      setAutoBetStarted(false)
      setIsGameRunning(false)
      autoBetProfitRef.current = 0
      if (isStrategyMode) {
        resetStrategyStates()
      }
    }
  }, [betCount])

  useEffect(() => {
    if (user) {
      dispatch(setShowSideNav(false))
      generateClientSeed()
      !isDemoGame && dispatch(getDiceGameBetRecord({ addToast, limit: numberOfRecords }))
    }
    window?.scrollTo(0, 0)

    return () => {
      dispatch(setDiceBetHistory(null))
      dispatch(setIsDemoGame(false))
      dispatch(resetDiceGameResult())
    }
  }, [!!user])

  useEffect(() => {
    const minBetAmount = parseFloat(
      diceGameSettings?.minBet?.[selectedWallet?.currency?.code]
    )
    if (minBetAmount) setBetAmount(minBetAmount)
  }, [diceGameSettings?.minBet, selectedWallet?.currency?.code])

  useEffect(() => {
    const range = $('#diceSlider')

    if (diceGameSettings) {
      range.rangeslider({
        polyfill: false,
        onSlide: function (_, value) {
          onNumberChange(value)
        }
      })

      const resizeObserver = new ResizeObserver(
        debounce(() => {
          range.resize()
        }, 300)
      )

      resizeObserver.observe(document.getElementById('dice-game-slider'))

      return () => {
        resizeObserver.disconnect()
      }
    }
  }, [diceGameSettings])

  useEffect(() => {
    // use multiplier to stop playing audio on mounting
    if (number) {
      const inputRange = $('#diceSlider')
      inputRange.val(number).change()
      // const id = rollAudio.play()
      // return () => rollAudio.stop(id)
    }
  }, [number])

  // useEffect(() => {
  //   switch (tab) {
  //     case TABLE_TABS.AFTER_HOURS_ORIGINALS:
  //       dispatch(getCustomGameTransactions({ limit: numberOfRecords, offset: 0 }))
  //       break
  //     case TABLE_TABS.MY_BETS:
  //       dispatch(getDiceGameBetRecord({ addToast, limit: numberOfRecords }))
  //       break
  //     case TABLE_TABS.SPORTS_BOOK:
  //       dispatch(getSportsBookTransactions({ limit: numberOfRecords, offset: 0 }))
  //       break
  //     case TABLE_TABS.CASINO:
  //       dispatch(getCasinoTransactions({ limit: numberOfRecords, offset: 0 }))
  //       break
  //   }
  // }, [numberOfRecords, tab])

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(getAllCustomFavouriteGames())
    }
  }, [isLoggedIn])

  useEffect(() => {
    if (diceGameSettings) {
      setMultiplier(calculateMultiplier(number))
    }
  }, [diceGameSettings])

  // useEffect(() => {
  //   rollOverRef.current = isRollOver
  // }, [isRollOver])

  const handleMaxBtnEnable = useCallback(() => {
    setIsMaxBtnEnable(true)
  })

  const setVolume = (volume) => {
    rollAudio.volume(volume)
    autoBetNotifyAudio.volume(volume)
  }

  const onGameVolumeChange = (volume) => {
    setVolume(volume)
    const soundInfo = { game: 'dice', volume }
    dispatch(setGameWiseSounds(soundInfo))
    sessionStorage.setItem('gameSounds', JSON.stringify({ ...gameWiseSounds, [soundInfo.game]: soundInfo.volume }))
  }

  useEffect(() => {
    setVolume(gameWiseSounds.dice)
  }, [])
  return {
    t,
    enableTheatreMode,
    betAmount,
    setBetAmount,
    diceGameSettings,
    selectedWallet,
    isMaxBtnEnable,
    calculatePotentialWin,
    timeoutId,
    handleAutoBet,
    placeBet,
    handleCancelAutoBet,
    betCount,
    setBetCount,
    autoBetStarted,
    increasedByOnWin,
    setIncreasedByOnWin,
    increasedByOnLoss,
    setIncreasedByOnLoss,
    autoBetStopAmountOnProfit,
    autoBetStopAmountOnLoss,
    setAutoBetStopAmountOnLoss,
    setAutoBetStopAmountOnProfit,
    showBetConditionModal,
    setShowBetConditionModal,
    setBetMode,
    betMode,
    multiplier,
    setMultiplier,
    number,
    isRollOver,
    setIsRollOver,
    onChangeRollOver,
    onNumberChange,
    winChance,
    onWinChanceChange,
    onMultiplierChange,
    isLoggedIn,
    isGameRunning, // setIsGameRunning,
    betResult,
    clientSeed,
    generateClientSeed,
    dispatch,
    addToast,
    isInstantBet,
    enableAnimation,
    setIsInsantBet,
    setEnableAnimation,
    setMaxBetEnabled,
    maxBetEnabled,
    profit,
    wins,
    losses,
    wagered,
    resetStats,
    currentGameId,
    isCurrentGameFav,
    showInfoModal,
    setShowInfoModal,
    gameWiseSounds,
    onGameVolumeChange,
    rollOverRef,
    setIsMaxBtnEnable,
    diceBetHistory,
    handleMaxBtnEnable,
    setEnableTheatreMode
  }
}

export default useDiceGameHooks
