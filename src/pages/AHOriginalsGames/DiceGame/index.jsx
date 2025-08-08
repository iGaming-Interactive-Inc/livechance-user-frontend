import { Howl } from 'howler'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocalStorage, usePrevious } from 'react-use'

import Tooltip from 'rc-tooltip'
import { useTranslation } from 'react-i18next'

import 'rc-tooltip/assets/bootstrap_white.css'
import AboutCurrentGame from '../../../components/AboutCurrentGame'
import { useToast } from '../../../components/CustomAddToast'
import GamePopup from '../../../components/GamePopup'
import EnableMaxBet from '../../../components/GamePopupContent/EnableMaxBet'
import FairnessContent from '../../../components/GamePopupContent/FairnessContent'
import GameRuleContent from '../../../components/GamePopupContent/GameRuleContent'
import { resetDiceGameResult, setDiceBetHistory, setDiceLossCount, setDiceWinsCount, setProfit, setWagered } from '../../../redux-store/redux-slices/Games/diceGame'
import { setGameWiseSounds, setIsDemoGame, setNewSeed } from '../../../redux-store/redux-slices/gameSetting'
import { setShowSideNav } from '../../../redux-store/redux-slices/settings'
import { setDiceStrategyResultArray, setLoseStreakCount, setResetShouldDo, setShouldDo, setStrategyBetCount, setStrategyLoseCount, setStrategyWinCount, setWinStreakCount } from '../../../redux-store/redux-slices/strategy'
import {
  diceGamePlacedBet,
  getAllCustomFavouriteGames,
  getDiceGameBetRecord
} from '../../../redux-store/redux/thunk/Games/diceGame'
import { getAuthToken } from '../../../utils/common-services/cookie.services'
import { BET_MODES, BET_RESULT, DEFAULT_GAME_ID } from '../../../utils/constants'
import { delayWithId } from '../../../utils/helper'
import GameSettingsFooter from '../../GameSettingFooter'
import HighlightedBetsSection from '../../HighlightedBetsSection'
import BetConditionModal, { BET_TYPE, CONDITIONS } from './components/BetSidebar/BetConditionModal/BetConditionModal'
import { BetSidebar } from './components/BetSidebar/BetSidebar'
import DiceSlider from './components/DiceSlider'
import './DiceGame.scss'
import DiceGameResultSection from './DiceGameResultSection'
// import { delay } from '../../utils/helper'

function debounce (func, wait) {
  let timeout
  return function () {
    const context = this
    const args = arguments
    const later = function () {
      timeout = null
      func.apply(context, args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50

const gameName = 'dice'

const DiceGame = () => {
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
  const { allCustomGames, favouriteGames } = useSelector(state => state.games)

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID?.DICE, [allCustomGames?.length])
  const isCurrentGameFav = useMemo(() => favouriteGames?.customGames?.count && !!favouriteGames?.customGames?.rows?.find(game => game?.Game?.id === currentGameId), [favouriteGames?.customGames?.count])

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

  return (
    <main className='main-section pt-0'>
      <div className={`game-section dice-game-wrap main-dice-game-container container ${enableTheatreMode ? 'dice-container px-3 px-xxl-5' : 'p-3 p-md-2'}`}>
        <img src='/assets/images/crash-game/overlay-pink-img.png' alt='overlay-img' className='img-fluid d-lg-none mobile-overlay-img' />
        <div className='row gx-0 flex-lg-nowrap game-section-row'>
          <div className='col-lg-auto mb-3 mb-md-0 order-1 order-lg-0'>
            <BetSidebar
              betAmount={betAmount}
              setBetAmount={setBetAmount}
              diceGameSettings={diceGameSettings}
              selectedWallet={selectedWallet}
              maxBetEnabled={isMaxBtnEnable}
              calculatePotentialWin={calculatePotentialWin}
              timeoutId={timeoutId}
              handleAutoBet={handleAutoBet}
              placeBet={placeBet}
              handleCancelAutoBet={handleCancelAutoBet}
              betCount={betCount}
              setBetCount={setBetCount}
              autoBetStarted={autoBetStarted}
              increasedByOnWin={increasedByOnWin}
              setIncreasedByOnWin={setIncreasedByOnWin}
              increasedByOnLoss={increasedByOnLoss}
              setIncreasedByOnLoss={setIncreasedByOnLoss}
              autoBetStopAmountOnProfit={autoBetStopAmountOnProfit}
              autoBetStopAmountOnLoss={autoBetStopAmountOnLoss}
              setAutoBetStopAmountOnLoss={setAutoBetStopAmountOnLoss}
              setAutoBetStopAmountOnProfit={setAutoBetStopAmountOnProfit}
              setShowBetConditionModal={setShowBetConditionModal}
              setBetMode={setBetMode}
              betMode={betMode}
              multiplier={multiplier}
              winChance={winChance}
              isLoggedIn={isLoggedIn}
              // setIsGameRunning={setIsGameRunning}
              isGameRunning={isGameRunning}
            />
          </div>
          <div className='col-lg mb-2 mb-md-0 order-0 order-lg-1 dice-slider-col'>
            <div className='slider-section justify-content-md-between p-2 p-md-3'>
              <div className='p-3 p-lg-0 w-100 mobile-slider-box-border align-items-center h-100 justify-content-between d-flex flex-column'>
                <DiceGameResultSection />

                <DiceSlider diceGameSettings={diceGameSettings} onNumberChange={onNumberChange} betResult={betResult} isGameRunning={isGameRunning} />
                <div />
              </div>

              <div className='form-box'>
                <div className='row gx-3 gx-sm-2 gx-md-3'>
                  <div className='col-4 col-xl-12 col-xxl-4 mb-4 mb-md-3'>
                    <label className='form-label'>{t('multiplier')}</label>
                    <div className='input-holder position-relative'>
                      {/* <input type='text' className='form-control' value={calculateMultiplier({ isRollOver })} placeholder='Multiplier' /> */}
                      <input
                        type='number'
                        className='form-control'
                        placeholder='Multiplier'
                        step='any'
                        min={0}
                        value={multiplier}
                        disabled={isGameRunning}
                        onChange={e => {
                          // if (e?.target?.value > 0) {
                          onMultiplierChange(parseFloat(e?.target?.value))
                          setMultiplier(parseFloat(e?.target?.value))
                          // setNumber(calculateNumber(isRollOver, e?.target?.value))
                          // $('#diceSlider').val(calculateNumber(isRollOver, e?.target?.value)).change()
                          // }
                        }}
                      />
                      <button type='button' className='input-btn'>
                        <img src='/assets/images/dice/cross.png' alt='Img' width='15' />
                      </button>
                    </div>
                  </div>
                  <div className='col-4 col-xl-12 col-xxl-4 mb-4 mb-md-3'>
                    <label className='form-label'>{isRollOver ? t('rollOver') : t('rollUnder')}</label>
                    <div className='input-holder position-relative'>
                      <input
                        type='number'
                        className='form-control'
                        value={number}
                        placeholder={isRollOver ? t('rollOver') : t('rollUnder')}
                        disabled={isGameRunning}
                        readOnly
                      />
                      <button
                        type='button'
                        className='input-btn'
                        disabled={isGameRunning}
                        onClick={() => {
                          setIsRollOver(prev => !prev)
                          rollOverRef.current = !isRollOver
                          const bar = document.getElementsByClassName('rangeslider')
                          const fillBar = document.getElementsByClassName('rangeslider__fill')
                          if (isRollOver) {
                            bar[0].style.background = '#ff73a7'
                            fillBar[0].style.background = '#1ed6af'
                          } else {
                            bar[0].style.background = '#1ed6af'
                            fillBar[0].style.background = '#ff73a7'
                          }
                          onChangeRollOver()
                        }}
                      >
                        <img src='/assets/images/dice/reload.png' alt='Img' width='20' />
                      </button>
                    </div>
                  </div>
                  <div className='col-4 col-xl-12 col-xxl-4 mb-4 mb-md-3'>
                    <label className='form-label'>{t('winChance')}</label>
                    <div className='input-holder position-relative'>
                      <Tooltip
                        placement='top'
                        visible={winChance < 1}
                        overlayStyle={{ fontSize: '16px' }}
                        overlay={
                          <span>
                            Minimum Win Chance is 1.00
                          </span>
                        }
                      >
                        <input
                          type='number'
                          className='form-control'
                          disabled={isGameRunning}
                          // min={0}
                          value={
                            winChance
                            // isRollOver
                            //   ? (100.0 - number)?.toFixed(2)
                            //   : number?.toFixed(2)
                          }
                          placeholder={t('winChance')}
                          onChange={(e) => {
                            onWinChanceChange(e?.target?.value ? parseFloat(e?.target?.value) : 0)
                            // setWinChance(parseFloat(e?.target?.value))
                          }}
                        />
                      </Tooltip>
                      <button type='button' className='input-btn'>
                        <img src='/assets/images/dice/percent-icon.png' alt='Img' width='18' />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <GameSettingsFooter
          isInstantBet={isInstantBet}
          enableAnimation={enableAnimation}
          setIsInsantBet={setIsInsantBet}
          setEnableAnimation={setEnableAnimation}
          setMaxBetEnabled={setMaxBetEnabled}
          maxBetEnabled={maxBetEnabled}
          setEnableTheatreMode={setEnableTheatreMode}
          profit={profit}
          wins={wins}
          losses={losses}
          wagered={wagered}
          showAnimation
          showInstantBet
          resetStats={resetStats}
          customGameId={currentGameId}
          isCurrentGameFav={isCurrentGameFav}
          showInfoModal={showInfoModal}
          setShowInfoModal={setShowInfoModal}
          enableTheatreMode={enableTheatreMode}
          isShowPlayerResultBtn={false}
          setIsMaxBtnEnable={setIsMaxBtnEnable}
          isMaxBtnEnable={isMaxBtnEnable}
          onGameVolumeChange={onGameVolumeChange}
          currentGameVolume={gameWiseSounds.dice}
          gameName={gameName}
        />
        <AboutCurrentGame currentGame={t('gameName')} />
        <div className='game-bet-list-mobile'>
          <HighlightedBetsSection />
        </div>
      </div>
      {/* <DiceModals /> */}
      <GamePopup id='gameInfoModal' title={t('labels.gameInfo')}>
        <GameRuleContent game='dice' />
      </GamePopup>
      {/* {showInfoModal && <GameInfoModal game={t('gameName')} setShowInfoModal={setShowInfoModal} gameMaxBet={diceGameSettings?.maxBet.BRL || '0.00'} />} */}
      {showBetConditionModal &&
        <BetConditionModal
          showBetConditionModal={showBetConditionModal}
          setShowBetConditionModal={setShowBetConditionModal}
        />}
      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('labels.fairness')}>
        <FairnessContent
          currentClientSeed={clientSeed || ''}
          setCurrentClientSeed={() => { }}
          lastMyBet={betResult || (diceBetHistory && diceBetHistory?.rows[0])}
          nextServerSeedHash={betResult?.nextServerSeedHash || ''}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Dice'
          generateClientSeed={generateClientSeed}
        />
      </GamePopup>

      {/* MAX BET MODAL START */}
      <GamePopup id='maxBetModal' title={t('labels.maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>
    </main>
  )
}

export default DiceGame
