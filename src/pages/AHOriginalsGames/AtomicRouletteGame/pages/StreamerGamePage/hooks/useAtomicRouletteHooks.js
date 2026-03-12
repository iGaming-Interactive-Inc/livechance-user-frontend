import { minus, plus } from 'number-precision'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { shallowEqual, useDispatch, useSelector } from 'react-redux'
import { useHistory, useParams, useLocation } from 'react-router-dom'

import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { copyToClipboard, generateString } from '../../../../../../utils/helper'

import { app } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/appPixi'
import { startLoadingAssets } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/assetsLoad'
import { pixiStartRoulette, pixiStopRoulette } from '../../../../../../GamePixiLogic/AtomicRoulette/scripts/bridge'
import useAsyncState from '../../../../../../Hooks/useAsyncState'
import { useToast } from '../../../../../../components/CustomAddToast'
import { initialStateBetDetailsMap, removeWinningNumberFromBetDetailsMap } from '../../../game-helper'
import soundManagerHook, { stopStartBetSound } from '../../../game-helper/soundManagerHook'
import {
  setActiveGameId, setAtomicRouletteRoundResults, setBetLockFalse, setBetLockTrue,
  setCreatorModeCurrentRoundId, setCreatorModeHostPlacedBetsByRoundId,
  setCreatorModeSelectedWallet, setCurrentRouletteRound,
  updateCreatorModeLiveCashWallet, restoreCreatorModeState,
  resetGameRoundState
} from '../../../redux/slices/atomicRouletteGame.slice'
import {
  getAtomicRouletteLastRoundsDetails,
  getRoundTopWins,
  getStreamStateByMeetingId,
  getUserTopBets,
  hostPlacedBetAtomicRouletteGame
} from '../../../redux/thunk/atomicRouletteGame'
import { setNewSeed } from '../../../../../../redux-store/redux-slices/gameSetting'
import atomicRouletteSocketNameSpace from '../../../socket-resources/useAtomicRouletteSocketNameSpace'
import useBetBehindSocketNameSpace from '../../../socket-resources/useBetBehindSocketNameSpace'
import { getLiveStreamingId } from '../../../utils/common-functions'
import { getNumberOfFreeSpins, setIsThisFirstStream, setNumberOfFreeSpins } from '../../../utils/sessionStorage'
import { setUpdateSystemMyBet } from '../../../../../../redux-store/redux-slices/games'

// import { getDefaultBetDetailsForStreamer } from '../../../utils/sessionStorage'

const useAtomicRouletteHooks = ({ propMeetingId } = {}) => {
  const dispatch = useDispatch()
  const location = useLocation()
  const history = useHistory()
  const { addToast } = useToast()
  const { isGuestMode } = useSelector((state) => state?.embed)
  const isLoggedIn = !!getAuthToken() || isGuestMode
  const { setVolume } = soundManagerHook()
  const { t } = useTranslation('rouletteGames')

  // const defaultGameSettings = getDefaultBetDetailsForStreamer()
  // const [currentDefaultBet, setCurrentDefaultBet] = useState(defaultGameSettings?.defaultBet)
  // const [currentDefaultBetAmount, setCurrentDefaultBetAmount] = useState(defaultGameSettings?.defaultBetAmount)

  let disableHalf = false
  let disableDouble = false
  let disableTriple = false

  // const loadPixiDiv = document.getElementById('pixi-atomic-roulette-game')
  const loadPixiDivRef = useRef(null)
  const isRoundActiveRef = useRef(false)
  const pendingTimersRef = useRef([])
  const [isDeselecting, setIsDeselecting] = useState(false)

  const { user, selectedWallet } = useSelector((state) => state.user)
  const { systemGameData, clientSeed, gameWiseSounds } = useSelector((state) => state.gameSetting)
  const { hostId: urlUserId, streamId: urlMeetingId } = useParams()
  const selectedWalletRef = useRef(selectedWallet)

  const {
    activeGameId,
    betLock,
    recentRoundResults,
    isCreatorModeEnabled,
    creatorModeSelectedWallet,
    liveCashWallet,
    atomicRouletteRunningRounds,
    streamProfile
  } = useSelector(
    (state) => {
      const { atomicRouletteGame } = state
      const { creatorModeState = {}, atomicRouletteRunningRounds } = atomicRouletteGame

      return {
        activeGameId: atomicRouletteGame.activeGameId,
        betLock: atomicRouletteGame.betLock,
        recentRoundResults: atomicRouletteGame.recentRoundResults,
        isCreatorModeEnabled: creatorModeState.isCreatorModeEnabled,
        creatorModeSelectedWallet: creatorModeState.selectedWallet,
        liveCashWallet: creatorModeState.liveCashWallet,
        atomicRouletteRunningRounds,
        streamProfile: atomicRouletteGame.streamProfile
      }
    },
    shallowEqual
  )

  const meetingId = propMeetingId || getLiveStreamingId(streamProfile?.stream?.meetingId)

  const [isHydrating, setIsHydrating] = useState(!streamProfile)

  useEffect(() => {
    if (streamProfile) {
      setIsHydrating(false)
      return
    }
    const hydrationMeetingId = propMeetingId || urlMeetingId || getLiveStreamingId()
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
        setIsHydrating(false)
      })
      .catch(() => {
        setIsHydrating(false)
      })
  }, [])

  const displayResult = recentRoundResults.slice(-3).reverse()
  const showOlderWins = recentRoundResults.length > 3 ? recentRoundResults.slice(-9, -3).reverse() : []

  const currentGameId = '5'

  const [betDetails, setBetDetails] = useAsyncState([])
  const [betAmount, setBetAmount] = useAsyncState('0.00')
  const [betDetailsMap, setBetDetailsMap] = useAsyncState(initialStateBetDetailsMap)

  const [, setBetAmountError] = useState('')
  const [amountLock, setAmountLock] = useState(false)
  const [selectedChip, setSelectedChip] = useState(1) // 1 10 100 1000
  const [currentWallet, setCurrentWallet] = useState(null)
  const [rouletteGameSetting, setRouletteGameSetting] = useState(null)
  const [betDetailsUndoSequence, setBetDetailsUndoSequence] = useState([])
  const [isPixiAssetsLoaded, setIsPixiAssetsLoaded] = useState(false)
  const [currentClientSeed, setCurrentClientSeed] = useState('')
  const [isGameRunning, setIsGameRunning] = useState(false)
  const [hostWins, setHostWins] = useState({ win: false, winningAmount: 0 })
  const [, setNewPlacedBetData] = useState(null)
  const [autoBet, setAutoBet] = useState(false)
  const [numberOfBets, setNumberOfBets] = useState(0)
  const [recentRoundBets, setRecentRoundBets] = useState({ betDetails: [], betDetailsMap: {} })
  const [roundResult, setRoundResult] = useState(null)
  const [showFairnessHistoryModal, setShowFairnessHistoryModal] = useState(false)
  const [showFairnessModal, setShowFairnessModal] = useState(false)
  const [selectedRoundSeeds, setSelectedRoundSeeds] = useState()
  const [provableFairResult, setProvableFairResult] = useState()

  const [atomicRouletteRoundStartedData, setAtomicRouletteRoundStartedData] = useState(null)
  const [atomicRouletteRoundWaitingTimerData, setAtomicRouletteRoundWaitingTimerData] = useState()
  const [atomicRouletteRoundResultData, setAtomicRouletteRoundResultData] = useState(null)
  const [atomicRouletteRoundStoppedData, setAtomicRouletteRoundStoppedData] = useState(null)
  const [atomicRouletteHostsPlacedBetsData, setAtomicRouletteHostsPlacedBetsData] = useState(null)
  const [atomicRouletteHostStreamEndedData, setAtomicRouletteHostStreamEndedData] = useState(false)
  const isPreviousBetClean = useRef(true)

  // const linkForUsers = `livechance.com/join-stream/${user?.id}/${meetingId}`

  const linkForUsers = `${window.location.origin}/invite/${user?.referralCode || user?.userName}`

  // Restore creator mode state on mount (survives refresh)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('creatorModeStream')
      if (saved) {
        dispatch(restoreCreatorModeState(JSON.parse(saved)))
      }
    } catch (e) {}
  }, [])

  // Save creator mode state to sessionStorage while streaming
  useEffect(() => {
    if (isCreatorModeEnabled) {
      sessionStorage.setItem('creatorModeStream', JSON.stringify({
        isCreatorModeEnabled,
        selectedWallet: creatorModeSelectedWallet,
        liveCashWallet,
        liveCashTransactions: [],
        hostPlacedBetsByRoundId: {},
        currentRoundId: null
      }))
    }
  }, [isCreatorModeEnabled, creatorModeSelectedWallet, liveCashWallet])

  // This use effect is responsible for checking if the user is the host of the stream and redirecting him to the
  // join stream page if he is not the host.
  useEffect(() => {
    const { data: { lobbyListing = [] } = {} } = atomicRouletteRunningRounds || {}
    if (lobbyListing?.length > 0 && urlMeetingId && urlUserId && !location?.state?.isPublishStream) {
      const currentStreamDetails = lobbyListing.find(
        (stream) =>
          String(stream.meetingId) === String(urlMeetingId) &&
          String(stream.userId) === String(urlUserId)
      )

      const isStreamOwner = currentStreamDetails?.userId === user?.id

      if (!isStreamOwner) {
        history.push(`/casino/game/atomic-roulette/join-stream/${urlUserId}/${urlMeetingId}`, currentStreamDetails)
      }
    }
  }, [atomicRouletteRunningRounds, urlMeetingId, urlUserId, history, location])

  const handleCopyCode = () => {
    const isCopySuccessful = copyToClipboard(linkForUsers)
    if (!isCopySuccessful) return addToast({ message: t('messages.copyNotSupported'), appearance: 'error' })

    addToast({ message: 'Copied!', appearance: 'success' })
    return null
  }

  const {
    atomicRouletteRoundStarted, atomicRouletteWaitingTimer,
    atomicRouletteRoundResult, atomicRouletteRoundStopped,
    atomicRoulettePlacedBets, atomicRouletteHostCurrentPlacedBets,
    atomicRouletteHostPlacedBets, atomicRouletteHostStreamEnded,
    atomicRouletteGameSelected, atomicRouletteGameDeselected
  } = atomicRouletteSocketNameSpace({ meetingId: meetingId })

  // Connect streamer to bet-behind socket for viewer count + round events.
  // Must be connected before game selection so events aren't missed.
  useBetBehindSocketNameSpace({ meetingId, enabled: !!meetingId })

  const handleBetAmountChange = (e) => {
    if (setBetAmountError?.length) {
      setBetAmountError('')
    }

    setBetAmount(e.target.value)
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

  const handleClearBets = useCallback(() => {
    setBetDetailsMap(initialStateBetDetailsMap)
    setBetDetailsUndoSequence([])
    setBetAmountError('')
    setBetDetails([])

    if (atomicRouletteRoundWaitingTimerData?.betHold === false) {
      atomicRouletteHostCurrentPlacedBets([])
    }
  }, [setBetDetailsMap, setBetDetailsUndoSequence, setBetDetails, atomicRouletteRoundWaitingTimerData?.betHold, atomicRouletteHostCurrentPlacedBets])

  const handleRecentRoundBets = useCallback(() => {
    if (recentRoundBets?.betDetails?.length > 0) {
      setBetDetails(recentRoundBets.betDetails)
      setBetDetailsMap(recentRoundBets.betDetailsMap)
    }
  }, [recentRoundBets, setBetDetails, setBetDetailsMap])

  const onBallStoppedAfterSpin = (roundResult) => {
    setTimeout(() => {
      if (roundResult?.winningNumber || roundResult?.winningNumber === 0) setNewPlacedBetData(roundResult.winningNumber)
    }, 500)
  }

  const handleBetPlace = async (newBetDetail = null) => {
    setRecentRoundBets({
      betDetails: betDetails,
      betDetailsMap: betDetailsMap
    })
    if (autoBet && numberOfBets > 0) {
      setNumberOfBets(prev => prev - 1)
    }
    setIsGameRunning(true)
    if (isPixiAssetsLoaded) {
      const realBetAmount = betAmount
      // If creator mode is enabled with SC, use fake balance. GC always uses real balance.
      let amount = currentWallet?.amount
      if (isCreatorModeEnabled && creatorModeSelectedWallet?.currencyId === '1') {
        amount = creatorModeSelectedWallet?.amount
      }

      if (realBetAmount === 0) {
        addToast({ message: 'Please provide Bet amount', appearance: 'error' })
        setBetAmountError('Please provide Bet amount')
      } else if (realBetAmount < 0) {
        addToast({ message: 'Please provide valid Bet amount', appearance: 'error' })
        setBetAmountError('Please provide valid Bet amount')
      }
      if (realBetAmount > amount) {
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
          const isCreatorSC = isCreatorModeEnabled && creatorModeSelectedWallet?.currencyId === '1'
          const payload = {
            betDetails: newBetDetail || betDetails,
            clientSeed,
            currencyId: isCreatorSC ? creatorModeSelectedWallet?.currencyId : selectedWallet?.currency?.id,
            meetingId: meetingId,
            isCreatorMode: isCreatorSC
          }
          const isAutoBet = false
          try {
            const res = await dispatch(hostPlacedBetAtomicRouletteGame({ payload, onBallStoppedAfterSpin, addToast, generateRandomClientSeed, isAutoBet }))
            return res
          } catch (e) {
            console.log('❌error --->', e)
            stopStartBetSound()
          }
        }
      }
    } else {
      addToast({ message: 'Slow network detected, Bets not placed.', appearance: 'error' })
    }
  }

  const handleHalfBetAmount = () => {
    if (parseFloat(betAmount) > 0) {
      const newBetAmount = Math.floor(parseFloat(betAmount) / 2)
      if (newBetAmount < rouletteGameSetting?.minBetData || newBetAmount > currentWallet?.amount) {
        disableHalf = true
      } else {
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
        return newBetAmount
      } else {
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

  const getTopWins = () => {
    dispatch(getRoundTopWins({ meetingId: meetingId }))
  }

  const generateRandomClientSeed = () => {
    const newSeed = generateString(16)
    setCurrentClientSeed(newSeed)
    dispatch(setNewSeed(newSeed))
  }

  // const handleChangeDefaultGameSettings = () => {
  //   if (Number(defaultGameSettings?.defaultBetAmount?.value) < Number(currentWallet?.amount)) {
  //     const setDefaultBets = updateInitialBetWithDefault(defaultGameSettings, betDetailsMap)
  //     setBetAmount(defaultGameSettings?.defaultBetAmount?.value)
  //     setBetDetailsMap(setDefaultBets)
  //   }
  //   setBetDetails([{
  //     amount: defaultGameSettings?.defaultBetAmount?.value,
  //     betNumber: defaultGameSettings?.defaultBet?.betNumber,
  //     betType: defaultGameSettings?.defaultBet?.value
  //   }])
  // }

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

  // Functions for socket events handling
  const handleRoundStarted = ({ data }) => {
    isRoundActiveRef.current = true
    dispatch(setCreatorModeCurrentRoundId(data?.result?.roundId))
    setAtomicRouletteRoundStartedData(data)
  }

  const handleRoundStopped = ({ data }) => {
    setAtomicRouletteRoundStoppedData(data)
  }

  const handleRoundWaitingTime = ({ data }) => {
    setAtomicRouletteRoundWaitingTimerData((oldData) => {
      if (oldData?.betHold !== data?.betHold || data?.seconds === 18 || data?.seconds === 4 || data?.seconds === 0 || data?.secondTenths === 0) {
        return data
      }
      return oldData
    })
  }

  const handleRoundResult = ({ data }) => {
    setAtomicRouletteRoundResultData(data)
    setTimeout(() => {
      dispatch(setAtomicRouletteRoundResults(data))
    }, 4500)
  }

  const handlePlacedBets = ({ data }) => {
    dispatch(setCurrentRouletteRound(data?.bets))
  }

  const handleHostsPlacedBets = ({ data }) => {
    setAtomicRouletteHostsPlacedBetsData(data)
    if (isCreatorModeEnabled) {
      let betsByRoundId = {}
      const bets = data?.bets || []
      bets.forEach(bet => {
        betsByRoundId = {
          ...betsByRoundId,
          [bet.roundId]: bet
        }
      })
      if (Object.keys(betsByRoundId)?.length > 0) {
        dispatch(setCreatorModeHostPlacedBetsByRoundId(betsByRoundId))
      }

      // Creator mode SC wins: update fake wallet
      if (data?.hostBets?.length > 0) {
        const currentBet = data?.hostBets[0]
        if (currentBet?.result === 'won' && currentBet?.currencyId === '1') {
          dispatch(updateCreatorModeLiveCashWallet(Number(currentBet.winningAmount)))
        }
      }
    }
  }

  const handleHostEndedStream = ({ data }) => {
    if (data) {
      sessionStorage.removeItem('creatorModeStream')
      setAtomicRouletteHostStreamEndedData(true)
    }
  }
  // End Functions for socket events handling

  // Generate Initial Client Seed
  useEffect(() => {
    if (currentClientSeed === '') generateRandomClientSeed()
  }, [currentClientSeed])

  useEffect(() => {
    if (isCreatorModeEnabled && creatorModeSelectedWallet?.currencyId === '1') {
      setCurrentWallet(creatorModeSelectedWallet)
    }
  }, [creatorModeSelectedWallet?.amount])

  useEffect(() => {
    if (systemGameData) {
      const isCreatorSC = isCreatorModeEnabled && creatorModeSelectedWallet?.currencyId === '1'
      if (isCreatorSC) {
        // SC in creator mode: use fake wallet
        setCurrentWallet(creatorModeSelectedWallet)
        if (creatorModeSelectedWallet?.currencyId !== selectedWalletRef?.current?.currencyId) {
          handleClearBets()
        }
        selectedWalletRef.current = creatorModeSelectedWallet
      } else if (selectedWallet) {
        // GC in creator mode or normal mode: use real wallet
        setCurrentWallet(selectedWallet)
        if (selectedWallet?.currencyId !== selectedWalletRef?.current?.currencyId) {
          handleClearBets()
        }
        selectedWalletRef.current = selectedWallet
      }
    }
  }, [selectedWallet, systemGameData, isCreatorModeEnabled, creatorModeSelectedWallet?.currencyId])

  // Watcher for selected wallet
  useEffect(() => {
    if (systemGameData) {
      const isCreatorSC = isCreatorModeEnabled && creatorModeSelectedWallet?.currencyId === '1'
      const currencyCode = isCreatorSC ? creatorModeSelectedWallet?.currencyCode : selectedWallet?.currency?.code
      const gamesSettings = systemGameData?.find(
        (ele) => ele.gameId === currentGameId
      )
      const maxBetData = +gamesSettings?.maxBet?.[currencyCode]
      const maxProfitData = +gamesSettings?.maxProfit?.[currencyCode]
      const minBetData = +gamesSettings?.minBet?.[currencyCode]
      setRouletteGameSetting({ maxBetData, maxProfitData, minBetData })
    }
  }, [systemGameData, selectedWallet?.currency?.code, creatorModeSelectedWallet?.currencyId])

  useEffect(() => {
    if (isPixiAssetsLoaded && gameWiseSounds?.roulette) setVolume(gameWiseSounds.roulette)
  }, [isPixiAssetsLoaded, gameWiseSounds])

  useEffect(() => {
    // Preload PIXI assets immediately on page load so bets aren't blocked
    startLoadingAssets(setIsPixiAssetsLoaded)
  }, [])

  useEffect(() => {
    const loadPixiDiv = loadPixiDivRef.current
    if (loadPixiDiv && !loadPixiDiv.contains(app.view)) {
      loadPixiDiv.appendChild(app.view)
    }

    return () => {
      stopStartBetSound()
      if (loadPixiDiv?.contains(app.view)) {
        loadPixiDiv.removeChild(app.view)
      }
    }
  }, [loadPixiDivRef.current])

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

  // This part of useEffect is responsible to check all the socket events and make the game work as expected
  // Socket Logic Starts Here
  useEffect(() => {
    if (isLoggedIn) {
      const clearRoundStarted = atomicRouletteRoundStarted(handleRoundStarted)
      const clearRoundWaitingTimer = atomicRouletteWaitingTimer(handleRoundWaitingTime)
      const clearRoundResult = atomicRouletteRoundResult(handleRoundResult)
      const clearRoundStopped = atomicRouletteRoundStopped(handleRoundStopped)
      const clearPlacedBets = atomicRoulettePlacedBets(handlePlacedBets)
      const clearHostsPlacedBets = atomicRouletteHostPlacedBets(handleHostsPlacedBets)
      const clearHostStreamEnded = atomicRouletteHostStreamEnded(handleHostEndedStream)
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
        clearHostStreamEnded()
        clearGameSelected()
        clearGameDeselected()
      }
    }
  }, [isLoggedIn])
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
    setAmountLock(false)
    setRoundResult(null)
    setHostWins({ win: false, winningAmount: 0 })
    setSelectedChip(1)
    setRecentRoundBets({ betDetails: [], betDetailsMap: {} })
    setNumberOfBets(0)
    setAtomicRouletteRoundStartedData(null)
    setAtomicRouletteRoundWaitingTimerData(null)
    setAtomicRouletteRoundResultData(null)
    setAtomicRouletteRoundStoppedData(null)
    setAtomicRouletteHostsPlacedBetsData(null)
    isRoundActiveRef.current = false
  }, [activeGameId])

  useEffect(() => {
    if (atomicRouletteRoundWaitingTimerData?.betHold === false) {
      dispatch(setBetLockFalse())
    }

    // Get Top bets and top wins after every round start
    if (atomicRouletteRoundWaitingTimerData?.seconds === 18) {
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
            handleClearBets()
            isPreviousBetClean.current = true
          }, 12000)
        }
      }
    }

    if (getNumberOfFreeSpins() > 0) {
      setIsThisFirstStream(false)
    }
  }, [atomicRouletteRoundWaitingTimerData])

  // useEffect(() => {
  //   if (atomicRouletteRoundStartedData) {
  //     dispatch(setBetLockFalse())
  //     setAtomicRouletteRoundStoppedData(null)
  //   }
  // }, [atomicRouletteRoundStartedData])
  useEffect(() => {
    if (atomicRouletteRoundStartedData) {
      if (getNumberOfFreeSpins() > 0) {
        setIsThisFirstStream(false)
      }
      setAtomicRouletteRoundStoppedData(null)
      const numberOfFreeSpins = getNumberOfFreeSpins()
      setNumberOfFreeSpins(numberOfFreeSpins + 1)
    }
  }, [atomicRouletteRoundStartedData])

  // This use effect will be emitting socket for hosts bets
  useEffect(() => {
    if (atomicRouletteRoundWaitingTimerData?.betHold === false) {
      atomicRouletteHostCurrentPlacedBets(betDetails)
    }
  }, [betDetails])

  useEffect(() => {
    if (atomicRouletteRoundStoppedData) {
      isRoundActiveRef.current = false
      if (atomicRouletteRoundResultData?.result?.winningNumber >= 0) {
        const result = atomicRouletteRoundResultData?.result?.winningNumber
        setTimeout(() => {
          pixiStopRoulette(result)
        }, 500)
        setAtomicRouletteRoundWaitingTimerData(null)
        setAtomicRouletteRoundStartedData(null)
        // If deselecting, clear game after result display finishes (5s after ball stops)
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
    }
  }, [atomicRouletteRoundStoppedData])

  useEffect(() => {
    if (atomicRouletteHostsPlacedBetsData?.hostBets && atomicRouletteHostsPlacedBetsData?.hostBets.length > 0) {
      const hostResult = atomicRouletteHostsPlacedBetsData?.hostBets.find(item => item.userId === user?.id)
      if (!isCreatorModeEnabled) {
        dispatch(setUpdateSystemMyBet({ latestBets: [{ ...hostResult, game: { name: 'atomicRoulette' } }] }))
      }
      if (hostResult?.winningNumber || hostResult?.winningNumber === 0) {
        const winningNumber = hostResult?.winningNumber
        const key = `STRAIGHT_${winningNumber === 37 ? '00' : winningNumber}`
        if (hostResult?.result === 'won') {
          setRoundResult({
            winningAmount: hostResult?.winningAmount,
            winningNumber: hostResult?.winningNumber,
            betAmount: hostResult?.betAmount,
            currencyId: hostResult?.currencyId
          })
          const tClear = setTimeout(() => setRoundResult(null), 4000)
          pendingTimersRef.current.push(tClear)
        }
        if (hostResult?.winningAmount) {
          const t1 = setTimeout(() => {
            handleShowWinningNumber(key)
          }, 2000)
          pendingTimersRef.current.push(t1)
          setHostWins({
            win: hostResult?.winningAmount > 0,
            winningAmount: hostResult?.winningAmount,
            winningNumber: hostResult?.winningNumber
          })
          const t2 = setTimeout(() => {
            setHostWins({
              win: false,
              winningAmount: 0,
              winningNumber: 0
            })
            handleRemoveWinningNumber(key)
            setAtomicRouletteHostsPlacedBetsData(null)
          }, 4000)
          pendingTimersRef.current.push(t2)
        } else {
        // This code here is responsible for displaying the winning number on the roulette board
        // Start display Winning Number
          // if (atomicRouletteRoundResultData?.result) {
          const winningNumber = hostResult?.winningNumber
          const key = `STRAIGHT_${winningNumber === 37 ? '00' : winningNumber}`

          setTimeout(() => { handleShowWinningNumber(key) }, 1000)
          setTimeout(() => {
            handleRemoveWinningNumber(key)
            setAtomicRouletteRoundResultData(null)
          }, 4000)
          // }
        // End display Winning Number
        }
      }
    }
  }, [atomicRouletteHostsPlacedBetsData])

  // This use effect sets the default states of the atomic roulette for the host
  // useEffect(() => {
  //   if (defaultGameSettings && Object.values(betDetailsMap).every(bet => bet.chips === 0 && bet.amount === 0)) {
  //     handleChangeDefaultGameSettings()
  //   }
  // }, [betDetailsMap, currentWallet])

  useEffect(() => {
    getTopWins()
    dispatch(getUserTopBets({
      limit: 10,
      offset: 0,
      meetingId: meetingId,
      type: 'HUGE_WIN'
    }))
  }, [])

  useEffect(() => {
    // if (hostWins?.winningAmount > 0) {
    //   playWinSound()
    // } else {
    removeWinningNumberFromBetDetailsMap(betDetailsMap)
    // }
  }, [hostWins])

  // useEffect(() => {
  //   // defaultGameSettings.defaultBet = currentDefaultBet
  //   // defaultGameSettings.defaultBetAmount = currentDefaultBetAmount
  //   setDefaultBetDetailsForStreamer(defaultGameSettings)
  //   handleChangeDefaultGameSettings()
  //   handleClearBets()
  // }, [currentDefaultBet, currentDefaultBetAmount])

  const handleSetCreatorModeWallet = (currencyId) => {
    if (currencyId === '2') {
      // GC: just flag the currencyId so hooks use real wallet
      dispatch(setCreatorModeSelectedWallet({ currencyId: '2', currencyCode: 'GC' }))
    } else if (currencyId === '1') {
      dispatch(setCreatorModeSelectedWallet(liveCashWallet))
    }
  }

  return {
    user,
    betAmount,
    roundResult,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    handleClearBets,
    handleUndoLastChip,
    handleDoubleBetAmount,
    handleTripleBetAmount,
    handleHalfBetAmount,
    disableHalf,
    disableDouble,
    disableTriple,
    setSelectedChip,
    betDetails,
    selectedWallet,
    handleBetAmountChange,
    betLock,
    displayResult,
    isGameRunning,
    hostWins,
    atomicRouletteHostStreamEndedData,
    setAtomicRouletteHostStreamEndedData,
    linkForUsers,
    handleCopyCode,
    // currentDefaultBet,
    // currentDefaultBetAmount,
    // setCurrentDefaultBet,
    // setCurrentDefaultBetAmount,
    autoBet,
    setAutoBet,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    loadPixiDivRef,
    showOlderWins,
    currentWallet,
    isCreatorModeEnabled,
    handleSetCreatorModeWallet,
    creatorModeSelectedWallet,
    liveCashWallet,
    lastRoundData: recentRoundResults?.length > 0 ? recentRoundResults[recentRoundResults?.length - 1]?.result : {},
    provableFairResult,
    setProvableFairResult,
    selectedRoundSeeds,
    setSelectedRoundSeeds,
    showFairnessModal,
    setShowFairnessModal,
    showFairnessHistoryModal,
    setShowFairnessHistoryModal,
    addToast,
    isPreviousBetClean,
    isDeselecting,
    isHydrating
  }
}

export default useAtomicRouletteHooks
