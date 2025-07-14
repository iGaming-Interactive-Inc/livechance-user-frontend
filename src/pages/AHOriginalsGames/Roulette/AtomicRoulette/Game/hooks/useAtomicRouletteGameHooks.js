import React, { useEffect, useMemo, useState } from 'react'
import { v4 as uuid } from 'uuid'
import { usePrevious } from 'react-use'
import { plus, minus, divide } from 'number-precision'
import { useTranslation } from 'react-i18next'
import { useToasts } from 'react-toast-notifications'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useHistory } from 'react-router-dom'

import { ROULETTE_BET_TYPES } from '../constants'
import soundManagerHook, { playPlaceChipSound, stopStartBetSound } from './soundManagerHook'

import { app } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/appPixi'
import { DEFAULT_GAME_ID, IS_MP4_STREAM, MP4_LINK, ROUTE_PATHS } from '../../../../../../utils/constants'
import { generateString, increaseByPercent, showChipsInFormat } from '../../../../../../utils/helper'
import { startLoadingAssets } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/assetsLoad'
import useAsyncState from '../../../../../../Hooks/useAsyncState'
import { initialStateBetDetailsMap, updateInitialBetWithDefault, manipulateBetDetailsMapForHostBets, makeBetDetailsMapForHostBetsCompletionEnd } from '../game-helpers'
import atomicRouletteSocketNameSpace from '../../../../../../socket-resources/hooks/useAtomicRouletteSocketNameSpace'
import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { userLogin } from '../../../../../../redux-store/redux/thunk/Auth/Auth'
import { setBetLockTrue, setBetLockFalse, setCurrentRouletteRound, setAtomicRouletteRoundResults, resetNetProfitLoss } from '../../../../../../redux-store/redux-slices/Games/atomicRouletteGame'
import { getRoundTopWins, getUserTopBets, placedBetAtomicRouletteGame } from '../../../../../../redux-store/redux/thunk/Games/atomicRouletteGame'

import { pixiStartRoulette, pixiStopRoulette } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/bridge'
import { getHostId, getLiveStreamingId } from '../../../../../../utils/common-functions'

const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50
const gameName = 'atomic-roulette'

const initialAutoBetConditions = {
  stopOnProfit: '0.000000',
  stopOnLoss: '0.0000000',
  onWin: 0,
  onLoss: 0
}

// const initialIncrementCondition = {
//   onWinEnable: false,
//   onLossEnable: false
// }

const useAtomicRouletteGameHooks = () => {
  const { search } = useLocation()
  const { t } = useTranslation('rouletteGame')
  const dispatch = useDispatch()
  const { addToast } = useToasts()
  const isLoggedIn = !!getAuthToken()
  const history = useHistory()
  let disableHalf = true
  let disableDouble = true

  const isThisMp4Stream = window.sessionStorage.getItem(IS_MP4_STREAM)
  const mp4Link = window.sessionStorage.getItem(MP4_LINK)

  const chips = useMemo(() => [1, 10, 100, 1000, 10000], [])
  const defaultGameSettings = JSON.parse(window.sessionStorage.getItem('DEFAULT_GAME_SETTING'))

  const operatorId = new URLSearchParams(search).get('operator')
  const playerToken = new URLSearchParams(search).get('token')
  const currencyCode = new URLSearchParams(search).get('currency')

  const { selectedWallet, user } = useSelector((state) => state.user)
  const { systemGameData, clientSeed, gameWiseSounds } = useSelector((state) => state.gameSetting)
  const { betLock, recentRoundResults, placedBetData, showWin, netProfitLoss, myRouletteBetsData } = useSelector((state) => state.atomicRouletteGame)
  const { allCustomGames } = useSelector(state => state.games)

  const displayResult = recentRoundResults.slice(-4)

  const hostId = getHostId()
  const meetingId = getLiveStreamingId()

  const [betDetails, setBetDetails] = useAsyncState([])
  const [betDetailsMap, setBetDetailsMap] = useAsyncState(initialStateBetDetailsMap)
  const [playerWins, setPlayerWins] = useState({ win: false, winningAmount: 0 })
  const [hostWins, setHostWins] = useState({ win: false, winningAmount: 0 })

  const [autoBetCounter, setAutoBetCounter] = useAsyncState(0)

  const [currentWallet, setCurrentWallet] = useState(null)
  const [betAmount, setBetAmount] = useAsyncState('0.00')
  const [selectedChip, setSelectedChip] = useState(1) // 1 10 100 1000
  const [betDetailsUndoSequence, setBetDetailsUndoSequence] = useState([])
  const [amountLock, setAmountLock] = useState(false)
  const [, setBetAmountError] = useState('')
  const [rouletteGameSetting, setRouletteGameSetting] = useState(null)
  const [autoBet, setAutoBet] = useState(false)
  const [autoBetPlaced, setAutoBetPlaced] = useState(false)
  // eslint-disable-next-line
  const [autoBetConditions, setAutoBetConditions] = useState(initialAutoBetConditions)
  const [isPixiAssetsLoaded, setIsPixiAssetsLoaded] = useState(false)

  const [currentClientSeed, setCurrentClientSeed] = useState('')
  const [newPlacedBetData, setNewPlacedBetData] = useState(null)
  const [autoBetStart, setAutoBetStart] = useState(0)
  const [isGameRunning, setIsGameRunning] = useState(false)
  const [hostBoard, setHostBoard] = useState(true)
  const prevBetAmount = usePrevious(betAmount)

  const [atomicRouletteRoundStartedData, setAtomicRouletteRoundStartedData] = useState(null)
  const [atomicRouletteRoundWaitingTimerData, setAtomicRouletteRoundWaitingTimerData] = useState()
  const [atomicRouletteRoundResultData, setAtomicRouletteRoundResultData] = useState(null)
  const [atomicRouletteRoundStoppedData, setAtomicRouletteRoundStoppedData] = useState(null)
  const [atomicRoulettePlacedBetsData, setAtomicRoulettePlacedBetsData] = useState(null)
  const [atomicRouletteHostsPlacedBetsData, setAtomicRouletteHostsPlacedBetsData] = useState(null)
  const [atomicRouletteCurrentHostPlacedBetsData, setAtomicRouletteCurrentHostPlacedBetsData] = useState(null)
  const [atomicRouletteHostEndedStreamData, setAtomicRouletteHostEndedStreamData] = useState(false)

  const {
    atomicRouletteRoundStarted, atomicRouletteWaitingTimer,
    atomicRouletteRoundResult, atomicRouletteRoundStopped,
    atomicRoulettePlacedBets, atomicRouletteHostPlacedBets,
    atomicRouletteCurrentHostPlacedBets, atomicRouletteHostEndedStream
  } = atomicRouletteSocketNameSpace({ hostId })
  const { setVolume } = soundManagerHook()

  const loadPixiDiv = document.getElementById('pixi-roulette-game')
  const generateRandomClientSeed = () => setCurrentClientSeed(generateString(16))

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID.ATOMIC_ROULETTE, [allCustomGames?.length])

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

  const getTopWins = () => {
    dispatch(getRoundTopWins({ meetingId: meetingId }))
  }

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
      if (roundResult?.winningNumber) setNewPlacedBetData(roundResult.winningNumber)
    }, 500)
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

  const chipElement = useMemo(() => chips.map(ele => (
    <button key={uuid()} disabled={!user || parseFloat(rouletteGameSetting?.maxBetData || 0) < ele || parseFloat(betAmount) + ele > parseFloat(rouletteGameSetting?.maxBetData || 0)} className={`chips-coin border-0 game-control-slide-coin ${ele <= 9 ? '' : ele <= 99 ? 'chips-10k' : 'chips-100k'} ${ele === selectedChip ? 'active' : ''}`} onClick={(e) => setSelectedChip(ele)}>
      {showChipsInFormat(ele)}
    </button>
  )), [chips, setSelectedChip, selectedChip, betAmount, rouletteGameSetting?.maxBetData, user])

  const getPercent = (total, partial) => ((total - partial) * 100) / partial

  const givePerfectPercentToIncrease = (currentBetAmount, winLossIncreasePercentage, rouletteGameSetting, totalGameAmount) => {
    if ((currentBetAmount === rouletteGameSetting.maxBetData && winLossIncreasePercentage <= 0) || (currentBetAmount === rouletteGameSetting.minBetData && winLossIncreasePercentage > 0)) {
      return winLossIncreasePercentage
    }

    return getPercent(totalGameAmount, betAmount)
  }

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

  useEffect(() => {
    if (loadPixiDiv) {
      loadPixiDiv.appendChild(app.view)
      startLoadingAssets(setIsPixiAssetsLoaded)
      return () => stopStartBetSound()
    }
  }, [loadPixiDiv])

  useEffect(() => {
    if (+betAmount || (!(+betAmount) && !!(+prevBetAmount))) playPlaceChipSound()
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
              addToast('Stop On Profit Hit', { appearance: 'success' })
            } else if (autoBetPlaced && +autoBetConditions?.stopOnLoss && netProfitLoss < 0 && (netProfitLoss * -1) >= +autoBetConditions?.stopOnLoss) {
              setAutoBetCounter(0)
              setAutoBetPlaced(false)
              setAutoBetStart(0)
              setIsGameRunning(false)
              dispatch(resetNetProfitLoss())
              addToast('Stop On Loss Hit', { appearance: 'success' })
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
        betType: ROULETTE_BET_TYPES[+(betDetail.split('_')[0])],
        betNumber: +(betDetail.split('_')[1]),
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
      const lastUnderscoreIndex = betDetail.lastIndexOf('_')
      return {
        betType: betDetail.substring(0, lastUnderscoreIndex),
        betNumber: betDetail.substring(lastUnderscoreIndex + 1),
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
      if (newBetAmount > rouletteGameSetting?.maxBetData && newBetAmount < currentWallet?.amount) {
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
        addToast('Please provide Bet amount', { appearance: 'error' })
        setBetAmountError('Please provide Bet amount')
      } else if (realBetAmount < 0) {
        addToast('Please provide valid Bet amount', { appearance: 'error' })
        setBetAmountError('Please provide valid Bet amount')
      }
      if (realBetAmount > currentWallet?.amount) {
        addToast('Insufficient balance', { appearance: 'error' })
        setBetAmountError('Insufficient balance')
      } else {
        if (realBetAmount > rouletteGameSetting?.maxBetData) {
          addToast(`Max bet amount of ${rouletteGameSetting?.maxBetData} limit exceeded`, { appearance: 'error' })
          setBetAmountError(`Max bet amount of ${rouletteGameSetting?.maxBetData} limit exceeded`)
        } else if (realBetAmount < rouletteGameSetting?.minBetData) {
          addToast(`Min bet amount of ${rouletteGameSetting?.minBetData} reached`, { appearance: 'error' })
          setBetAmountError(`Min bet amount of ${rouletteGameSetting?.minBetData} reached`)
        } else {
          const payload = {
            betDetails: newBetDetail || betDetails,
            clientSeed,
            currencyId: selectedWallet?.currency?.id,
            hostId: hostId,
            meetingId: meetingId
          }
          const isAutoBet = false
          try {
            const res = await dispatch(placedBetAtomicRouletteGame({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet }))
            if (res?.payload?.result) {
              setIsGameRunning(true)
              if (autoBetStart && autoBetStart === MAX_AUTO_BET_LIMIT_WITHOUT_INPUT - 1) addToast(`Auto Bet Stopped, Due to Limit ${MAX_AUTO_BET_LIMIT_WITHOUT_INPUT} Achieved`, { appearance: 'error' })
            }
          } catch (e) {
            stopStartBetSound()
          }
        }
      }
    } else {
      addToast('Game Assets Not Loaded! Please reload the website', { appearance: 'error' })
    }
  }

  const handleTabChange = (isAutoBet) => {
    setAutoBet(isAutoBet)
    setSelectedChip(chips[0])
  }

  const handleClearBets = (e) => {
    setBetDetailsMap(initialStateBetDetailsMap)
    setBetDetailsUndoSequence([])
    setBetAmountError('')
  }

  useEffect(() => {
    if (isPixiAssetsLoaded) setVolume(gameWiseSounds.roulette)
  }, [isPixiAssetsLoaded])

  useEffect(() => {
    const handleRoundStarted = ({ data }) => {
      setAtomicRouletteRoundStartedData(data)
    }

    const handleRoundStopped = ({ data }) => {
      setAtomicRouletteRoundStoppedData(data)
    }
    const handleRoundWaitingTime = ({ data }) => {
      setAtomicRouletteRoundWaitingTimerData(data)
    }
    const handleRoundResult = ({ data }) => {
      setAtomicRouletteRoundResultData(data)
      setTimeout(() => {
        dispatch(setAtomicRouletteRoundResults(data))
      }, 4000)
    }

    const handlePlacedBets = ({ data }) => {
      setAtomicRoulettePlacedBetsData(data)
      dispatch(setCurrentRouletteRound(data?.bets))
    }

    const handleHostsPlacedBets = ({ data }) => {
      setAtomicRouletteHostsPlacedBetsData(data)
    }
    const handleGetCurrentHostsPlacedBets = ({ data }) => {
      setAtomicRouletteCurrentHostPlacedBetsData(data)
    }

    const handleHostEndedStream = ({ data }) => {
      if (data) {
        setAtomicRouletteHostEndedStreamData(true)
      }
    }

    if (isLoggedIn) {
      const clearRoundStarted = atomicRouletteRoundStarted(handleRoundStarted)
      const clearRoundWaitingTimer = atomicRouletteWaitingTimer(handleRoundWaitingTime)
      const clearRoundResult = atomicRouletteRoundResult(handleRoundResult)
      const clearRoundStopped = atomicRouletteRoundStopped(handleRoundStopped)
      const clearPlacedBets = atomicRoulettePlacedBets(handlePlacedBets)
      const clearHostsPlacedBets = atomicRouletteHostPlacedBets(handleHostsPlacedBets)
      const clearCurrentHostPlacedBets = atomicRouletteCurrentHostPlacedBets(handleGetCurrentHostsPlacedBets)
      const clearHostEndedStream = atomicRouletteHostEndedStream(handleHostEndedStream)

      return () => {
        clearRoundStarted()
        clearRoundWaitingTimer()
        clearRoundResult()
        clearRoundStopped()
        clearPlacedBets()
        clearHostsPlacedBets()
        clearCurrentHostPlacedBets()
        clearHostEndedStream()
      }
    }
  }, [isLoggedIn])

  useEffect(() => {
    if (atomicRouletteRoundWaitingTimerData?.betHold === false) {
      dispatch(setBetLockFalse())
    }
    if (atomicRouletteRoundWaitingTimerData?.seconds === 20) {
      getTopWins()
      dispatch(getUserTopBets({
        limit: 10,
        offset: 0,
        meetingId: meetingId,
        type: 'HUGE_WIN'
      }))
    }
    if (atomicRouletteRoundWaitingTimerData?.betHold && atomicRouletteRoundWaitingTimerData?.seconds === 4) {
      dispatch(setBetLockTrue())
      if (betAmount >= rouletteGameSetting?.minBetData && betAmount <= rouletteGameSetting?.maxBetData) {
        handleBetPlace()
        if (!autoBet) {
          setTimeout(() => {
            handleClearBets()
          }, 9000)
        }
      }
    }
  }, [atomicRouletteRoundWaitingTimerData])

  useEffect(() => {
    if (atomicRouletteRoundStartedData) {
      dispatch(setBetLockFalse())
      setAtomicRouletteRoundStoppedData(null)
    }
  }, [atomicRouletteRoundStartedData])

  useEffect(() => {
    if (atomicRouletteRoundStoppedData) {
      if (atomicRouletteRoundResultData?.winningNumber) {
        pixiStartRoulette()
        setTimeout(() => {
          pixiStopRoulette(
            atomicRouletteRoundResultData?.winningNumber,
            () => onBallStoppedAfterSpin(atomicRouletteRoundResultData))
        }, 1000)
        setAtomicRouletteRoundWaitingTimerData(null)
        setAtomicRouletteRoundStartedData(null)
        setAtomicRouletteCurrentHostPlacedBetsData(null)
      }
      setAtomicRouletteRoundResultData(null)
      if (autoBet) {
        const removeHostBets = makeBetDetailsMapForHostBetsCompletionEnd(betDetailsMap, atomicRouletteCurrentHostPlacedBetsData?.data)
        setBetDetailsMap(removeHostBets)
      }
    }
  }, [atomicRouletteRoundStopped, atomicRouletteRoundResultData?.winningNumber])

  useEffect(() => {
    if (defaultGameSettings && Object.values(betDetailsMap).every(bet => bet.chips === 0 && bet.amount === 0)) {
      if (Number(defaultGameSettings?.defaultBetAmount) < Number(currentWallet?.amount)) {
        const setDefaultBets = updateInitialBetWithDefault(defaultGameSettings, betDetailsMap)
        setBetAmount(defaultGameSettings?.defaultBetAmount)
        setBetDetailsMap(setDefaultBets)
      }
      setBetDetails([{
        amount: defaultGameSettings?.defaultBetAmount,
        betNumber: defaultGameSettings?.defaultBetColumn?.betNumber,
        betType: defaultGameSettings?.defaultBetColumn?.value
      }])
    }
  }, [betDetailsMap, currentWallet])

  useEffect(() => {
    if (atomicRouletteCurrentHostPlacedBetsData?.data.length > 0) {
      const newBetMapWithHostBets = manipulateBetDetailsMapForHostBets(betDetailsMap, atomicRouletteCurrentHostPlacedBetsData?.data)
      setBetDetailsMap(newBetMapWithHostBets)
    }
  }, [atomicRouletteCurrentHostPlacedBetsData])

  useEffect(() => {
    if (atomicRoulettePlacedBetsData?.bets && atomicRoulettePlacedBetsData?.bets.length > 0) {
      const result = atomicRoulettePlacedBetsData?.bets.find(item => item.actioneeId === user?.id)
      if (result?.winningAmount) {
        setTimeout(() => {
          setPlayerWins({
            win: result?.winningAmount > 0,
            winningAmount: result?.winningAmount
          })
        }, 4000)

        setTimeout(() => {
          setPlayerWins({
            win: false,
            winningAmount: 0
          })
        }, 6000)
      }
    }
  }, [atomicRoulettePlacedBetsData])

  useEffect(() => {
    if (atomicRouletteHostsPlacedBetsData?.hostBets && atomicRouletteHostsPlacedBetsData?.hostBets.length > 0) {
      const hostResult = atomicRouletteHostsPlacedBetsData?.hostBets.find(item => item.actioneeId === hostId)
      if (hostResult?.winningAmount) {
        setTimeout(() => {
          setHostWins({
            win: hostResult?.winningAmount > 0,
            winningAmount: hostResult?.winningAmount
          })
        }, 4000)
        setTimeout(() => {
          setHostWins({
            win: false,
            winningAmount: 0
          })
        }, 6000)
      }
    }
  }, [atomicRouletteHostsPlacedBetsData])

  useEffect(() => {
    getTopWins()
    dispatch(getUserTopBets({
      limit: 10,
      offset: 0,
      meetingId: meetingId,
      type: 'HUGE_WIN'
    }))
  }, [])

  return {
    t,
    isGameRunning,
    handleTabChange,
    chipElement,
    selectedWallet,
    betAmount,
    handleBetAmountChange,
    handleHalfBetAmount,
    handleDoubleBetAmount,
    disableHalf,
    disableDouble,
    showWin,
    placedBetData,
    betLock,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    user,
    autoBet,
    currentClientSeed,
    setCurrentClientSeed,
    myRouletteBetsData,
    dispatch,
    addToast,
    handleClearBets,
    handleUndoLastChip,
    betDetails,
    handleBetPlace,
    hostBoard,
    setHostBoard,
    displayResult,
    handleSetBetDetails,
    playerWins,
    hostWins,
    isThisMp4Stream,
    mp4Link,
    atomicRouletteHostEndedStreamData
  }
}

export default useAtomicRouletteGameHooks
