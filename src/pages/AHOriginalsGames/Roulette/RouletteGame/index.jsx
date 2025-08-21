import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { Howl } from 'howler'
import { minus, plus } from 'number-precision'
import { useTranslation } from 'react-i18next'
import Slider from 'react-slick'
import { usePrevious } from 'react-use'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import { v4 as uuid } from 'uuid'
import { app } from '../../../../GamePixiLogic/Roulette/scripts/appPixi'
import { startLoadingAssets } from '../../../../GamePixiLogic/Roulette/scripts/assetsLoad'
import { toggleAnimation, toggleInstantBet } from '../../../../GamePixiLogic/Roulette/scripts/gameManager'
import useAsyncState from '../../../../Hooks/useAsyncState'
import AboutCurrentGame from '../../../../components/AboutCurrentGame'
import { useToast } from '../../../../components/CustomAddToast'
import GamePopup from '../../../../components/GamePopup'
import FairnessContent from '../../../../components/GamePopupContent/FairnessContent'
import GameRuleContent from '../../../../components/GamePopupContent/GameRuleContent'
import WonderGirlSection from '../../../../components/WonderGirlSection'
import { settings } from '../../../../helpers/slidersSettings'
import { AnimationIcon, BoltIcon, ClearIcon, GameIcon, GraphIcon, LeftArrowIcon, MaximizeIcon, MinimizeIcon, RightArrowIcon, SettingIcon, StarFillIcon, StarIcon, UndoIcon, VolumeIcon } from '../../../../icons'
import { appendMyBetsRoulette, resetNetProfitLoss, setRouletteRoundEnd } from '../../../../redux-store/redux-slices/Games/rouletteGame'
import { setGameWiseSounds } from '../../../../redux-store/redux-slices/gameSetting'
import { setLiveStatsData, setUpdateSystemMyBet } from '../../../../redux-store/redux-slices/games'
import { userLogin } from '../../../../redux-store/redux/thunk/Auth/Auth'
import { getMyBetsRoulette, placedBetRouletteGame } from '../../../../redux-store/redux/thunk/Games/rouletteGame'
import { addFavouriteCustomGame, removeFavouriteCustomGame } from '../../../../redux-store/redux/thunk/game'
import { getAuthToken } from '../../../../utils/common-services/cookie.services'
import { openErrorToaster } from '../../../../utils/common-services/toaster.services'
import {
  DEFAULT_GAME_ID,
  ROUTE_PATHS
} from '../../../../utils/constants'
import { generateString, handleLiveStatsVisibilityChange, increaseByPercent, showChipsInFormat } from '../../../../utils/helper'
import HighlightedBetsSection from '../../../HighlightedBetsSection'
import RouletteTable from './components/RouletteTable/index'
import { initialStateBetDetailsMap, rouletteNumberColor } from './game-helpers/index'
import './roulette.scss'

const initialAutoBetConditions = {
  stopOnProfit: '0.000000',
  stopOnLoss: '0.0000000',
  onWin: 0,
  onLoss: 0
}

const initialIncrementCondition = {
  onWinEnable: false,
  onLossEnable: false
}

const coinsSettings = {
  ...settings,
  slidesToShow: 1,
  slidesToScroll: 1,
  variableWidth: true,
  // centerMode: true,
  infinite: false,
  prevArrow: (<button type='button'><LeftArrowIcon /></button>),
  nextArrow: (<button type='button'><RightArrowIcon /></button>),
  responsive: [
    {
      breakpoint: 1025,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 769,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 480,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1
      }
    }
  ]
}

const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50
const gameName = 'roulette'

const RouletteGame = (props) => {
  const { search } = useLocation()
  const { t } = useTranslation('rouletteGame')
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const token = !!getAuthToken()

  const operatorId = new URLSearchParams(search).get('operator')
  const playerToken = new URLSearchParams(search).get('token')
  const currencyCode = new URLSearchParams(search).get('currency')
  const { selectedWallet, user } = useSelector((state) => state.user)
  const { systemGameData, clientSeed, gameWiseSounds } = useSelector(
    (state) => state.gameSetting
  )
  const { placedBetData, betLock, showWin, recentWinning, netProfitLoss } = useSelector((state) => state.rouletteGame)
  const { myRouletteBetsData } = useSelector(state => state.rouletteGame)
  const [currentWallet, setCurrentWallet] = useState(null)
  const [betAmount, setBetAmount] = useAsyncState('0.00')
  const [selectedChip, setSelectedChip] = useState(1) // 1 10 100 1000
  const [betDetails, setBetDetails] = useAsyncState([])
  const [betDetailsMap, setBetDetailsMap] = useAsyncState(initialStateBetDetailsMap)
  const [betDetailsUndoSequence, setBetDetailsUndoSequence] = useState([])
  const [amountLock, setAmountLock] = useState(false)
  const [, setBetAmountError] = useState('')
  const [rouletteGameSetting, setRouletteGameSetting] = useState(null)
  const [autoBet, setAutoBet] = useState(false)
  const [autoBetPlaced, setAutoBetPlaced] = useState(false)
  const [autoBetCounter, setAutoBetCounter] = useAsyncState(0)
  const [autoBetConditions, setAutoBetConditions] = useState(initialAutoBetConditions)
  const [autoBetIncrementConditions, setAutoBetIncrementConditions] = useState(initialIncrementCondition)
  const [isPixiAssetsLoaded, setIsPixiAssetsLoaded] = useState(false)
  const [isInstantBetEnable, setIsInstantBetEnable] = useState(false) // is any dealing happening
  const [isAnimationEnable, setIsAnimationEnable] = useState(true)
  const [isTheatreMode, setIsTheatreMode] = useState(false) // is any dealing happening
  const [currentClientSeed, setCurrentClientSeed] = useState('')
  const [newPlacedBetData, setNewPlacedBetData] = useState(null)
  const [autoBetStart, setAutoBetStart] = useState(0)
  const [isGameRunning, setIsGameRunning] = useState(false)
  const prevBetAmount = usePrevious(betAmount)

  const history = useHistory()
  let disableHalf = true
  let disableDouble = true

  const { allCustomGames, favouriteGames } = useSelector(state => state.games)

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID.ROULETTE, [allCustomGames?.length])
  const isCurrentGameFav = useMemo(() => favouriteGames?.customGames?.count && !!favouriteGames?.customGames?.rows?.find(game => game?.Game?.id === currentGameId), [favouriteGames?.customGames?.count])

  if (currentWallet) {
    if (parseFloat(betAmount) > rouletteGameSetting?.minBetData) {
      disableHalf = false
    } else {
      disableHalf = true
    }

    if (
      parseFloat(betAmount) > currentWallet.amount ||
      parseFloat(betAmount) >= rouletteGameSetting?.maxBetData
    ) {
      disableDouble = true
    } else if (parseFloat(betAmount) > 0) {
      disableDouble = false
    }
  }

  const startBetAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Roulette/casinoroulette-spin.mp3'],
      loop: true
    })
    return audio
  }, [])

  const placeChipAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Roulette/Modern UI Sound.wav'],
      loop: false
    })
    return audio
  }, [])

  const resultAudio = useMemo(() => {
    const audio = new Howl({
      src: ['/music/Game/Roulette/Win_Tone.wav'],
      loop: false
    })
    return audio
  }, [])

  const generateRandomClientSeed = () => setCurrentClientSeed(generateString(16))
  // Generate Initial Client Seed
  useEffect(() => {
    if (currentClientSeed === '') generateRandomClientSeed()
  }, [currentClientSeed])

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('roulette-wrap-styles', 'game-section-body')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('roulette-wrap-styles', 'game-section-body')
    }
  }, [])

  const handleLoginUser = () => {
    const params = {
      payload: {
        operatorId,
        operatorUserToken: playerToken,
        currencyCode
      },
      history
    }
    dispatch(userLogin(params))
  }

  const onBallStoppedAfterSpin = (roundResult) => {
    setTimeout(() => {
      dispatch(appendMyBetsRoulette())
      dispatch(setRouletteRoundEnd())
      if (roundResult?.result) {
        const { result, winningAmount, betAmount } = roundResult || {}
        startBetAudio.stop()
        setNewPlacedBetData(roundResult)
        dispatch(setLiveStatsData({ result, betAmount, winningAmount }))
        dispatch(setUpdateSystemMyBet({ latestBets: [{ ...roundResult, game: { name: 'roulette' } }] }))
        if (!(autoBetStart || autoBetPlaced)) setIsGameRunning(false)
        if (result === 'won') resultAudio.play()
      }
    }, 100)
  }

  const handleUndoLastChip = e => {
    const removedChip = betDetailsUndoSequence[betDetailsUndoSequence.length - 1]
    if (removedChip) {
      const { currentBetDetail, undoChips, undoAmount } = removedChip
      const old = betDetailsMap[currentBetDetail]
      setBetDetailsMap(prev => ({
        ...prev,
        [currentBetDetail]: {
          chips: minus(old.chips, undoChips),
          amount: minus(old.amount, undoAmount)
        }
      }))
      setBetDetailsUndoSequence(prev => {
        return prev.slice(0, prev.length - 1)
      })

      setBetAmountError('')
    }
  }

  const handleClearBets = e => {
    setBetDetailsMap(initialStateBetDetailsMap)
    setBetDetailsUndoSequence([])
    setBetAmountError('')
  }

  const chips = useMemo(() => [1, 10, 100, 1000, 10000, 100000, 1000000], [])

  const chipElement = useMemo(() => chips.map(ele => (
    <button key={uuid()} disabled={!user || parseFloat(rouletteGameSetting?.maxBetData || 0) < ele || parseFloat(betAmount) + ele > parseFloat(rouletteGameSetting?.maxBetData || 0)} className={`chips-coin border-0 game-control-slide-coin ${ele <= 9 ? '' : ele <= 99 ? 'chips-10k' : 'chips-100k'} ${ele === selectedChip ? 'active' : ''}`} onClick={(e) => setSelectedChip(ele)}>
      {showChipsInFormat(ele)}
    </button>
  )), [chips, setSelectedChip, selectedChip, betAmount, rouletteGameSetting?.maxBetData, user])

  useEffect(() => {
    document.getElementById('pixi-roulette-game').appendChild(app.view)
    startLoadingAssets(setIsPixiAssetsLoaded)
    return () => startBetAudio.stop()
  }, [])

  useEffect(() => {
    if (user?.id) dispatch(getMyBetsRoulette({ limit: 1, offset: 0 }))
  }, [user?.id])

  useEffect(() => {
    if (+betAmount || (!(+betAmount) && !!(+prevBetAmount))) placeChipAudio.play()
  }, [betAmount])

  useEffect(() => {
    if (playerToken && currencyCode && operatorId) {
      handleLoginUser()
    } else {
      history.push(ROUTE_PATHS.home)
    }
  }, [playerToken, currencyCode, operatorId])

  useEffect(() => {
    if (systemGameData && selectedWallet) {
      const currentWalletData = selectedWallet
      setCurrentWallet(currentWalletData)
    }
  }, [selectedWallet, systemGameData])

  useEffect(() => {
    if (
      systemGameData &&
      !systemGameData?.find((ele) => ele.gameId === currentGameId)
    ) {
      history.push(ROUTE_PATHS.home)
    }
  }, [systemGameData])

  const getPercent = (total, partial) => ((total - partial) * 100) / partial

  const givePerfectPercentToIncrease = (currentBetAmount, winLossIncreasePercentage, rouletteGameSetting, totalGameAmount) => {
    if ((currentBetAmount === rouletteGameSetting.maxBetData && winLossIncreasePercentage <= 0) || (currentBetAmount === rouletteGameSetting.minBetData && winLossIncreasePercentage > 0)) {
      return winLossIncreasePercentage
    }

    return getPercent(totalGameAmount, betAmount)
  }
  useEffect(() => {
    if (newPlacedBetData?.id) {
      const betTimer = setTimeout(() => {
        if ((+autoBetCounter > 0 || (autoBetStart && autoBetStart < MAX_AUTO_BET_LIMIT_WITHOUT_INPUT)) && +betAmount >= rouletteGameSetting?.minBetData) {
          try {
            let newBetDetail = null
            if (autoBetPlaced) {
              if (newPlacedBetData?.result === 'won' && autoBetConditions?.onWin) {
                // setBetAmount(increaseByPercent(betAmount, autoBetConditions?.onWin))
                setBetDetailsMap(prev => {
                  const newBetDetailsMap = {}
                  let addedBetAmount = 0
                  for (const x in prev) {
                    newBetDetailsMap[x] = { chips: increaseByPercent(prev[x].chips, autoBetConditions?.onWin), amount: increaseByPercent(prev[x].amount, autoBetConditions?.onWin) }
                    addedBetAmount += increaseByPercent(prev[x].amount, autoBetConditions?.onWin)
                  }
                  if (betAmount && (+addedBetAmount > +rouletteGameSetting.maxBetData || +addedBetAmount < rouletteGameSetting?.minBetData)) {
                    const totalGameAmount = +addedBetAmount > +rouletteGameSetting.maxBetData ? +rouletteGameSetting.maxBetData : rouletteGameSetting?.minBetData
                    const increasePercent = givePerfectPercentToIncrease(+betAmount, +autoBetConditions?.onWin, rouletteGameSetting, totalGameAmount)
                    for (const x in prev) {
                      newBetDetailsMap[x] = { chips: increaseByPercent(prev[x].chips, increasePercent), amount: increaseByPercent(prev[x].amount, increasePercent) }
                    }
                  }
                  newBetDetail = setNewBetAmount(newBetDetailsMap)
                  return newBetDetailsMap
                })
              } else if (newPlacedBetData?.result === 'lost' && autoBetConditions?.onLoss) {
                // setBetAmount(increaseByPercent(betAmount, autoBetConditions?.onLoss))
                setBetDetailsMap(prev => {
                  const newBetDetailsMap = {}
                  let addedBetAmount = 0
                  for (const x in prev) {
                    newBetDetailsMap[x] = { chips: increaseByPercent(prev[x].chips, autoBetConditions?.onLoss), amount: increaseByPercent(prev[x].amount, autoBetConditions?.onLoss) }
                    addedBetAmount += increaseByPercent(prev[x].amount, autoBetConditions?.onLoss)
                  }
                  if (betAmount && (+addedBetAmount > +rouletteGameSetting.maxBetData || +addedBetAmount < rouletteGameSetting?.minBetData)) {
                    const totalGameAmount = +addedBetAmount > +rouletteGameSetting.maxBetData ? +rouletteGameSetting.maxBetData : rouletteGameSetting?.minBetData
                    const increasePercent = givePerfectPercentToIncrease(+betAmount, +autoBetConditions?.onLoss, rouletteGameSetting, totalGameAmount)

                    for (const x in prev) {
                      newBetDetailsMap[x] = { chips: increaseByPercent(prev[x].chips, increasePercent), amount: increaseByPercent(prev[x].amount, increasePercent) }
                    }
                  }
                  newBetDetail = setNewBetAmount(newBetDetailsMap)
                  return newBetDetailsMap
                })
              }
            }
            // setNewBetAmount(betDetailsMap)
            if (autoBetPlaced && +autoBetConditions?.stopOnProfit && netProfitLoss >= 0 && netProfitLoss >= +autoBetConditions?.stopOnProfit) {
              setAutoBetCounter(0)
              setAutoBetPlaced(false)
              setAutoBetStart(0)
              setIsGameRunning(false)
              dispatch(resetNetProfitLoss())
              addToast({ message: 'Stop On Profit Hit', appearance: 'success' })
            } else if (autoBetPlaced && +autoBetConditions?.stopOnLoss && netProfitLoss < 0 && (netProfitLoss * -1) >= +autoBetConditions?.stopOnLoss) {
              setAutoBetCounter(0)
              setAutoBetPlaced(false)
              setAutoBetStart(0)
              setIsGameRunning(false)
              dispatch(resetNetProfitLoss())
              addToast({ message: 'Stop On Loss Hit', appearance: 'success' })
            } else {
              if (autoBetCounter - 1 >= 0 || autoBetStart) handleBetPlace(newBetDetail)
              if (!autoBetStart) setAutoBetCounter((prevCount) => prevCount - 1)
              else setAutoBetStart(prev => prev + 1)
            }
          } catch (e) {
            setAutoBetCounter(0)
            setAutoBetPlaced(false)
            setIsGameRunning(false)
            setAutoBetStart(0)
            dispatch(resetNetProfitLoss())
          }
        } else {
          setAutoBetCounter(0)
          setAutoBetPlaced(false)
          setAutoBetStart(0)
          setIsGameRunning(false)
          dispatch(resetNetProfitLoss())
        }
      }, 1000)
      return () => {
        clearTimeout(betTimer)
      }
    }
  }, [newPlacedBetData?.id])

  useEffect(() => {
    if (systemGameData) {
      const gamesSettings = systemGameData?.find(
        (ele) => ele.gameId === currentGameId
      )
      const maxBetData = gamesSettings?.maxBet?.[selectedWallet?.currency?.code]
      const maxProfitData = gamesSettings?.maxProfit?.[selectedWallet?.currency?.code]
      const minBetData = gamesSettings?.minBet?.[selectedWallet?.currency?.code]
      setRouletteGameSetting({ maxBetData, maxProfitData, minBetData })
    }
  }, [systemGameData, selectedWallet?.currency?.code])

  const setNewBetAmount = (detailsMap) => {
    let _betAmount = 0
    const _betDetails = Object.keys(detailsMap).map(betDetail => {
      _betAmount = plus(_betAmount, (+detailsMap[betDetail].amount))
      return {
        betType: +(betDetail.split('_')[0]),
        typeDetail: +(betDetail.split('_')[1]),
        amount: +detailsMap[betDetail].amount
      }
    }).filter(item => item.amount > 0)
    setBetAmount(_betAmount)
    setBetDetails(_betDetails)
    return _betDetails
  }

  useEffect(() => {
    let _betAmount = 0
    const _betDetails = Object.keys(betDetailsMap).map(betDetail => {
      _betAmount = plus(_betAmount, (+betDetailsMap[betDetail].amount))
      return {
        betType: +(betDetail.split('_')[0]),
        typeDetail: +(betDetail.split('_')[1]),
        amount: +betDetailsMap[betDetail].amount
      }
    }).filter(item => item.amount > 0)
    setBetAmount(_betAmount)
    setBetDetails(_betDetails)
  }, [betDetailsMap])

  const handleHalfBetAmount = () => {
    if (parseFloat(betAmount) > 0) {
      const newBetAmount = Math.floor(parseFloat(betAmount) / 2)
      if (newBetAmount < rouletteGameSetting?.minBetData) {
        disableHalf = true
      } else {
        // setBetAmount(
        //   parseFloat(newBetAmount)
        //     .toFixed(8)
        //     .replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1')
        // )
        setBetDetailsMap(prev => {
          const newBetDetailsMap = {}
          for (const x in prev) {
            newBetDetailsMap[x] = { chips: Math.floor(prev[x].chips / 2), amount: Math.floor(prev[x].amount / 2) }
          }
          return newBetDetailsMap
        })
      }
    }
  }

  const handleDoubleBetAmount = () => {
    if (parseFloat(betAmount) > 0) {
      const newBetAmount = Math.floor(parseFloat(betAmount) * 2)
      if (newBetAmount > rouletteGameSetting?.maxBetData) {
        disableDouble = true
      } else {
        // setBetAmount(
        //   newBetAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1')
        // )

        setBetDetailsMap(prev => {
          const newBetDetailsMap = {}
          for (const x in prev) {
            newBetDetailsMap[x] = { chips: Math.floor(prev[x].chips * 2), amount: Math.floor(prev[x].amount * 2) }
          }
          return newBetDetailsMap
        })
      }
    }
  }

  // const maxBetAmount = () => {
  //   const currentWAlletBlc =
  //     selectedWallet ? selectedWallet.amount : 0
  //   const maxAmount =
  //     currentWAlletBlc > rouletteGameSetting?.maxBetData
  //       ? rouletteGameSetting?.maxBetData
  //       : currentWAlletBlc
  //   setBetAmount(maxAmount)
  //   setBetAmountError('')
  // }

  const handleBetAmountChange = (e) => {
    if (setBetAmountError?.length) {
      setBetAmountError('')
    }

    setBetAmount(e.target.value)
  }

  const handleBetPlace = async (newBetDetail = null) => {
    if (isPixiAssetsLoaded) {
      const realBetAmount = betAmount

      if (realBetAmount === 0) {
        addToast({ message: 'Please provide Bet amount', appearance: 'error' })
        setBetAmountError('Please provide Bet amount')
      } else if (realBetAmount < 0) {
        addToast({ message: 'Please provide valid Bet amount', appearance: 'error' })
        setBetAmountError('Please provide valid Bet amount')
      }
      if (realBetAmount > currentWallet?.amount) {
        addToast({ message: 'Insufficient balance', appearance: 'error' })
        setBetAmountError('Insufficient balance')
      } else {
        if (realBetAmount > rouletteGameSetting?.maxBetData) {
          addToast({ message: `Max bet amount of ${rouletteGameSetting?.maxBetData} limit exceeded`, appearance: 'error' })
          setBetAmountError(`Max bet amount of ${rouletteGameSetting?.maxBetData} limit exceeded`)
        } else if (realBetAmount < rouletteGameSetting?.minBetData) {
          addToast({ message: `Min bet amount of ${rouletteGameSetting?.minBetData} reached`, appearance: 'error' })
          setBetAmountError(`Min bet amount of ${rouletteGameSetting?.minBetData} reached`)
        } else {
          const payload = {
            betDetails: newBetDetail || betDetails,
            clientSeed,
            currencyId: selectedWallet?.currency?.id
          }
          const isAutoBet = false
          try {
            const res = await dispatch(placedBetRouletteGame({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet, startBetAudio }))
            if (res?.payload?.result) {
              setIsGameRunning(true)
              if (autoBetStart && autoBetStart === MAX_AUTO_BET_LIMIT_WITHOUT_INPUT - 1) addToast({ message: `Auto Bet Stopped, Due to Limit ${MAX_AUTO_BET_LIMIT_WITHOUT_INPUT} Achieved`, appearance: 'error' })
            }
          } catch (e) {
            startBetAudio.stop()
          }
        }
      }
    } else {
      openErrorToaster({ message: 'Game Assets Not Loaded! Please reload the website' })
    }
  }

  const handleAutoBetPlace = async () => {
    if (betAmount > currentWallet?.amount) {
      addToast({ message: 'Insufficient balance', appearance: 'error' })
      setBetAmountError(t('inSufficientBalanceWarning'))
    } else {
      // const currentCurrency = userInfo.wallet?.currency.toUpperCase()
      if (betAmount > rouletteGameSetting?.maxBetData) {
        addToast({ message: `Max bet amount of ${rouletteGameSetting?.maxBetData} limit exceeded`, appearance: 'error' })
        setBetAmountError(
          `${t('maxBetAmount')} ${rouletteGameSetting?.maxBetData
          } ${t('limit')}`
        )
      } else if (betAmount < rouletteGameSetting?.minBetData) {
        addToast({ message: `Min bet amount of ${rouletteGameSetting?.minBetData} reached`, appearance: 'error' })
        setBetAmountError(
          `${t('minBetAmount')} ${rouletteGameSetting?.minBetData?.toFixed(
            8
          )} ${t('notAchieved')}`
        )
      } else
        if (autoBetCounter >= 0) {
          setAutoBetPlaced(true)
          if (autoBetCounter === 0) setAutoBetStart(prev => prev + 1)
          try {
            const payload = {
              betDetails,
              clientSeed,
              currencyId: selectedWallet?.currency?.id
            }
            const isAutoBet = true
            const res = await dispatch(placedBetRouletteGame({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet, startBetAudio }))
            if (res?.payload?.result && autoBetCounter !== 0) setAutoBetCounter(prev => prev - 1)
            if (res?.payload?.result) {
              setIsGameRunning(true)
              //   const { winningAmount, betAmount } = res?.payload || {}
              //   const netGain = parseFloat(winningAmount) - parseFloat(betAmount)
              //   console.log('netGain', winningAmount, betAmount, netGain)
              //   setCurrentRoundWinLoss(prev => {
              //     const currentWinLoss = {...prev}
              //     if (netGain > 0) currentWinLoss.win += netGain
              //     else currentWinLoss.loss += (netGain * -1)
              //     return currentWinLoss
              //   })
            }
          } catch (e) {
            startBetAudio.stop()
            setAutoBetCounter(0)
            setAutoBetPlaced(false)
            setAutoBetStart(0)
            setIsGameRunning(false)
          }
        }
      // }
    }
  }

  const cancelAutoBetHandler = () => {
    setAutoBetCounter(0)
    setAutoBetPlaced(false)
    setIsGameRunning(false)
    setAutoBetStart(0)
    setBetAmountError('')
    addToast({ message: 'Auto Bet Stopped', appearance: 'success' })
  }

  const handleToggleInstantBet = useCallback(() => {
    toggleInstantBet(!isInstantBetEnable)
    setIsInstantBetEnable(prev => !prev)
  }, [isInstantBetEnable])

  const handleToggleAnimation = useCallback(() => {
    toggleAnimation(!isAnimationEnable)
    setIsAnimationEnable(prev => !prev)
  }, [isAnimationEnable])

  const handleAutoBetConditionChange = useCallback((e, type) => {
    setAutoBetConditions(prev => ({
      ...prev,
      [type]: e.target.value || ''
    }))
  }, [autoBetConditions])

  // const handleAutoBetConditionReset = useCallback((e, type) => {
  //   e.preventDefault()
  //   setAutoBetConditions(prev => ({
  //     ...prev,
  //     [type]: ''
  //   }))
  //   setAutoBetIncrementConditions(prev => ({
  //     ...prev,
  //     [type]: false
  //   }))
  // }, [autoBetConditions])

  const handleAutoBetIncrementIncrement = useCallback((e, type) => {
    e.preventDefault()
    const newType = `${type}Enable`
    setAutoBetConditions(prev => ({
      ...prev,
      [type]: ''
    }))
    setAutoBetIncrementConditions(prev => ({
      ...prev,
      [newType]: !prev[newType]
    }))
  }, [autoBetIncrementConditions])

  const handleTabChange = (isAutoBet) => {
    setAutoBet(isAutoBet)
    setSelectedChip(chips[0])
  }

  const setVolume = (volume) => {
    startBetAudio.volume(volume)
    placeChipAudio.volume(volume)
    resultAudio.volume(volume)
  }

  const onGameVolumeChange = (volume) => {
    setVolume(volume)
    const soundInfo = { game: 'roulette', volume }
    dispatch(setGameWiseSounds(soundInfo))
    sessionStorage.setItem('gameSounds', JSON.stringify({ ...gameWiseSounds, [soundInfo.game]: soundInfo.volume }))
  }

  useEffect(() => {
    if (isPixiAssetsLoaded) setVolume(gameWiseSounds.roulette)
  }, [isPixiAssetsLoaded])

  const favoriteGameHandler = (e) => {
    e?.stopPropagation()
    const game = { id: currentGameId, name: gameName }
    if (isCurrentGameFav) {
      dispatch(removeFavouriteCustomGame({ game }))
    } else {
      dispatch(addFavouriteCustomGame({ game }))
    }
  }

  return (
    <>
      <main className='main-section'>
        <section className='game-section roulette-section'>
          <div className="custom-wrapper">
            <div className='game-border'>
              <div className='game-wrap'>
                <div className='game-controllers-box'>
                  <div className='form-box d-flex flex-column-reverse flex-lg-column'>
                    <ul className='nav nav-pills nav-fill w-100 mt-3 mb-lg-3' id='pills-tab' role='tablist'>
                      <li className='nav-item' role='presentation'>
                        <button className='nav-link active' disabled={isGameRunning} id='pills-manual-tab' data-bs-toggle='pill' data-bs-target='#pills-manual' type='button' role='tab' aria-controls='pills-manual' aria-selected='true' onClick={() => handleTabChange(false)}>{t('tabs.manual')}</button>
                      </li>
                      <li className='nav-item' role='presentation'>
                        <button className='nav-link' disabled={isGameRunning} id='pills-auto-tab' data-bs-toggle='pill' data-bs-target='#pills-auto' type='button' role='tab' aria-controls='pills-auto' aria-selected='false' onClick={() => handleTabChange(true)}>{t('tabs.auto')}</button>
                      </li>
                    </ul>

                    <div className='tab-content' id='pills-tabContent'>
                      <div className='tab-pane fade show active' id='pills-manual' role='tabpanel' aria-labelledby='pills-manual-tab'>
                        <div className='row main-row g-xl-3 g-2'>
                          <div className='col-sm-12 main-column order-1 order-lg-1'>
                            <label className='form-label game-input-heading'>
                              {t('labels.chip')} 1.00
                              <img
                                src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`}
                                className='img-fluid mx-1'
                                alt='Icon'
                                style={{ width: '18px', height: '18px' }}
                              />
                            </label>
                            <div className='scroll-wrapper'>
                              <div className='scroll-content coins-sider py-1 py-md-0 rounded'>
                                <Slider {...coinsSettings}>
                                  {chipElement}
                                </Slider>
                              </div>
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>{t('labels.amount')}</label>
                            <div className='input-group'>
                              <input
                                type='number'
                                className='form-control input-coin'
                                style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                disabled
                                placeholder='0.00'
                                value={betAmount}
                                onChange={handleBetAmountChange}
                              />
                              {/* <span className='icon' style={{ right: '6.9rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                              <span className='addon addon-right addon-double cursor-pointer'>
                                <button
                                  type='button'
                                  className='input-btn'
                                  onClick={handleHalfBetAmount}
                                // disabled={disableHalf}
                                >
                                  <span className='text'>{t('inputs.half')}</span>
                                </button>
                                <button
                                  type='button'
                                  className='input-btn'
                                  onClick={handleDoubleBetAmount}
                                // disabled={disableDouble}
                                >
                                  <span className='text'>{t('inputs.double')}</span>
                                </button>
                              </span>
                            </div>
                          </div>

                          <div className='col-sm-12 main-column order-1 order-lg-2'>
                            {token
                              ? (
                                <button
                                  disabled={betLock || !betAmount}
                                  className='w-100 common-btn game-play-button'
                                  onClick={() => handleBetPlace(betDetails)}
                                >
                                  {t('labels.play')}
                                </button>
                              )
                              : <button type='button' className='w-100 common-btn game-play-button' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('labels.play')}</button>}
                          </div>
                        </div>
                        <WonderGirlSection altImg='/assets/images/stock-images/roulette-girl-img.png' />
                      </div>

                      <div className='tab-pane fade' id='pills-auto' role='tabpanel' aria-labelledby='pills-auto-tab'>
                        <div className='row main-row g-xl-3 g-2'>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>
                              {t('labels.chip')} 1.00
                              <img
                                src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`}
                                className='img-fluid mx-1'
                                alt='Icon'
                                style={{ width: '18px', height: '18px' }}
                              />
                            </label>
                            <div className='scroll-wrapper'>

                              <div className='scroll-content coins-sider py-0 rounded'>
                                <Slider {...coinsSettings}>
                                  {chipElement}
                                </Slider>
                              </div>
                            </div>
                          </div>

                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>{t('labels.amount')}</label>
                            <div className='input-group'>
                              <input
                                type='number'
                                className='form-control input-coin'
                                style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                disabled
                                placeholder='0.00'
                                value={betAmount}
                                onChange={handleBetAmountChange}
                              />
                              {/* <span className='icon mr-1' style={{ right: '6.9rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                              <span className='addon addon-right addon-double cursor-pointer'>
                                <button
                                  type='button'
                                  className='input-btn'
                                  onClick={handleHalfBetAmount}
                                  disabled={disableHalf}
                                >
                                  <span className='text'>{t('inputs.half')}</span>
                                </button>
                                <button
                                  type='button'
                                  className='input-btn'
                                  onClick={handleDoubleBetAmount}
                                  disabled={disableDouble}
                                >
                                  <span className='text'>{t('inputs.double')}</span>
                                </button>
                              </span>
                            </div>

                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>{t('inputs.noOfBets')}</label>
                            <div className='input-group'>
                              <input
                                type='number'
                                disabled={autoBetPlaced}
                                className='form-control icon-inside-right'
                                value={autoBetCounter}
                                onChange={(e) => setAutoBetCounter(e.target.value)}
                              />
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>{t('labels.onWin')}</label>
                            <div className='input-group'>
                              <label className='input-group-text py-0 pe-0 ps-1 roulet-tab' id='basic-addon01'>
                                <button type='button' className={`input-addon-btn py-1 px-2 me-1 ${autoBetIncrementConditions?.onWinEnable ? '' : 'active'}`} disabled={!autoBetIncrementConditions?.onWinEnable} onClick={(e) => handleAutoBetIncrementIncrement(e, 'onWin')}>{t('labels.reset')}</button>
                                <button type='button' className={`input-addon-btn py-1 px-2 me-1 ${autoBetIncrementConditions?.onWinEnable ? 'active' : ''}`} disabled={autoBetIncrementConditions?.onWinEnable} onClick={(e) => handleAutoBetIncrementIncrement(e, 'onWin')}>{t('labels.increaseBy')}</button>
                                <input type='number' className='form-control pe-4' placeholder='0' aria-label='Username' aria-describedby='basic-addon01' value={autoBetConditions?.onWin} onChange={(e) => handleAutoBetConditionChange(e, 'onWin')} disabled={!autoBetIncrementConditions?.onWinEnable} />
                                <span className='icon' style={{ right: '-0.25rem' }}>%</span>
                              </label>
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <label className='form-label game-input-heading'>{t('labels.onLoss')}</label>
                            <div className='input-group'>
                              <label className='input-group-text py-0 pe-0 ps-1 roulet-tab' id='basic-addon02'>
                                <button type='button' className={`input-addon-btn py-1 px-2 me-1 ${autoBetIncrementConditions?.onLossEnable ? '' : 'active'}`} disabled={!autoBetIncrementConditions?.onLossEnable} onClick={(e) => handleAutoBetIncrementIncrement(e, 'onLoss')}>{t('labels.reset')}</button>
                                <button type='button' className={`input-addon-btn py-1 px-2 me-1 ${autoBetIncrementConditions?.onLossEnable ? 'active' : ''}`} disabled={autoBetIncrementConditions?.onLossEnable} onClick={(e) => handleAutoBetIncrementIncrement(e, 'onLoss')}>{t('labels.increaseBy')}</button>
                                <input type='number' className='form-control pe-4' placeholder='0' aria-label='Username' aria-describedby='basic-addon02' value={autoBetConditions?.onLoss} onChange={(e) => handleAutoBetConditionChange(e, 'onLoss')} disabled={!autoBetIncrementConditions?.onLossEnable} />
                                <span className='icon' style={{ right: '-0.25rem' }}>%</span>
                              </label>
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <div className='d-flex justify-content-between'>
                              <label className='form-label game-input-heading'>{t('labels.stopOnProfit')}</label>
                              {/* <label className='form-label'><small>$0.00</small></label> */}
                            </div>
                            <div className='input-group'>
                              <input type='number' className='form-control input-coin' style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }} value={autoBetConditions?.stopOnProfit} onChange={(e) => handleAutoBetConditionChange(e, 'stopOnProfit')} />
                              {/* <span className='icon' style={{ right: '0.75rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-2 order-lg-1'>
                            <div className='d-flex justify-content-between'>
                              <label className='form-label game-input-heading'>{t('labels.stopOnLoss')}</label>
                              {/* <label className='form-label'><small>$0.00</small></label> */}
                            </div>
                            <div className='input-group'>
                              <input type='number' className='form-control input-coin' style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }} value={autoBetConditions?.stopOnLoss} onChange={(e) => handleAutoBetConditionChange(e, 'stopOnLoss')} />
                              {/* <span className='icon' style={{ right: '0.75rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                            </div>
                          </div>
                          <div className='col-sm-12 main-column order-1 order-lg-2'>
                            {token
                              ? autoBetPlaced
                                ? (
                                  <button
                                    className='w-100 common-btn game-play-button'
                                    onClick={cancelAutoBetHandler}
                                  >
                                    {t('labels.stopAutoBet')}
                                    {/* Cancel ({autoBetCounter} Bet(s)) */}
                                  </button>
                                )
                                : (
                                  <button
                                    disabled={betLock || !betAmount}
                                    className='w-100 common-btn game-play-button'
                                    onClick={handleAutoBetPlace}
                                  >
                                    {t('labels.startAutoBet')}
                                  </button>
                                )
                              : <button type='button' className='w-100 common-btn game-play-button' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('labels.play')}</button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className='game-box'>
                  <div className='row mx-0 gx-0 h-100'>
                    <div className='col-auto col-md-12 roulette-game-bg'>
                      <div className='row align-items-center h-100 mx-0 gx-0 gx-lg-0'>
                        <div className='col-12 col-md text-center order-lg-2 order-xl-1'>
                          <div className={`roullete-result-box mx-auto ${showWin ? rouletteNumberColor(placedBetData?.winningNumber) : ''}`}>
                            {showWin ? placedBetData?.winningNumber : ''}
                          </div>
                        </div>
                        <div className={`${betLock ? 'roulette-show' : ''} col-auto col-lg-12 col-xl-auto order-lg-1 order-xl-2 text-center align-self-center roulette-pixi-box d-lg-grid mx-auto`}>
                          <div id='pixi-roulette-game' className='roulette-pixi-container ratio ratio-1x1' />
                        </div>
                        <div className='col-12 col-md text-center order-lg-2 order-xl-3'>
                          <div className='text-center align-self-md-center roulette-result-store d-block d-lg-flex d-xl-block flex-wrap justify-content-center d-lg-block'>
                            {
                              recentWinning.length > 0 && recentWinning?.map(bet => (
                                <div key={bet.id} className={`${rouletteNumberColor(bet?.winningNumber)} roulette-result-store-item mx-auto rounded-circle`}>
                                  {bet.winningNumber}
                                </div>
                              ))
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className='col col-md-12'>
                      <RouletteTable
                        isReadOnly={false}
                        betAmount={betAmount}
                        setAmountLock={setAmountLock}
                        rouletteGameSetting={rouletteGameSetting}
                        betDetailsMap={betDetailsMap}
                        setBetDetailsMap={setBetDetailsMap}
                        selectedChip={selectedChip}
                        amountLock={amountLock}
                        setBetDetailsUndoSequence={setBetDetailsUndoSequence}
                        auth={!!user}
                        autoBet={autoBet}
                      />
                    </div>
                  </div>
                  <div className='roulette-btn-box'>
                    <button type='button' className='btn text-btn' disabled={betDetailsUndoSequence.length === 0} onClick={handleUndoLastChip}>
                      <UndoIcon />
                      <span className='text fw-bold mt-2 ms-1'>{t('labels.undo')}</span>
                    </button>
                    <button type='button' className='btn text-btn' onClick={handleClearBets}>
                      <span className='text fw-bold mt-1 me-1'>{t('labels.clear')}</span>
                      <ClearIcon />
                    </button>
                  </div>
                </div>
              </div>

              <div className='footer-controllers-box'>
                <div className='grp-btn-box'>
                  <div className='dropdown'>
                    <button type='button' className='btn text-btn' id='settingButton' data-bs-toggle='dropdown' aria-expanded='false' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.setting')}>
                      <SettingIcon />
                    </button>
                    <ul className='dropdown-menu' aria-labelledby='settingButton'>
                      <li>
                        <div className='dropdown-item py-2 d-flex'>
                          <VolumeIcon />
                          <input
                            type='range'
                            className='volume-bar align-self-center'
                            min={0}
                            max={1}
                            step={0.1}
                            value={`${gameWiseSounds.roulette}`}
                            onChange={(e) => {
                              onGameVolumeChange(e?.target?.value)
                              // Howler.volume(e?.target?.value)
                            }}
                          />
                        </div>
                      </li>
                      <li>
                        <a onClick={handleToggleInstantBet} className={`dropdown-item ${isInstantBetEnable ? 'active' : ''}`}>
                          <span className='icon'>
                            <BoltIcon />
                          </span>
                          <span className='text'>{t('gameFooter.settingMenuList.instantBet')}</span>
                        </a>
                      </li>
                      <li>
                        <a onClick={handleToggleAnimation} className={`dropdown-item ${isAnimationEnable ? 'active' : ''}`}>
                          <span className='icon'>
                            <AnimationIcon />
                          </span>
                          <span className='text'>{t('gameFooter.settingMenuList.animation')}</span>
                        </a>
                      </li>
                      {/* <li>
                      <a className='dropdown-item' data-bs-toggle='modal' data-bs-target='#maxBetModal'>
                        <span className='icon'>
                          <FireIcon />
                        </span>
                        <span className='text'>Max Bet</span>
                      </a>
                    </li> */}
                      <li>
                        <a href='#' className='dropdown-item' data-bs-toggle='modal' data-bs-target='#gameInfoModal'>
                          <span className='icon'>
                            <GameIcon />
                          </span>
                          <span className='text'>{t('gameFooter.settingMenuList.gameInfo')}</span>
                        </a>
                      </li>
                      {/* <li>
                      <a href='#' className='dropdown-item' data-bs-toggle='modal' data-bs-target='#hotkeysModal'>
                        <span className='icon'>
                          <KeyboardIcon />
                        </span>
                        <span className='text'>Hotkeys</span>
                      </a>
                    </li> */}
                    </ul>
                  </div>
                  <button type='button' className='btn text-btn d-none d-md-block' onClick={() => setIsTheatreMode(prev => !prev)} data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.theater')}>
                    {isTheatreMode ? <MaximizeIcon /> : <MinimizeIcon />}
                  </button>
                  <button
                    type='button'
                    className='btn text-btn'
                    data-bs-toggle='modal'
                    data-bs-target='#liveStatsModal'
                    data-placement='top'
                    data-toggle='tooltip'
                    title={t('gameFooter.titles.liveStats')}
                    onClick={() => handleLiveStatsVisibilityChange(true)}
                  >
                    <GraphIcon />
                  </button>
                  <button type='button' className='btn text-btn' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.favs')} onClick={favoriteGameHandler}>
                    {isCurrentGameFav ? <StarFillIcon /> : <StarIcon />}
                  </button>
                </div>
                <div className='logo-box'>
                  <img src='/assets/images/logo/logo.svg' className='img-fluid d-block mx-auto' alt='Brand Logo' />
                </div>
                <div className='btn-box'>
                  <button type='button' className='btn text-btn' data-bs-toggle='modal' data-bs-target='#fairnessModal'>{t('gameFooter.fairness')}</button>
                </div>
              </div>
            </div>
            <AboutCurrentGame currentGame='Roulette' />
            <div className='game-bet-list-mobile'>
              <HighlightedBetsSection />
            </div>
          </div>
        </section>
      </main>
      {/* GAME INFO MODAL START */}
      <GamePopup id='gameInfoModal' title={t('gameFooter.settingMenuList.gameInfo')}>
        <GameRuleContent game='roulette' />
      </GamePopup>
      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('gameFooter.fairness')}>
        <FairnessContent
          currentClientSeed={currentClientSeed || ''}
          setCurrentClientSeed={setCurrentClientSeed}
          lastMyBet={myRouletteBetsData && myRouletteBetsData.rows[0]}
          nextServerSeedHash={placedBetData?.nextServerSeedHash}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Roulette'
          generateClientSeed={() => { }}
        />
      </GamePopup>
    </>
  )
}

export default RouletteGame
