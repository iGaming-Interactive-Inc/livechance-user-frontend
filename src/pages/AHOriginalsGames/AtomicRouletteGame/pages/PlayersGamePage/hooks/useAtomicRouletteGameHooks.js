import { Timer as EasyTimer } from 'easytimer.js'
import { Howler } from 'howler'
import { minus, plus } from 'number-precision'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../../../../../utils/constants'
import { copyToClipboard, generateString, increaseByPercent } from '../../../../../../utils/helper'
import {
  initialStateBetDetailsMap, makeBetDetailsMapForHostBetsCompletionEnd,
  manipulateBetDetailsMapForHostBets, recentBetMapDetails,
  removeWinningNumberFromBetDetailsMap, ROULETTE_BET_TYPES
  // updateInitialBetWithDefault
} from '../../../game-helper'
import soundManagerHook, { stopStartBetSound } from '../../../game-helper/soundManagerHook'
import { getHostId, getLiveStreamingId } from '../../../utils/common-functions'
import { MAX_AUTO_BET_LIMIT_WITHOUT_INPUT } from '../../../utils/constants'
import {
  getMp4Setting,
  getNumberOfFreeSpins,
  setIsThisFirstStream,
  setNumberOfFreeSpins
  // getDefaultBetDetailsForPlayers,  setDefaultBetDetailsForPlayers
} from '../../../utils/sessionStorage'

import { resetNetProfitLoss, resetRouletteRoundDetails, resetGameRoundState, setActiveGameId, setAtomicRouletteRoundResults, setBetLockFalse, setBetLockTrue, setCurrentRouletteRound, setLikedStream } from '../../../redux/slices/atomicRouletteGame.slice'
import { checkIfUserLikedStream, getAtomicRouletteLastRoundsDetails, getRoundTopWins, getStreamStateByMeetingId, getUserTopBets, likeDislikeStream, placedBetAtomicRouletteGame } from '../../../redux/thunk/atomicRouletteGame'
import { setNewSeed } from '../../../../../../redux-store/redux-slices/gameSetting'

import { app } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/appPixi'
import { startLoadingAssets } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/assetsLoad'
import { pixiStartRoulette, pixiStopRoulette } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/bridge'

import { useToast } from '../../../../../../components/CustomAddToast'
import useAsyncState from '../../../../../../Hooks/useAsyncState'
import { useUtcTime } from '../../../game-helper/useUtcTime'
import atomicRouletteSocketNameSpace from '../../../socket-resources/useAtomicRouletteSocketNameSpace'
import useBetBehindSocketNameSpace from '../../../socket-resources/useBetBehindSocketNameSpace'
import { betBehindGetSession } from '../../../redux/thunk/betBehind'
import { setCasinoGame } from '../../../redux/slices/betBehind.slice'
import { setUpdateSystemMyBet } from '../../../../../../redux-store/redux-slices/games'
import { setShowSideNav } from '../../../../../../redux-store/redux-slices/settings'
import { setGuestWalletBalance } from '../../../../../../embed/redux/embed.slice'
import PostMessageBridge from '../../../../../../embed/utils/postMessageBridge'
import { resolveGuestBets, calculateTotalBet } from '../../../../../../embed/utils/guestBetResolver'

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

const useAtomicRouletteGameHooks = ({ propMeetingId } = {}) => {
  // const timer = new EasyTimer()

  const { t } = useTranslation('rouletteGame')

  const { state } = useLocation()

  const dispatch = useDispatch()
  const { addToast } = useToast()
  const isLoggedIn = !!getAuthToken()
  const { isGuestMode, guestWalletBalance } = useSelector(state => state?.embed)
  const canViewStream = isLoggedIn || isGuestMode
  const guestBetRef = useRef(null)
  const history = useHistory()

  useEffect(() => {
    dispatch(setShowSideNav(false))
  }, [])

  let disableHalf = true
  let disableDouble = true
  let disableTriple = true

  const mp4Setting = getMp4Setting()

  // const chips = useMemo(() => [1, 10, 100, 1000, 10000], [])
  // const defaultGameSettings = getDefaultBetDetailsForPlayers()

  // const [currentDefaultBet, setCurrentDefaultBet] = useState(defaultGameSettings?.defaultBet)
  // const [currentDefaultBetAmount, setCurrentDefaultBetAmount] = useState(defaultGameSettings?.defaultBetAmount)

  const { selectedWallet, user } = useSelector((state) => state.user)
  const { systemGameData, clientSeed, gameWiseSounds } = useSelector((state) => state.gameSetting)
  const {
    activeGameId,
    betLock, recentRoundResults,
    netProfitLoss,
    // placedBetData, showWin,    myRouletteBetsData,
    likedStream, atomicRouletteTopWins,
    streamProfile
  } = useSelector((state) => state.atomicRouletteGame)

  const displayResult = recentRoundResults.slice(-3).reverse()
  const showOlderWins = recentRoundResults.length > 3 ? recentRoundResults.slice(-9, -3).reverse() : []

  const selectedWalletReference = useRef(selectedWallet)

  const hostId = getHostId(streamProfile?.user?.id)
  const meetingId = propMeetingId || getLiveStreamingId(streamProfile?.stream?.meetingId)

  const [isHydrating, setIsHydrating] = useState(!streamProfile)

  useEffect(() => {
    if (streamProfile) {
      if (streamProfile?.stream?.activeCasinoGameCode) {
        dispatch(setCasinoGame({
          gameCode: streamProfile.stream.activeCasinoGameCode,
          provider: streamProfile.stream.activeCasinoProvider || 'tequity'
        }))
      }
      setIsHydrating(false)
      return
    }
    const hydrationMeetingId = propMeetingId || getLiveStreamingId()
    if (!hydrationMeetingId) {
      setIsHydrating(false)
      return
    }
    dispatch(getStreamStateByMeetingId(hydrationMeetingId))
      .unwrap()
      .then((data) => {
        if (data?.stream?.activeGameId) {
          dispatch(getAtomicRouletteLastRoundsDetails({ meetingId: hydrationMeetingId }))
        }
        if (data?.stream?.activeCasinoGameCode) {
          dispatch(setCasinoGame({
            gameCode: data.stream.activeCasinoGameCode,
            provider: data.stream.activeCasinoProvider || 'tequity'
          }))
        }
        setIsHydrating(false)
      })
      .catch(() => {
        setIsHydrating(false)
      })
  }, [])

  // const linkForUsers = `casino/game/atomic-roulette/join-stream/${hostId}/${meetingId}`

  const linkForUsers = `${window.location.origin}/invite/${user?.referralCode || user?.userName}/${state?.hostName}`

  const [betDetails, setBetDetails] = useAsyncState([])
  const [betDetailsMap, setBetDetailsMap] = useAsyncState(initialStateBetDetailsMap)
  const [autoBetCounter, setAutoBetCounter] = useAsyncState(0)
  const [betAmount, setBetAmount] = useAsyncState('0.00')
  const [playerWins, setPlayerWins] = useState({ win: false, winningAmount: 0 })
  const [hostWins, setHostWins] = useState({ win: false, winningAmount: 0 })
  const [currentWallet, setCurrentWallet] = useState(null)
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
  // const [hostBoard, setHostBoard] = useState(true)
  const [showFairnessModal, setShowFairnessModal] = useState(false)
  const [muted, setMuted] = useState(false)
  const isPreviousBetClean = useRef(true)
  const isRoundActiveRef = useRef(false)
  const pendingTimersRef = useRef([])
  const [isDeselecting, setIsDeselecting] = useState(false)
  const [likeDislike, setLikeDislike] = useState(likedStream)
  const [redirectToLobbyPageTimer, setRedirectToLobbyPageTimer] = useState(10)
  const [numberOfBets, setNumberOfBets] = useState(0)
  const [recentRoundBets, setRecentRoundBets] = useState({ betDetails: [], betDetailsMap: {} })
  const [roundResult, setRoundResult] = useState(null)
  const [kickedOut, setKickedOut] = useState(false)

  const [atomicRouletteRoundStartedData, setAtomicRouletteRoundStartedData] = useState(null)
  const [atomicRouletteRoundWaitingTimerData, setAtomicRouletteRoundWaitingTimerData] = useState()
  const [atomicRouletteRoundResultData, setAtomicRouletteRoundResultData] = useState(null)
  const [atomicRouletteRoundStoppedData, setAtomicRouletteRoundStoppedData] = useState(null)
  const [atomicRoulettePlacedBetsData, setAtomicRoulettePlacedBetsData] = useState(null)
  const [atomicRouletteHostsPlacedBetsData, setAtomicRouletteHostsPlacedBetsData] = useState(null)
  const [atomicRouletteCurrentHostPlacedBetsData, setAtomicRouletteCurrentHostPlacedBetsData] = useState(null)
  const [atomicRouletteHostEndedStreamData, setAtomicRouletteHostEndedStreamData] = useState(false)
  const [activeTab, setActiveTab] = useState('Wins')
  const [showProvableFair, setShowProvableFair] = useState(false)
  const [selectedRoundSeeds, setSelectedRoundSeeds] = useState()
  const [provableFairResult, setProvableFairResult] = useState()

  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  // const shouldShowWheel = useRef(false)

  // useEffect(() => {
  //   if (timeLeft === 25) {
  //     shouldShowWheel.current = true
  //   }
  // }, [timeLeft])

  const [currentSelectedCurrencyType, setCurrentSelectedCurrencyType] = useState(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')
  const currentCurrencyId = currentSelectedCurrencyType === 'Chips' ? '2' : '1'

  // Get filtered data depending on tab
  const getFilteredData = () => {
    const { me, wins, totalsByCurrency } = atomicRouletteTopWins || {}
    const meRows = currentSelectedCurrencyType === 'Chips' ? me?.gc?.rows : me?.sc?.rows
    const winRows = currentSelectedCurrencyType === 'Chips' ? wins?.gc?.rows : wins?.sc?.rows
    const totalsRows = totalsByCurrency?.[currentCurrencyId]

    if (activeTab === 'Me') {
      return meRows || []
    }

    if (activeTab === 'Wins') {
      return winRows || []
    }

    if (activeTab === 'Totals') {
      return totalsRows || []
    }

    return []
  }
  const filteredData = getFilteredData()

  useEffect(() => {
    if (currentWallet) setCurrentSelectedCurrencyType(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')
  }, [currentWallet])

  const {
    atomicRouletteRoundStarted, atomicRouletteWaitingTimer,
    atomicRouletteRoundResult, atomicRouletteRoundStopped,
    atomicRoulettePlacedBets, atomicRouletteHostPlacedBets,
    atomicRouletteCurrentHostPlacedBets, atomicRouletteHostStreamEnded,
    atomicRouletteGameSelected, atomicRouletteGameDeselected
  } = atomicRouletteSocketNameSpace({ meetingId: meetingId })

  // Connect to bet-behind socket whenever on a stream page — must be connected
  // BEFORE a casino game is selected, otherwise the /bet-behind/gameSelected
  // event is missed and the viewer never discovers the game
  useBetBehindSocketNameSpace({ meetingId, enabled: !!meetingId })

  // Hydrate bet-behind session on mount — fetches current casinoGame from DB
  // so late-joining viewers discover a game the streamer already selected
  useEffect(() => {
    if (meetingId) {
      dispatch(betBehindGetSession(meetingId))
    }
  }, [meetingId, dispatch])

  const { setVolume } = soundManagerHook()

  // const loadPixiDiv = document.getElementById('pixi-atomic-roulette-game')
  const [pixiContainer, setPixiContainer] = useState(null)
  const loadPixiDivRef = useCallback((el) => {
    // Receive the DOM element when it mounts/updates
    setPixiContainer(el)
  }, [])
  const generateRandomClientSeed = () => {
    const newSeed = generateString(16)
    setCurrentClientSeed(newSeed)
    dispatch(setNewSeed(newSeed))
  }

  const currentGameId = '5'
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
      disableTriple = true
    } else if (parseFloat(betAmount) > 0) {
      disableDouble = false
      disableTriple = false
    }
  }

  const toggleMute = () => {
    setMuted((prev) => {
      Howler.mute(!prev)
      return !prev
    })
  }
  const handleLikeDislike = (like) => {
    // Handle like/dislike functionality here
    const payload = {
      meetingId: meetingId,
      isLike: like
    }
    setLikeDislike(like)
    dispatch(setLikedStream())
    dispatch(likeDislikeStream({ payload, addToast }))
    dispatch(checkIfUserLikedStream({
      meetingId: meetingId,
      userId: user?.id
    }))
  }

  // const handleChangeDefaultGameSettings = () => {
  //   if (Number(defaultGameSettings?.defaultBetAmount?.value) < Number(currentWallet?.amount)) {
  //     const setDefaultBets = updateInitialBetWithDefault(defaultGameSettings, betDetailsMap)
  //     setBetAmount(defaultGameSettings?.defaultBetAmount?.value)
  //     setBetDetailsMap(setDefaultBets)
  //   }
  //   setBetDetails([{
  //     amount: Number(defaultGameSettings?.defaultBetAmount?.value),
  //     betNumber: defaultGameSettings?.defaultBet?.betNumber,
  //     betType: defaultGameSettings?.defaultBet?.value
  //   }])
  // }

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

  const onBallStoppedAfterSpin = (roundResult) => {
    setTimeout(() => {
      if (roundResult?.winningNumber) setNewPlacedBetData(roundResult.winningNumber)
    }, 500)
  }

  const handleUndoLastChip = useCallback(e => {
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
  }, [betDetailsUndoSequence, betDetailsMap, setBetDetailsMap, setBetDetailsUndoSequence])

  // const chipElement = useMemo(() => chips.map(ele => (
  //   <button key={uuid()} disabled={!user || parseFloat(rouletteGameSetting?.maxBetData || 0) < ele || parseFloat(betAmount) + ele > parseFloat(rouletteGameSetting?.maxBetData || 0)} className={`chips-coin border-0 game-control-slide-coin ${ele <= 9 ? '' : ele <= 99 ? 'chips-10k' : 'chips-100k'} ${ele === selectedChip ? 'active' : ''}`} onClick={(e) => setSelectedChip(ele)}>
  //     {showChipsInFormat(ele)}
  //   </button>
  // )), [chips, setSelectedChip, selectedChip, betAmount, rouletteGameSetting?.maxBetData, user])

  const getPercent = (total, partial) => ((total - partial) * 100) / partial

  const givePerfectPercentToIncrease = (currentBetAmount, winLossIncreasePercentage, rouletteGameSetting, totalGameAmount) => {
    if ((currentBetAmount === rouletteGameSetting.maxBetData && winLossIncreasePercentage <= 0) || (currentBetAmount === rouletteGameSetting.minBetData && winLossIncreasePercentage > 0)) {
      return winLossIncreasePercentage
    }

    return getPercent(totalGameAmount, betAmount)
  }

  // const handleSetBetDetails = e => {
  //   const currentBetDetail = e.currentTarget.getAttribute('data-bet-type')
  //   const currentChips = e.currentTarget.getAttribute('data-chips')
  //   const _chips = plus(+currentChips, selectedChip)
  //   const _amount = divide(_chips, 1)
  //   const _totalBetAmount = plus(betAmount, divide(+selectedChip, 1))
  //   if (_totalBetAmount > +rouletteGameSetting?.maxBetData) {
  //     setAmountLock(true)
  //     return
  //   }
  //   if (amountLock) {
  //     setAmountLock(false)
  //   }
  //   setBetDetailsUndoSequence(prev => {
  //     return [...prev, { currentBetDetail, undoChips: +selectedChip, undoAmount: divide(+selectedChip, 1) }]
  //   })
  //   setBetDetailsMap(prev => ({
  //     ...prev,
  //     [currentBetDetail]: {
  //       chips: _chips,
  //       amount: _amount
  //     }
  //   }))
  // }

  // Preload PIXI assets immediately on mount so bets aren't blocked
  useEffect(() => {
    startLoadingAssets(setIsPixiAssetsLoaded)
  }, [])

  useEffect(() => {
    if (!pixiContainer) return
    if (!pixiContainer.contains(app.view)) {
      pixiContainer.appendChild(app.view)
    }

    return () => {
      stopStartBetSound()
      if (pixiContainer.contains(app.view)) {
        pixiContainer.removeChild(app.view)
      }
    }
  }, [pixiContainer])

  // useEffect(() => {
  //   if (+betAmount || (!(+betAmount) && !!(+prevBetAmount))) {
  //     playPlaceChipSound()
  //   }
  // }, [betAmount])

  useEffect(() => {
    if (systemGameData && selectedWallet) {
      const currentWalletData = selectedWallet
      setCurrentWallet(currentWalletData)
      if (selectedWallet?.currencyId !== selectedWalletReference?.current?.currencyId) {
        handleClearBets()
      }
      selectedWalletReference.current = selectedWallet
    }
  }, [selectedWallet, systemGameData])

  useEffect(() => {
    if (
      systemGameData &&
      !systemGameData?.find((ele) => ele.gameId === currentGameId)
    ) {
      history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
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
        betNumber: betDetail.substring(lastUnderscoreIndex + 1) === '00' ? '37' : betDetail.substring(lastUnderscoreIndex + 1),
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
      if (newBetAmount > rouletteGameSetting?.maxBetData || newBetAmount > currentWallet?.amount) {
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
  const handleTripleBetAmount = () => {
    if (parseFloat(betAmount) > 0) {
      const newBetAmount = Math.floor(parseFloat(betAmount) * 3)
      if (newBetAmount > rouletteGameSetting?.maxBetData || newBetAmount > currentWallet?.amount) {
        disableTriple = true
      } else {
        // setBetAmount(
        //   newBetAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1')
        // )

        setBetDetailsMap(prev => {
          const newBetDetailsMap = {}
          for (const x in prev) {
            newBetDetailsMap[x] = { chips: Math.floor(prev[x].chips * 3), amount: Math.floor(prev[x].amount * 3) }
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
    setNumberOfFreeSpins(0)
    setRecentRoundBets({
      betDetails: betDetails,
      betDetailsMap: betDetailsMap
    })

    if (autoBet && numberOfBets > 0) {
      setNumberOfBets(prev => prev - 1)
    }

    // Guest mode bet placement — client-side only, no API call
    if (isGuestMode && guestWalletBalance !== null) {
      const totalBet = calculateTotalBet(betDetailsMap)
      if (totalBet <= 0) {
        addToast({ message: 'Please place chips on the table', appearance: 'error' })
        return
      }
      if (totalBet > guestWalletBalance) {
        addToast({ message: 'Insufficient balance', appearance: 'error' })
        return
      }
      // Deduct from virtual balance
      dispatch(setGuestWalletBalance(guestWalletBalance - totalBet))
      // Notify parent
      const bridge = PostMessageBridge.getInstance()
      const betDetailsArray = Object.entries(betDetailsMap)
        .filter(([, b]) => (b.amount || 0) > 0 && !b.hostBet)
        .map(([key, b]) => ({ position: key, amount: b.amount }))
      bridge.send('BET_PLACED', { totalAmount: totalBet, bets: betDetailsArray })
      // Store bet details for client-side resolution
      guestBetRef.current = { betDetailsMap: { ...betDetailsMap }, totalBet }
      setIsGameRunning(true)
      return
    }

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
            currencyId: selectedWallet?.currency?.id,
            hostId: hostId,
            meetingId: meetingId
          }
          const isAutoBet = false
          try {
            const res = await dispatch(placedBetAtomicRouletteGame({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet }))
            if (res?.payload?.result) {
              setIsGameRunning(true)
              if (autoBetStart && autoBetStart === MAX_AUTO_BET_LIMIT_WITHOUT_INPUT - 1) addToast({ message: `Auto Bet Stopped, Due to Limit ${MAX_AUTO_BET_LIMIT_WITHOUT_INPUT} Achieved`, appearance: 'error' })
            }
          } catch (e) {
            stopStartBetSound()
          }
        }
      }
    } else {
      addToast({ message: 'Slow network detected, Bets not placed.', appearance: 'error' })
    }
  }

  const handleClearBets = useCallback((e) => {
    setBetDetailsMap(prev => {
      const newBetDetailsMap = {}
      for (const x in prev) {
        newBetDetailsMap[x] = {
          chips: 0,
          amount: 0,
          hostBet: prev[x].hostBet
        }
      }
      return newBetDetailsMap
    })
    setBetDetailsUndoSequence([])
    setBetAmountError('')
  }, [setBetDetailsMap, setBetDetailsUndoSequence])

  const handleRecentRoundBets = useCallback(() => {
    if (recentRoundBets?.betDetails?.length > 0) {
      setBetDetails(recentRoundBets.betDetails)
      setBetDetailsMap(recentBetMapDetails(recentRoundBets.betDetailsMap, betDetailsMap))
    }
  }, [recentRoundBets, betDetailsMap, setBetDetails, setBetDetailsMap])

  const handleCopyCode = () => {
    const isCopySuccessful = copyToClipboard(linkForUsers)
    if (!isCopySuccessful) return addToast({ message: t('messages.copyNotSupported'), appearance: 'error' })

    addToast({ message: 'Copied!', appearance: 'success' })
    return null
  }

  const handleGoToGamesLobbyPage = () => {
    setAtomicRouletteHostEndedStreamData(false)
    history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
  }

  const handleKickedToGamesLobbyPage = () => {
    setNumberOfFreeSpins(0)
    setKickedOut(false)
    history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
  }

  const handleShowWinningNumber = (key) => {
    setBetDetailsMap(prev => {
      return Object.fromEntries(
        Object.entries(prev).map(([k, v]) => [
          k,
          {
            ...v,
            winningNumber: k === key
          }
        ])
      )
    })
  }

  const handleRemoveWinningNumber = (key) => {
    setBetDetailsMap(prev => {
      return Object.fromEntries(
        Object.entries(prev).map(([k, v]) => [
          k,
          {
            ...v,
            winningNumber: false
          }
        ])
      )
    })
  }

  // This part of useEffect is responsible to set the volume for the game
  useEffect(() => {
    if (isPixiAssetsLoaded) setVolume(gameWiseSounds.roulette)
  }, [isPixiAssetsLoaded])

  // This part of useEffect is responsible to check all the socket events and make the game work as expected
  // Socket Logic Starts Here
  useEffect(() => {
    const handleRoundStarted = ({ data }) => {
      isRoundActiveRef.current = true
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
      }, 4500)

      // Resolve guest bets client-side
      if (isGuestMode && guestBetRef.current && data?.result?.winningNumber !== undefined) {
        const { payout, won, netResult } = resolveGuestBets(
          guestBetRef.current.betDetailsMap,
          data.result.winningNumber
        )
        // Credit winnings to virtual balance
        dispatch(setGuestWalletBalance((guestWalletBalance || 0) + payout))
        // Notify parent
        const bridge = PostMessageBridge.getInstance()
        bridge.send('BET_RESULT', {
          won,
          payout,
          netResult,
          winningNumber: data.result.winningNumber,
          betAmount: guestBetRef.current.totalBet
        })
        bridge.send('BALANCE_UPDATE', {
          balance: (guestWalletBalance || 0) + payout
        })
        guestBetRef.current = null
      }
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

    if (canViewStream) {
      const clearRoundStarted = atomicRouletteRoundStarted(handleRoundStarted)
      const clearRoundWaitingTimer = atomicRouletteWaitingTimer(handleRoundWaitingTime)
      const clearRoundResult = atomicRouletteRoundResult(handleRoundResult)
      const clearRoundStopped = atomicRouletteRoundStopped(handleRoundStopped)
      const clearPlacedBets = atomicRoulettePlacedBets(handlePlacedBets)
      const clearHostsPlacedBets = atomicRouletteHostPlacedBets(handleHostsPlacedBets)
      const clearCurrentHostPlacedBets = atomicRouletteCurrentHostPlacedBets(handleGetCurrentHostsPlacedBets)
      const clearHostEndedStream = atomicRouletteHostStreamEnded(handleHostEndedStream)
      const clearGameSelected = atomicRouletteGameSelected(({ data }) => {
        if (data?.gameId) dispatch(setActiveGameId(data.gameId))
      })
      const clearGameDeselected = atomicRouletteGameDeselected(() => {
        if (!isRoundActiveRef.current) {
          // No round running — go to gallery after brief message
          setIsDeselecting(true)
          setTimeout(() => {
            setIsDeselecting(false)
            dispatch(setActiveGameId(null))
          }, 2000)
        } else {
          // Round in progress — wait for it to finish
          setIsDeselecting(true)
        }
      })

      return () => {
        clearRoundStarted()
        clearRoundWaitingTimer()
        clearRoundResult()
        clearRoundStopped()
        clearPlacedBets()
        clearHostsPlacedBets()
        clearCurrentHostPlacedBets()
        clearHostEndedStream()
        clearGameSelected()
        clearGameDeselected()
      }
    }
  }, [canViewStream])
  // Socket Logic Ends Here

  // Safety fallback: force deselect after 30s if round-stopped event never arrives
  useEffect(() => {
    if (!isDeselecting) return
    const safetyTimer = setTimeout(() => {
      setIsDeselecting(false)
      dispatch(setActiveGameId(null))
    }, 30000)
    return () => clearTimeout(safetyTimer)
  }, [isDeselecting])

  // When game is deselected, reset all game state for a clean re-entry
  useEffect(() => {
    if (activeGameId) return

    // Redux cleanup — reset round-specific state, preserving streamProfile etc.
    dispatch(resetGameRoundState())

    // Cancel any pending win-popup timers
    pendingTimersRef.current.forEach(clearTimeout)
    pendingTimersRef.current = []

    // Local state cleanup
    setBetDetailsMap(initialStateBetDetailsMap)
    setBetDetails([])
    setBetAmount('0.00')
    setAutoBet(false)
    setAutoBetPlaced(false)
    setAutoBetCounter(0)
    setAmountLock(false)
    setRoundResult(null)
    setPlayerWins({ win: false, winningAmount: 0 })
    setHostWins({ win: false, winningAmount: 0 })
    setSelectedChip(1)
    setRecentRoundBets({ betDetails: [], betDetailsMap: {} })
    setNumberOfBets(0)
    setAtomicRouletteRoundStartedData(null)
    setAtomicRouletteRoundWaitingTimerData(null)
    setAtomicRouletteRoundResultData(null)
    setAtomicRouletteRoundStoppedData(null)
    setAtomicRoulettePlacedBetsData(null)
    setAtomicRouletteHostsPlacedBetsData(null)
    setAtomicRouletteCurrentHostPlacedBetsData(null)
    isRoundActiveRef.current = false
  }, [activeGameId])

  useEffect(() => {
    if (atomicRouletteRoundWaitingTimerData?.betHold === false) {
      if (getNumberOfFreeSpins() > 0) {
        dispatch(setBetLockFalse())
      }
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
    if (atomicRouletteRoundWaitingTimerData?.betHold === true) {
      dispatch(setBetLockTrue())
      if (atomicRouletteRoundWaitingTimerData?.secondTenths === 0 && atomicRouletteRoundWaitingTimerData?.seconds === 0) {
        pixiStartRoulette()
      }
      if (atomicRouletteRoundWaitingTimerData?.seconds === 4 &&
        betAmount >= rouletteGameSetting?.minBetData &&
        betAmount <= rouletteGameSetting?.maxBetData) {
        handleBetPlace()
        if (!autoBet) {
          isPreviousBetClean.current = false
          setTimeout(() => {
            setBetDetailsMap(initialStateBetDetailsMap)
            setBetDetailsUndoSequence([])
            setBetAmountError('')
            isPreviousBetClean.current = true
          }, 12000)
        }
      }
    }

    if (getNumberOfFreeSpins() > 0) {
      setIsThisFirstStream(false)
    }
  }, [atomicRouletteRoundWaitingTimerData])

  useEffect(() => {
    if (atomicRouletteRoundStartedData) {
      if (getNumberOfFreeSpins() > 0) {
        dispatch(setBetLockFalse())
      }
      setAtomicRouletteRoundStoppedData(null)
      const numberOfFreeSpins = getNumberOfFreeSpins()
      setNumberOfFreeSpins(numberOfFreeSpins + 1)
    }
  }, [atomicRouletteRoundStartedData])

  useEffect(() => {
    if (atomicRouletteRoundStoppedData) {
      isRoundActiveRef.current = false
      if (atomicRouletteRoundResultData?.result) {
        const result = atomicRouletteRoundResultData?.result?.winningNumber
        if (result >= 0) {
          setTimeout(() => {
            pixiStopRoulette(result)
          }, 500)
          setAtomicRouletteRoundWaitingTimerData(null)
          setAtomicRouletteRoundStartedData(null)
          setAtomicRouletteCurrentHostPlacedBetsData(null)
          // If deselecting, clear game after result display finishes
          if (isDeselecting) {
            setTimeout(() => {
              setIsDeselecting(false)
              dispatch(setActiveGameId(null))
            }, 5500)
          }
        } else {
          // No valid result — if deselecting, clear after brief delay
          if (isDeselecting) {
            setTimeout(() => {
              setIsDeselecting(false)
              dispatch(setActiveGameId(null))
            }, 2000)
          }
        }
      } else {
        // No result data — if deselecting, clear after brief delay
        if (isDeselecting) {
          setTimeout(() => {
            setIsDeselecting(false)
            dispatch(setActiveGameId(null))
          }, 2000)
        }
      }
      if (autoBet) {
        const removeHostBets = makeBetDetailsMapForHostBetsCompletionEnd(betDetailsMap, atomicRouletteCurrentHostPlacedBetsData?.data)
        setBetDetailsMap(removeHostBets)
      }
    }
  }, [atomicRouletteRoundStoppedData, atomicRouletteRoundResultData?.result?.winningNumber])

  // useEffect(() => {
  //   if (defaultGameSettings && Object.values(betDetailsMap).every(bet => bet.chips === 0 && bet.amount === 0)) {
  //     handleChangeDefaultGameSettings()
  //   }
  // }, [betDetailsMap, currentWallet])

  // useEffect(() => {
  //   defaultGameSettings.defaultBet = currentDefaultBet
  //   defaultGameSettings.defaultBetAmount = currentDefaultBetAmount
  //   setDefaultBetDetailsForPlayers(defaultGameSettings)
  //   handleChangeDefaultGameSettings()
  // }, [currentDefaultBet, currentDefaultBetAmount])

  useEffect(() => {
    if (atomicRouletteCurrentHostPlacedBetsData?.data.length > 0) {
      const newBetMapWithHostBets = manipulateBetDetailsMapForHostBets(betDetailsMap, atomicRouletteCurrentHostPlacedBetsData?.data)
      setBetDetailsMap(newBetMapWithHostBets)
    } else if (!atomicRouletteCurrentHostPlacedBetsData || atomicRouletteCurrentHostPlacedBetsData?.data.length === 0) {
      const removeHostBets = makeBetDetailsMapForHostBetsCompletionEnd(betDetailsMap, atomicRouletteCurrentHostPlacedBetsData?.data)
      setBetDetailsMap(removeHostBets)
    }
  }, [atomicRouletteCurrentHostPlacedBetsData?.data])

  useEffect(() => {
    if (atomicRoulettePlacedBetsData?.bets && atomicRoulettePlacedBetsData?.bets.length > 0) {
      const roundResult = atomicRoulettePlacedBetsData?.bets.find(item => item.userId === user?.id)
      if (roundResult?.result === 'won') {
        setRoundResult({
          winningAmount: roundResult?.winningAmount,
          winningNumber: roundResult?.winningNumber,
          betAmount: roundResult?.betAmount,
          currencyId: roundResult?.currencyId
        })
        const tClear = setTimeout(() => setRoundResult(null), 4000)
        pendingTimersRef.current.push(tClear)
      }
      if (roundResult?.winningAmount) {
        const t1 = setTimeout(() => {
          setPlayerWins({
            win: roundResult?.winningAmount > 0,
            winningAmount: roundResult?.winningAmount,
            winningNumber: roundResult?.winningNumber
          })
        }, 2000)
        pendingTimersRef.current.push(t1)

        const t2 = setTimeout(() => {
          setPlayerWins({
            win: false,
            winningAmount: 0,
            winningNumber: 0
          })
        }, 4000)
        pendingTimersRef.current.push(t2)
        if (roundResult?.winningNumber || roundResult?.winningNumber === 0) {
          const winningNumber = roundResult?.winningNumber
          const key = `STRAIGHT_${winningNumber === 37 ? '00' : winningNumber}`
          const t3 = setTimeout(() => { handleShowWinningNumber(key) }, 1000)
          pendingTimersRef.current.push(t3)
          const t4 = setTimeout(() => {
            handleRemoveWinningNumber(key)
            setAtomicRouletteHostsPlacedBetsData(null)
            setAtomicRouletteRoundResultData(null)
            setRoundResult(null)
          }, 4000)
          pendingTimersRef.current.push(t4)
        }
      } else {
        // This code here is responsible for displaying the winning number on the roulette board
        // Start display Winning Number
        const result = atomicRouletteRoundResultData?.result?.winningNumber
        if (result >= 0) {
          const key = `STRAIGHT_${result === 37 ? '00' : result}`
          setTimeout(() => { handleShowWinningNumber(key) }, 1000)
          setTimeout(() => {
            handleRemoveWinningNumber(key)
            setAtomicRouletteRoundResultData(null)
            setRoundResult(null)
          }, 2000)
        }
        // End display Winning Number
      }
      if (roundResult?.winningNumber || roundResult?.winningNumber === 0) {
        dispatch(setUpdateSystemMyBet({ latestBets: [{ ...roundResult, game: { name: 'atomicRoulette' } }] }))
      }
    }
  }, [atomicRoulettePlacedBetsData])

  // This useEffect is responsible to show hosts winning bets on users board
  useEffect(() => {
    if (atomicRouletteHostsPlacedBetsData?.bets && atomicRouletteHostsPlacedBetsData?.bets.length > 0) {
      const hostResult = atomicRouletteHostsPlacedBetsData?.bets.find(item => item.actioneeId === hostId)
      if (hostResult?.winningAmount) {
        const t5 = setTimeout(() => {
          setHostWins({
            win: hostResult?.winningAmount > 0,
            winningAmount: hostResult?.winningAmount
          })
        }, 4000)
        pendingTimersRef.current.push(t5)
        const t6 = setTimeout(() => {
          setHostWins({
            win: false,
            winningAmount: 0
          })
        }, 6000)
        pendingTimersRef.current.push(t6)
      }
    }
  }, [atomicRouletteHostsPlacedBetsData])

  useEffect(() => {
    getTopWins()
    dispatch(getUserTopBets({ limit: 10, offset: 0, meetingId: meetingId, type: 'HUGE_WIN' }))
    return () => {
      dispatch(resetRouletteRoundDetails())
    }
  }, [])

  useEffect(() => {
    // Api to check if user liked the stream
    if (user?.id) {
      dispatch(checkIfUserLikedStream({
        meetingId: meetingId,
        userId: user?.id
      }))
    }
  }, [user?.id])

  useEffect(() => {
    if (atomicRouletteHostEndedStreamData) {
      const timer = new EasyTimer()
      timer.start({ countdown: true, startValues: { seconds: 10 } })
      timer.addEventListener('secondsUpdated', () => {
        setRedirectToLobbyPageTimer(timer.getTimeValues().seconds)
      })
      timer.addEventListener('targetAchieved', () => {
        setAtomicRouletteHostEndedStreamData(false)
        history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
        timer.stop()
      })
    }
  }, [atomicRouletteHostEndedStreamData])

  useEffect(() => {
    if (kickedOut) {
      const timer = new EasyTimer()
      timer.start({ countdown: true, startValues: { seconds: 10 } })
      timer.addEventListener('secondsUpdated', () => {
        setRedirectToLobbyPageTimer(timer.getTimeValues().seconds)
      })
      timer.addEventListener('targetAchieved', () => {
        setAtomicRouletteHostEndedStreamData(false)
        setNumberOfFreeSpins(0)
        history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
        timer.stop()
      })
    }
  }, [kickedOut])

  useEffect(() => {
    removeWinningNumberFromBetDetailsMap(betDetailsMap)
  }, [playerWins])

  // This useEffect is to redirect the user to lobby page if there is no meetingId or hostId in url params
  // Skip when rendered inline at /@username (propMeetingId means we're inside UserProfilePage)
  useEffect(() => {
    if (propMeetingId) return
    if (!meetingId || !hostId) {
      history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
    }
  }, [meetingId, hostId, propMeetingId])

  // useEffect(() => {
  //   if (getNumberOfFreeSpins() > 4) {
  //     setKickedOut(true)
  //   }
  // }, [getNumberOfFreeSpins()])

  return {
    selectedWallet,
    betAmount,
    handleBetAmountChange,
    handleHalfBetAmount,
    handleDoubleBetAmount,
    handleTripleBetAmount,
    disableHalf,
    disableDouble,
    disableTriple,
    betLock,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    user,
    handleClearBets,
    handleUndoLastChip,
    hostWins,
    isGameRunning,
    setSelectedChip,
    activeTab,
    setActiveTab,
    displayResult,
    // currentDefaultBet,
    // currentDefaultBetAmount,
    // setCurrentDefaultBet,
    // setCurrentDefaultBetAmount,
    linkForUsers,
    handleCopyCode,
    autoBet,
    setAutoBet,
    // timeLeft,
    toggleMute,
    handleLikeDislike,
    likeDislike,
    muted,
    atomicRouletteHostEndedStreamData,
    setAtomicRouletteHostEndedStreamData,
    handleGoToGamesLobbyPage,
    showFairnessModal,
    setShowFairnessModal,
    redirectToLobbyPageTimer,
    // atomicRouletteTopWins,
    playerWins,
    mp4Setting,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    roundResult,
    showOlderWins,
    currentWallet,
    timeLeft,
    currentSelectedCurrencyType,
    setCurrentSelectedCurrencyType,
    filteredData,
    // shouldShowWheel,
    kickedOut,
    handleKickedToGamesLobbyPage,
    recentRoundResults,
    lastRoundData: recentRoundResults?.length > 0 ? recentRoundResults[recentRoundResults?.length - 1]?.result : {},
    provableFairResult,
    setProvableFairResult,
    selectedRoundSeeds,
    setSelectedRoundSeeds,
    showProvableFair,
    setShowProvableFair,
    loadPixiDivRef,
    isPreviousBetClean: isPreviousBetClean.current,
    isDeselecting,
    isHydrating
  }
}

export default useAtomicRouletteGameHooks
