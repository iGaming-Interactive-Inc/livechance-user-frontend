import React, { useCallback, useEffect, useMemo, useState } from 'react'
import './blackjack.scss'
import { useDispatch, useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import { useTranslation } from 'react-i18next'
import { useDeepCompareEffect, useLocalStorage } from 'react-use'
import { AnimationIcon, BoltIcon, DoubleIcon, FireIcon, GameIcon, GraphIcon, HitIcon, MaximizeIcon, MinimizeIcon, SettingIcon, SplitIcon, StandIcon, StarFillIcon, StarIcon, VolumeIcon } from '../../../../icons'
import BlackJackContainer from './BlackjackContainer'
import { doubleBetBlackjackGame, getMyBlackJackTransactions, hitBetBlackjackGame, placeInsuranceBlackjackGame, placedBetBlackjackGame, splitBetBlackjackGame, standBetBlackjackGame, unfinishedBetBlackjackGame, updateCurrentStatusBlackjackGame } from '../../../../redux-store/redux/thunk/Games/blackjack'
import { Hit, Stand, addTextToCardTotal, highlight, lateEntryCall, resetGame, showCard, split, start, toggleAnimation, toggleInstantBet, removeHighlight, splitServing, setVolume } from '../../../../GamePixiLogic/Blackjack/scripts/gameManager'
import { CARD_DECK_MAPPING } from './constant'
import { delay, generateString, getCardPoints, handleLiveStatsVisibilityChange } from '../../../../utils/helper'
import { getAuthToken } from '../../../../utils/common-services/cookie.services'
import HighlightedBetsSection from '../../../HighlightedBetsSection'
import { setLiveStatsData, setUpdateSystemMyBet } from '../../../../redux-store/redux-slices/games'
import GamePopup from '../../../../components/GamePopup'
import EnableMaxBet from '../../../../components/GamePopupContent/EnableMaxBet'
import GameRuleContent from '../../../../components/GamePopupContent/BlackjackGameRuleContent'
import HotKeysContent from '../../../../components/GamePopupContent/HotKeysContent'
import FairnessContent from '../../../../components/GamePopupContent/FairnessContent'
import { resetUnfinishedBet, setUpdateMyBet } from '../../../../redux-store/redux-slices/Games/blackjack'
import AboutCurrentGame from '../../../../components/AboutCurrentGame'
import WonderGirlSection from '../../../../components/WonderGirlSection'
import { setGameWiseSounds } from '../../../../redux-store/redux-slices/gameSetting'
import { addFavouriteCustomGame, removeFavouriteCustomGame } from '../../../../redux-store/redux/thunk/game'
import { DEFAULT_GAME_ID } from '../../../../utils/constants'

const cardPointsText = (aceCardPoint, cardPoint) => aceCardPoint === cardPoint ? `${cardPoint}` : `${aceCardPoint}, ${cardPoint}`
const defaultLateDeck = { dealer: [], player: [], splitLeft: [], splitRight: [] }
const gameName = 'blackjack'

const BlackjackGame = () => {
  const { t } = useTranslation('blackJackGame')
  const dispatch = useDispatch()
  // const history = useHistory()
  const { addToast } = useToasts()
  const token = !!getAuthToken()

  const [betAmount, setBetAmount] = useState('0.00000000') // for bet amount
  const [betAmountError, setBetAmountError] = useState('') // for bet amount error if any
  const [currentStateOfGame, setCurrentStateOfGame] = useState(null) // unfinished bet data and place bet data
  const [currentStateOfSplitedGame, setCurrentStateOfSplitedGame] = useState(null) // data when we have split bets
  const [selectedBetId, setSelectedBetId] = useState(null) // betId for all actions
  const [gameOn, setGameOn] = useState(false) // is round running
  const [isLateEntry, setIsLateEntry] = useState(false) // is it late entry
  const [isGameAssetLoaded, setIsGameAssetLoaded] = useState(false) // Pixi asset load status
  const [isGameUILoaded, setIsGameUILoaded] = useState(false) // Pixi Game UI load status
  const [showInsurence, setShowInsurance] = useState(false) // to see insurence yes no
  const [isInsurenceEnable, setIsInsuranceEnable] = useState(false) // to see insurence yes no
  const [onSplitCurrentStatus, setOnSplitCurrentStatus] = useState(false) // selected player deck on split bet
  const [onDealing, setOnDealing] = useState(false) // is any dealing happening
  const [advanceGame, setAdvanceGame] = useState(false) // is any dealing happening
  const [isInstantBetEnable, setIsInstantBetEnable] = useState(false) // is any dealing happening
  const [isAnimationEnable, setIsAnimationEnable] = useState(true) // is any dealing happening
  // const [isMaxBtnEnable, setIsMaxBtnEnable] = useState(false) // is any dealing happening
  const [isTheatreMode, setIsTheatreMode] = useState(false) // is any dealing happening
  const [currentClientSeed, setCurrentClientSeed] = useState('')
  const [nextServerSeed, setNextServerSeed] = useState('')
  const [delayMs, setDelayMs] = useState(1000) // State to track open/close
  const [isMaxBtnEnable, setIsMaxBtnEnable] = useLocalStorage('is-max-btn-enable', false)

  const { selectedWallet, user } = useSelector((state) => state.user)
  const { unFinishedBet } = useSelector((state) => state.blackjackGame)
  const { systemGameData, gameWiseSounds } = useSelector(state => state.gameSetting)
  const { myBlackjackTransactions } = useSelector(state => state.blackjackGame)
  const { allCustomGames, favouriteGames } = useSelector(state => state.games)

  const currentGameId = useMemo(() => allCustomGames?.find(game => game.name === gameName)?.id || DEFAULT_GAME_ID?.BLACKJACK, [allCustomGames?.length])
  const isCurrentGameFav = useMemo(() => favouriteGames?.customGames?.count && !!favouriteGames?.customGames?.rows?.find(game => game?.Game?.id === currentGameId), [favouriteGames?.customGames?.count])

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('blackjack-wrap-styles', 'game-section-body')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('blackjack-wrap-styles', 'game-section-body')
    }
  }, [])

  useEffect(() => {
    const delayForAnim = isInstantBetEnable ? 0 : (isAnimationEnable ? 1000 : 500)
    setDelayMs(delayForAnim)
  }, [isInstantBetEnable, isAnimationEnable])

  // Generate Initial Client Seed
  useEffect(() => {
    if (currentClientSeed === '') setCurrentClientSeed(generateString(16))
  }, [currentClientSeed])

  // Set Animation true on Pixi
  useEffect(() => {
    if (isGameAssetLoaded && isAnimationEnable) toggleAnimation(isAnimationEnable)
  }, [isGameAssetLoaded, isAnimationEnable])

  // fetch unfinished bets first if any and reset graphics on unmount
  useEffect(() => {
    // let isPlaySound = false
    (async () => {
      resetGame(false)
      if (user?.id) {
        dispatch(getMyBlackJackTransactions({ limit: 1, offset: 0 }))
        await dispatch(unfinishedBetBlackjackGame(addToast))
      }
      // else
    })()
    return () => {
      resetGame(false)
      dispatch(resetUnfinishedBet())
      const modalsBackdrops = document.getElementsByClassName('modal-backdrop')

      // remove every modal backdrop
      for (let i = 0; i < modalsBackdrops.length; i++) {
        document.body.removeChild(modalsBackdrops[i])
      }
      // closeAllModals()
    }
  }, [user?.id])

  // set required state on unfinished data available
  useDeepCompareEffect(() => {
    const { playerHand } = unFinishedBet || {}
    if (playerHand) {
      setGameOn(true)
      setCurrentStateOfGame(unFinishedBet)
      setIsLateEntry(true)
    }
  }, [unFinishedBet])

  // All functionality when we have unfinished bets
  useDeepCompareEffect(() => {
    (async () => {
      if (currentStateOfGame && isLateEntry && isGameAssetLoaded) {
        toggleInstantBet(true)
        setOnDealing(true)

        const { dealerHand, playerHand, currentHandIsSplit, betAmount, splitBets, dealersAcePoint, dealersPoint, playersAcePoint, playersPoint, id, isInsurance } = currentStateOfGame || {}
        const { playerHand: splitHand, playersAcePoint: splitPlayersAcePoint, playersPoint: splitPlayersPoint } = splitBets[0] || {}

        let revDealerHand = dealerHand || []
        const revPlayerHand = playerHand || []
        const deck = { ...defaultLateDeck }

        setOnSplitCurrentStatus(currentHandIsSplit)
        currentHandIsSplit || currentStateOfGame?.splitBets?.length === 0 ? setSelectedBetId(id) : setSelectedBetId(splitBets[0]?.id)

        let isSplitCard = false
        if (currentStateOfGame?.splitBets?.length) isSplitCard = true

        if (revDealerHand?.length === 1) revDealerHand = Array(2).fill(revDealerHand[0])
        deck.dealer = revDealerHand?.map(card => card && CARD_DECK_MAPPING[card[2]][3] - 1)
        if (currentStateOfGame?.splitBets?.length) {
          deck.splitLeft = revPlayerHand?.map(card => card && CARD_DECK_MAPPING[card[2]][3] - 1)
          deck.splitRight = splitHand?.map(card => card && CARD_DECK_MAPPING[card[2]][3] - 1)
        } else {
          deck.player = revPlayerHand?.map(card => card && CARD_DECK_MAPPING[card[2]][3] - 1)
        }

        lateEntryCall(deck, isSplitCard, currentHandIsSplit)
        await delay(delayMs * 0.1)
        if (revDealerHand?.length === 2) {
          if (dealersPoint && dealersAcePoint) addTextToCardTotal('dealer', cardPointsText(dealersPoint, dealersAcePoint))
          else addTextToCardTotal('dealer', revDealerHand[0][0] === 1 ? cardPointsText('1', '11') : revDealerHand[0][0])
        }

        if (currentStateOfGame?.splitBets?.length) {
          setCurrentStateOfSplitedGame(currentStateOfGame)
          addTextToCardTotal('splitRight', (splitPlayersAcePoint && splitPlayersPoint) ? cardPointsText(splitPlayersPoint, splitPlayersAcePoint) : '0')
          addTextToCardTotal('splitLeft', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
        } else {
          addTextToCardTotal('player', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
        }
        setBetAmount(betAmount ? parseFloat(betAmount)?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1') : '0.00000000')
        setIsLateEntry(false)
        setIsInsuranceEnable(isInsurance)
        setOnDealing(false)
        toggleInstantBet(false)
      }
    })()
  }, [currentStateOfGame, isLateEntry, isGameAssetLoaded, delayMs])

  useEffect(() => {
    if (systemGameData && selectedWallet?.currency?.code && betAmount === '0.00000000') {
      const blackJackSetting = systemGameData?.find(game => game?.gameId === currentGameId)
      blackJackSetting?.minBet[selectedWallet?.currency?.code] &&
        setBetAmount(blackJackSetting?.minBet[selectedWallet?.currency?.code])
    }
  }, [systemGameData, selectedWallet?.currency?.code, betAmount])

  const handlePlaceBet = useCallback(async () => {
    setOnDealing(true)
    const data = {
      betAmount: parseFloat(betAmount),
      currencyId: selectedWallet?.currencyId,
      clientSeed: currentClientSeed
    }
    const payloadData = {
      data
    }
    resetGame()
    removeHighlight('player')
    addTextToCardTotal('dealer', '')
    addTextToCardTotal('player', '')
    try {
      const res = await dispatch(placedBetBlackjackGame({ payload: payloadData, addToast }))
      const { payload } = res
      if (typeof payload === 'object') {
        setGameOn(true)
        const { dealerHand, playerHand, canInsurance, result, nextServerSeedHash, dealersAcePoint, dealersPoint, playersAcePoint, playersPoint, id, winningAmount, betAmount } = payload || {}
        let revDealerHand = dealerHand || []
        const revPlayerHand = playerHand || []
        setSelectedBetId(id)
        setCurrentStateOfGame(payload)

        if (revDealerHand?.length === 1) {
          revDealerHand = Array(2).fill(revDealerHand[0])
        }
        const arrStart = revPlayerHand.map(
          (element, index) => [element, revDealerHand[index]]
        ).flat()

        const cardsToShuffle = arrStart?.map((card, idx) => {
          if (idx === 3) {
            return 1
          }
          return card && CARD_DECK_MAPPING[card[2]][3] - 1
        })
        const cardTexts = []
        const { acePoints: newPlayerAcePoint, cardPoints: newPlayerPoint } = getCardPoints(playerHand?.slice(0, 1))
        let dealerPointNew = 0
        if (dealerHand?.length === 1) {
          if (dealersPoint && dealersAcePoint) dealerPointNew = cardPointsText(dealersPoint, dealersAcePoint)
          else dealerPointNew = revDealerHand[0][0] === 1 ? cardPointsText('1', '11') : revDealerHand[0][0]
        }

        cardTexts[0] = (newPlayerPoint && newPlayerAcePoint) ? cardPointsText(newPlayerPoint, newPlayerAcePoint) : '0'
        cardTexts[1] = (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0'
        cardTexts[2] = dealerPointNew
        start(cardsToShuffle, cardTexts)
        if (result && !isAnimationEnable) await delay(delayMs * 4)
        else await delay(delayMs * 2.5)
        if (dealerHand?.length === 1) {
          if (dealersPoint && dealersAcePoint) addTextToCardTotal('dealer', cardPointsText(dealersPoint, dealersAcePoint))
          else addTextToCardTotal('dealer', revDealerHand[0][0] === 1 ? cardPointsText('1', '11') : revDealerHand[0][0])
        } else if (result && dealersPoint && dealersAcePoint) {
          const firstDealerPoint = CARD_DECK_MAPPING[dealerHand[0][2]][0]
          const firstDealerAcePoint = CARD_DECK_MAPPING[dealerHand[0][2]][0] === 1 ? 11 : firstDealerPoint
          addTextToCardTotal('dealer', (firstDealerPoint && firstDealerAcePoint) ? cardPointsText(firstDealerPoint, firstDealerAcePoint) : '0')
        }
        await delay(delayMs) // Wait for the specified delay
        if (nextServerSeedHash) setNextServerSeed(nextServerSeedHash)
        setShowInsurance(!!canInsurance && !result)
        if (result) {
          await delay(delayMs) // Wait for the specified delay

          await playingDealerCards(dealerHand)

          addTextToCardTotal('dealer', cardPointsText(dealersPoint, dealersAcePoint))
          const newMyBet = { playerBet: payload }
          updateNewBetList(newMyBet, myBlackjackTransactions)

          highlight('player', result)
          setCurrentClientSeed(generateString(16))
          handleSetLiveStateData(result, betAmount, winningAmount)
          setAdvanceGame(false)
          setIsInsuranceEnable(false)
          setGameOn(false)
        }
      }
    } catch (e) {
      console.log('e', e)
    }
    setOnDealing(false)
  }, [betAmount, selectedWallet?.currencyId, delayMs, addToast, placedBetBlackjackGame, currentClientSeed, myBlackjackTransactions, isAnimationEnable])

  const handleHitBet = useCallback(async () => {
    setOnDealing(true)
    const data = {
      betId: +selectedBetId
    }
    const payloadData = {
      data
    }
    try {
      const res = await dispatch(hitBetBlackjackGame({ payload: payloadData, addToast }))
      const { payload } = res
      if (typeof payload === 'object') {
        const { playerHand, dealerHand, result, playersAcePoint, playersPoint, dealersPoint, dealersAcePoint, winningAmount, betAmount } = payload
        const newCard = CARD_DECK_MAPPING[playerHand[playerHand.length - 1][2]][3] - 1
        Hit(newCard)
        await delay(delayMs * 0.75)
        // if (!result) await delay(delayMs)
        // else await delay(delayMs * 0.5)
        if (currentStateOfSplitedGame?.splitBets?.length) {
          if (+currentStateOfSplitedGame?.id === +data?.betId) { // split left
            addTextToCardTotal('splitLeft', (playersPoint && playersAcePoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
          } else { // split right
            addTextToCardTotal('splitRight', (playersPoint && playersAcePoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
          }
        } else {
          playerHand.length > 2 && setAdvanceGame(true)
          addTextToCardTotal('player', (playersAcePoint && playersPoint) ? cardPointsText(playersAcePoint, playersPoint) : '0')
        }
        if (playersAcePoint === 21 || playersPoint === 21) await handleStandBet()

        if (result) {
          if (result !== 'lost') {
            await delay(delayMs) // Wait for the specified delay
            await playingDealerCards(dealerHand)

            if (dealersPoint && dealersAcePoint) addTextToCardTotal('dealer', cardPointsText(dealersPoint, dealersAcePoint))
          }

          handleSetLiveStateData(result, betAmount, winningAmount)
          setCurrentClientSeed(generateString(16))
          setIsInsuranceEnable(false)
          highlight('player', result)
          await delay(delayMs) // Wait for the specified delay
          setAdvanceGame(false)
          const newMyBet = { playerBet: payload }
          // if (splitBets?.length && splitBets[0]?.result) newMyBet['splitBetData'] = splitBets[0]
          updateNewBetList(newMyBet, myBlackjackTransactions)
          setGameOn(false)
        } else if (currentStateOfSplitedGame?.splitBets?.length > 0 && Math.min(playersAcePoint, playersPoint) > 21) {
          // if (onSplitCurrentStatus) {
          // await delay(delayMs)
          await handleStandBet()
          // } else Stand()
          setSelectedBetId(currentStateOfSplitedGame?.id)
          setOnSplitCurrentStatus(true)
        }
      }
    } catch (e) {
      console.log('e', e)
    }
    setOnDealing(false)
  }, [addToast, hitBetBlackjackGame, delayMs, selectedBetId, myBlackjackTransactions, currentStateOfSplitedGame, setSelectedBetId, onSplitCurrentStatus])

  const updateNewBetList = (newMyBet, myBetsList) => {
    if (myBetsList?.rows) {
      const { betAmount, winningAmount, createdAt, currencyId, id, userId, gameId, serverSeed, clientSeed } = newMyBet?.playerBet
      const latestBet = { betAmount, winningAmount, createdAt, currencyId, id, userId, serverSeed, clientSeed, game: { id: gameId, name: 'blackjack' } }
      if (newMyBet?.splitBetData) {
        const { betAmount, winningAmount, createdAt, currencyId, id, userId, gameId, serverSeed, clientSeed } = newMyBet?.splitBetData
        const latestSplitBet = { betAmount, winningAmount, createdAt, currencyId, id, userId, serverSeed, clientSeed, game: { id: gameId, name: 'blackjack' } }
        const lastBets = [...myBetsList?.rows].slice(0, -2)
        dispatch(setUpdateMyBet({ count: myBetsList?.count + 2 || 0, rows: [latestBet, latestSplitBet, ...lastBets] }))
        dispatch(setUpdateSystemMyBet({ latestBets: [latestBet, latestSplitBet] }))
      } else {
        const lastBets = [...myBetsList?.rows].slice(0, -1)
        dispatch(setUpdateMyBet({ count: myBetsList?.count + 1 || 0, rows: [latestBet, ...lastBets] }))
        dispatch(setUpdateSystemMyBet({ latestBets: [latestBet] }))
      }
    }
  }

  const handleStandBet = useCallback(async () => {
    setOnDealing(true)
    if (!currentStateOfSplitedGame || selectedBetId === currentStateOfSplitedGame?.id) {
      const data = {
        betId: +selectedBetId
      }
      const payloadData = {
        data
      }

      try {
        const res = await dispatch(standBetBlackjackGame({ payload: payloadData, addToast }))
        const { payload } = res

        if (typeof payload === 'object') {
          setSelectedBetId(null)
          setCurrentStateOfSplitedGame(null)
          const { dealerHand, playersAcePoint, playersPoint, result, splitBets, dealersAcePoint, dealersPoint, betAmount, winningAmount } = payload
          const { playersAcePoint: splitPlayersAcePoint, playersPoint: splitPlayersPoint } = splitBets ? splitBets[0] : {}
          if (splitBets?.length) {
            removeHighlight('splitRight')
            removeHighlight('splitLeft')
          }
          if (!(splitBets?.length && (playersAcePoint > 21 || playersPoint > 21) && (splitPlayersAcePoint > 21 || splitPlayersPoint > 21))) {
            // Switch to stand mode in pixi game
            await playingDealerCards(dealerHand, !!splitBets?.length)
            addTextToCardTotal('dealer', (dealersPoint && dealersAcePoint) ? cardPointsText(dealersPoint, dealersAcePoint) : '0')
          }
          if (result && splitBets?.length) {
            addTextToCardTotal('splitRight ', (splitPlayersAcePoint && splitPlayersPoint) ? cardPointsText(splitPlayersPoint, splitPlayersAcePoint) : '0')
            addTextToCardTotal('splitLeft', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
            highlight('splitLeft', result)
            highlight('splitRight', splitBets[0]?.result)
          } else if (result) {
            addTextToCardTotal('player', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
            highlight('player', result)
          }
          if (result) {
            setOnSplitCurrentStatus(false)
            setCurrentClientSeed(generateString(16))
            handleSetLiveStateData(result, betAmount, winningAmount)
            setIsInsuranceEnable(false)
            const newMyBet = { playerBet: payload }
            if (splitBets?.length && splitBets[0]?.result) newMyBet.splitBetData = splitBets[0]
            // updateNewBetList(splitBets[0], myBlackjackTransactions)
            updateNewBetList(newMyBet, myBlackjackTransactions)
            if (splitBets?.length && splitBets[0]?.result) await delay(delayMs)
            setAdvanceGame(false)
            setGameOn(false)
          }
        }
      } catch (e) {
        console.log('e', e)
      }
    } else {
      Stand()
      setSelectedBetId(currentStateOfSplitedGame?.id)
      const payload = {
        data: {
          betId: +currentStateOfSplitedGame?.id,
          currentHandStatus: true
        }
      }
      setOnSplitCurrentStatus(true)
      await dispatch(updateCurrentStatusBlackjackGame({ payload, addToast }))
    }
    setOnDealing(false)
  }, [addToast, standBetBlackjackGame, selectedBetId, delayMs, currentStateOfSplitedGame, myBlackjackTransactions])

  const handleSplitBet = useCallback(async () => {
    setOnDealing(true)
    const data = {
      betId: +selectedBetId
    }
    const payloadData = {
      data
    }
    try {
      const res = await dispatch(splitBetBlackjackGame({ payload: payloadData, addToast }))
      const { payload } = res
      if (typeof payload === 'object') {
        setCurrentStateOfSplitedGame(payload)
        const { splitBets, playerHand, playersAcePoint, playersPoint, isSplit } = payload
        const { playerHand: splitPlayerHand, id } = splitBets[0]
        if (isSplit) { split(); splitServing(true); highlight('splitRight') }
        if (splitBets?.length) {
          const { playersAcePoint: splitPlayersAcePoint, playersPoint: splitPlayersPoint } = splitBets[0] || {}
          addTextToCardTotal('splitRight', (splitPlayersAcePoint && splitPlayersPoint) ? cardPointsText(splitPlayersPoint, splitPlayersAcePoint) : '0')
          addTextToCardTotal('splitLeft', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
        }

        const newCardSplit = CARD_DECK_MAPPING[splitPlayerHand[1][2]][3] - 1

        Hit(newCardSplit, 1)
        await delay(delayMs)

        const newCardPlayer = CARD_DECK_MAPPING[playerHand[1][2]][3] - 1
        Hit(newCardPlayer, 0)
        await delay(delayMs * 0.4)
        // removeHighlight('splitLeft')
        // highlight('splitRight')
        splitServing(false)
        setSelectedBetId(id)
      }
    } catch (e) {
      console.log('e', e)
    }
    setOnDealing(false)
  }, [addToast, splitBetBlackjackGame, selectedBetId, delayMs])

  const handleDoubleBet = useCallback(async () => {
    setOnDealing(true)
    const data = {
      betId: +selectedBetId
    }
    const payloadData = {
      data
    }
    try {
      const res = await dispatch(doubleBetBlackjackGame({ payload: payloadData, addToast }))
      const { payload } = res
      if (typeof payload === 'object') {
        const { playerHand, dealerHand, result, dealersAcePoint, dealersPoint, playersAcePoint, playersPoint, winningAmount, betAmount } = payload
        const cardToDouble = CARD_DECK_MAPPING[playerHand[2][2]][3] - 1
        Hit(cardToDouble)
        await delay(delayMs * 0.8) // Wait for the specified delay
        addTextToCardTotal('player', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
        if (!(Math.min(playersAcePoint, playersPoint) > 21 && result === 'lost')) {
          await delay(delayMs * 0.5)
          await playingDealerCards(dealerHand)
          addTextToCardTotal('dealer', (dealersPoint && dealersAcePoint) ? cardPointsText(dealersPoint, dealersAcePoint) : '0')
        }

        highlight('player', result)

        if (result) {
          setCurrentClientSeed(generateString(16))
          handleSetLiveStateData(result, betAmount, winningAmount)
          setIsInsuranceEnable(false)
          await delay(delayMs) // Wait for the specified delay
          const newMyBet = { playerBet: payload }
          updateNewBetList(newMyBet, myBlackjackTransactions)
          setGameOn(false)
        }
      }
    } catch (e) {
      console.log('e', e)
    }
    setOnDealing(false)
  }, [addToast, doubleBetBlackjackGame, selectedBetId, myBlackjackTransactions, delayMs])

  const handleSetLiveStateData = (result, betAmount, winningAmount) => {
    dispatch(setLiveStatsData({ result, betAmount, winningAmount }))

    // const liveData = {...liveStatsData}
    // if (result === 'won') {
    //   liveData['wins'] = liveStatsData?.wins + 1
    // } else if (result === 'lost') {
    //   liveData['losses'] = liveStatsData?.losses + 1
    // }
    // if (betAmount) liveData.wagered = (+liveData.wagered + +betAmount).toFixed(2)
    // if (winningAmount && betAmount && result !== 'push') liveData.profit += +(+winningAmount - +betAmount).toFixed(2)
    // if (liveData.profit < 0) liveData.profit = 0

    // dispatch(setLiveStatsData(liveData))
  }

  const handleBetAmountChange = useCallback((e) => {
    if (betAmountError?.length) {
      setBetAmountError('')
    }

    let value = e.target.value
    // Remove leading zeros
    value = value.replace(/^0+(?=\d)/, '')

    // Allow only valid decimal numbers
    if (/^\d*\.?\d*$/.test(value)) {
      // Update the state
      const betValue = parseFloat(value) > 0 ? value : 0
      setBetAmount(betValue)
    }
  }, [setBetAmount])

  const halfBetAmount = useCallback(() => {
    const blackJackSetting = systemGameData?.find(game => game?.gameId === currentGameId)
    const minCurrentUnitAmount = +blackJackSetting?.minBet[selectedWallet?.currency?.code]

    if (betAmountError?.length) {
      setBetAmountError('')
    }

    if (parseFloat(betAmount) > 0) {
      const newBetAmount = parseFloat(betAmount) / 2 < minCurrentUnitAmount ? minCurrentUnitAmount : parseFloat(betAmount) / 2
      setBetAmount(newBetAmount.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1'))
    }
  }, [systemGameData, betAmount, selectedWallet?.amount, betAmountError])

  const doubleBetAmount = useCallback(() => {
    const blackJackSetting = systemGameData?.find(game => game?.gameId === currentGameId)
    const maxCurrentUnitAmount = +blackJackSetting?.maxBet[selectedWallet?.currency?.code]
    const currentWAlletBlc = +selectedWallet?.amount

    if (betAmountError?.length) {
      setBetAmountError('')
    }
    const maxAmount = currentWAlletBlc > maxCurrentUnitAmount ? maxCurrentUnitAmount : currentWAlletBlc

    if (parseFloat(betAmount) > 0) {
      const newBetAmount = parseFloat(betAmount) * 2 > maxAmount ? maxAmount : parseFloat(betAmount) * 2
      setBetAmount(newBetAmount.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1'))
    }
  }, [systemGameData, betAmount, selectedWallet?.amount, betAmountError])

  const maxBetAmount = useCallback(() => {
    if (selectedWallet) {
      const blackJackSetting = systemGameData?.find(game => game?.gameId === currentGameId)
      const maxCurrentUnitAmount = +blackJackSetting?.maxBet[selectedWallet?.currency?.code]
      const currentWAlletBlc = +selectedWallet?.amount
      if (betAmountError?.length) {
        setBetAmountError('')
      }
      const maxAmount = currentWAlletBlc > maxCurrentUnitAmount ? maxCurrentUnitAmount : currentWAlletBlc
      setBetAmount(maxAmount.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1') || 0)
    } else {
      setBetAmount(0)
    }
  }, [systemGameData, betAmount, selectedWallet?.amount, betAmountError])

  const handleInsurance = useCallback(async (accept) => {
    const data = {
      betId: +selectedBetId,
      optInsurance: accept
    }
    const payloadData = {
      data
    }
    try {
      const res = await dispatch(placeInsuranceBlackjackGame({ payload: payloadData, addToast }))
      setShowInsurance(false)
      const { payload } = res
      if (typeof payload === 'object') {
        const { dealerHand, result, dealersAcePoint, dealersPoint, playersAcePoint, playersPoint, winningAmount, betAmount, insuranceResult } = payload
        if (insuranceResult) {
          setIsInsuranceEnable(true)
        } else {
          setIsInsuranceEnable(false)
        }
        if (result) {
          playingDealerCards(dealerHand)

          setCurrentClientSeed(generateString(16))
          handleSetLiveStateData(result, betAmount, winningAmount)
          highlight('player', result)
          addTextToCardTotal('dealer', (dealersPoint && dealersAcePoint) ? cardPointsText(dealersPoint, dealersAcePoint) : '0')
          addTextToCardTotal('player', (playersAcePoint && playersPoint) ? cardPointsText(playersPoint, playersAcePoint) : '0')
          setIsInsuranceEnable(false)
          await delay(delayMs) // Wait for the specified delay
          const newMyBet = { playerBet: payload }
          updateNewBetList(newMyBet, myBlackjackTransactions)
          setGameOn(false)
          setOnDealing(false)
        }
      }
    } catch (e) {
      console.log(e)
    }
  }, [showInsurence, selectedBetId, addToast, delayMs, myBlackjackTransactions])

  const playingDealerCards = async (dealerHand, isSplited = false) => {
    setOnDealing(true)
    Stand()
    if (isSplited) {
      removeHighlight('splitRight')
      removeHighlight('splitLeft')
    }
    // Flip the 2nd card of dealer
    const cardToFlip = CARD_DECK_MAPPING[dealerHand[1][2]][3] - 1
    showCard(cardToFlip)
    const { acePoints: newDealerAcePoint, cardPoints: newDealerPoint } = getCardPoints(dealerHand?.slice(0, 2))
    addTextToCardTotal('dealer', (newDealerPoint && newDealerAcePoint) ? cardPointsText(newDealerPoint, newDealerAcePoint) : '0')

    if (dealerHand.length > 2) {
      await delay(delayMs * 0.7) // Wait for the specified delay
      for (let i = 2; i < dealerHand.length; i++) {
        const newCard = CARD_DECK_MAPPING[dealerHand[i][2]][3] - 1
        // Hit for the rest cards with specific delay
        Hit(newCard, isSplited ? 2 : 1)
        await delay(delayMs * 0.75) // Wait for the specified delay
        const { acePoints: newDealerAcePoint, cardPoints: newDealerPoint } = getCardPoints(dealerHand?.slice(0, i + 1))
        addTextToCardTotal('dealer', (newDealerPoint && newDealerAcePoint) ? cardPointsText(newDealerPoint, newDealerAcePoint) : '0')
        if (i !== dealerHand.length - 1) await delay(delayMs * 0.2) // Wait for the specified delay
      }
    }
    // setOnDealing(false)
  }

  const handleToggleInstantBet = useCallback(() => {
    toggleInstantBet(!isInstantBetEnable)
    setIsInstantBetEnable(prev => !prev)
  }, [isInstantBetEnable])

  const handleToggleAnimation = useCallback(() => {
    toggleAnimation(!isAnimationEnable)
    setIsAnimationEnable(prev => !prev)
  }, [isAnimationEnable])

  const handleMaxBtnEnable = useCallback(() => {
    setIsMaxBtnEnable(true)
  })

  const onGameVolumeChange = (volume) => {
    setVolume(volume)
    const soundInfo = { game: 'blackjack', volume }
    dispatch(setGameWiseSounds(soundInfo))
    sessionStorage.setItem('gameSounds', JSON.stringify({ ...gameWiseSounds, [soundInfo.game]: soundInfo.volume }))
  }

  useEffect(() => {
    if (isGameAssetLoaded) setVolume(gameWiseSounds.blackjack)
  }, [isGameAssetLoaded])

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
    <main className='main-section'>
      <section className='game-section blackjack-section'>
        <div className={`container ${!isTheatreMode ? 'shrink-container' : ''}`}>
          <div className='game-wrap overflow-visible'>
            <div className='game-controllers-box pb-4'>
              <div className='form-box'>
                <div className='row main-row g-xl-3 g-2'>
                  <div className='col-sm-12 main-column'>
                    <label className='form-label'>{t('input.amount')}</label>
                    <div className='input-group'>
                      <input type='number' className='form-control input-coin' style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }} value={betAmount} onChange={handleBetAmountChange} disabled={gameOn} />
                      {/* <span className='icon' style={{ right: '7.7rem' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                      <span className={`addon addon-right addon-double cursor-pointer ${isMaxBtnEnable ? 'addon-max' : ''}`}>
                        <button type='button' className='input-btn' onClick={halfBetAmount} disabled={gameOn}>
                          <span className='text'>{t('input.half')}</span>
                        </button>
                        <button type='button' className='input-btn' onClick={doubleBetAmount} disabled={gameOn}>
                          <span className='text'>{t('input.double')}</span>
                        </button>
                        {isMaxBtnEnable && (
                          <button type='button' className='input-btn' onClick={maxBetAmount} disabled={gameOn}>
                            <span className='text'>{t('input.max')}</span>
                          </button>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className='col-sm-12 main-column'>
                    <div className='row g-xl-3 g-2'>
                      {!showInsurence
                        ? (
                          <>
                            <div className='col-6'>
                              <button type='button' className='btn primary-btn w-100' disabled={!gameOn || onDealing} onClick={handleHitBet}>
                                <span className='text'>{t('buttons.hit')}</span>
                                <span className='icon'>
                                  <HitIcon />
                                </span>
                              </button>
                            </div>
                            <div className='col-6'>
                              <button type='button' className='btn primary-btn w-100' disabled={!gameOn || onDealing} onClick={handleStandBet}>
                                <span className='text'>{t('buttons.stand')}</span>
                                <span className='icon'>
                                  <StandIcon />
                                </span>
                              </button>
                            </div>
                            <div className='col-6'>
                              <button type='button' className='btn primary-btn w-100' disabled={!gameOn || !currentStateOfGame?.canSplit || advanceGame || !!currentStateOfSplitedGame?.splitBets?.length || onDealing || isInsurenceEnable} onClick={handleSplitBet}>
                                <span className='text'>{t('buttons.split')}</span>
                                <span className='icon'>
                                  <SplitIcon />
                                </span>
                              </button>
                            </div>
                            <div className='col-6'>
                              <button type='button' className='btn primary-btn w-100' disabled={!gameOn || !currentStateOfGame?.canDouble || advanceGame || !!currentStateOfSplitedGame?.splitBets?.length || onDealing || isInsurenceEnable} onClick={handleDoubleBet}>
                                <span className='text'>{t('buttons.double')}</span>
                                <span className='icon'>
                                  <DoubleIcon />
                                </span>
                              </button>
                            </div>
                          </>
                          )
                        : (
                          <>
                            <div className='col-12' style={{ marginBottom: '-1rem' }}>
                              <label className='form-label'>{t('buttons.insurance')}</label>
                            </div>
                            <div className='col-12'>
                              <button type='button' className='btn primary-btn w-100' onClick={() => handleInsurance(true)}>
                                <span className='text'>{t('buttons.acceptInsurance')}</span>
                              </button>
                            </div>
                            <div className='col-12'>
                              <button type='button' className='btn primary-btn w-100' onClick={() => handleInsurance(false)}>
                                <span className='text'>{t('buttons.noInsurance')}</span>
                              </button>
                            </div>
                          </>
                          )}
                    </div>
                  </div>
                  <div className='col-sm-12 main-column'>
                    {token
                      ? <button type='button' className='btn primary-btn w-100 play-btn' onClick={handlePlaceBet} disabled={!isGameUILoaded || gameOn || showInsurence || onDealing}>{t('buttons.play')}</button>
                      : <button type='button' className='btn primary-btn w-100 play-btn' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.play')}</button>}
                  </div>
                </div>
                <WonderGirlSection altImg='/assets/images/stock-images/blackjack-girl-img.png' />
                {/* <div className='img-box'>
                  <img src='/assets/images/stock-images/blackjack-girl-img.png' className='img-fluid d-block mx-auto' alt='Img' />
                </div> */}
              </div>
            </div>
            <div className='game-box'>
              <BlackJackContainer setIsGameAssetLoaded={setIsGameAssetLoaded} isGameAssetLoaded={isGameAssetLoaded} setIsGameUILoaded={setIsGameUILoaded} />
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
                        value={`${gameWiseSounds.blackjack}`}
                        onChange={(e) => onGameVolumeChange(e?.target?.value)}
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
                  <li>
                    <a onClick={() => isMaxBtnEnable && setIsMaxBtnEnable(false)} className={`dropdown-item ${isMaxBtnEnable ? 'active' : ''}`} data-bs-toggle={isMaxBtnEnable ? '' : 'modal'} data-bs-target='#maxBetModal'>
                      <span className='icon'>
                        <FireIcon />
                      </span>
                      <span className='text'>{t('gameFooter.settingMenuList.maxBet')}</span>
                    </a>
                  </li>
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
              <button type='button' className='btn text-btn' data-bs-toggle='modal' data-bs-target='#liveStatsModal' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.liveStats')} onClick={() => handleLiveStatsVisibilityChange(true)}>
                <GraphIcon />
              </button>
              <button type='button' className='btn text-btn' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.favs')} onClick={favoriteGameHandler}>
                {isCurrentGameFav ? <StarFillIcon /> : <StarIcon />}
              </button>
            </div>
            <div className='logo-box'>
              <img src='/assets/images/logo/logo-1.png' className='img-fluid d-block mx-auto' alt='Brand Logo' />
            </div>
            <div className='btn-box'>
              <button type='button' className='btn text-btn' data-bs-toggle='modal' data-bs-target='#fairnessModal'>{t('gameFooter.fairness')}</button>
            </div>
          </div>
          <AboutCurrentGame currentGame='Blackjack' />
          <div className='game-bet-list-mobile'>
            <HighlightedBetsSection />
          </div>
        </div>
      </section>

      {/* MAX BET MODAL START */}
      <GamePopup id='maxBetModal' title={t('gameFooter.settingMenuList.maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>

      {/* GAME INFO MODAL START */}
      <GamePopup id='gameInfoModal' title={t('gameFooter.settingMenuList.gameInfo')}>
        <GameRuleContent game='blackjack' />
      </GamePopup>

      {/* HOTKEYS MODAL START */}
      <GamePopup id='hotkeysModal' title='Hot keys'>
        <HotKeysContent />
      </GamePopup>

      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('gameFooter.fairness')}>
        <FairnessContent
          currentClientSeed={currentClientSeed || ''}
          setCurrentClientSeed={setCurrentClientSeed}
          lastMyBet={myBlackjackTransactions?.rows[0]}
          nextServerSeedHash={nextServerSeed}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='BlackJack'
          generateClientSeed={() => {}}
        />
      </GamePopup>
    </main>
  )
}

export default BlackjackGame
