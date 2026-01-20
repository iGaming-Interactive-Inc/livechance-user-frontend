import React, { useState, memo, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams } from 'react-router-dom'
import Loader from '../../components/Loader'
import { MaximizeIcon, MinimizeIcon, StarFillIcon, StarIcon } from '../../icons'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { getSelectedCasinoGame } from '../../redux-store/redux/thunk/Games/casinoGame'
import './home.scss'
import { addFavoriteGame, removeFavoriteGame, launchTequityGame } from '../../redux-store/redux/thunk/game'
import { setShowSideBetList } from '../../redux-store/redux-slices/settings'
import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'
import { LOADER, ORIGINAL_GAME_PROVIDER, ROUTE_PATHS } from '../../utils/constants'

const HomeCasinoGamePlay = () => {
  const [iframeLoading, setIframeLoading] = useState(true)
  const [isTheatreMode, setIsTheatreMode] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [gameUrl, setGameUrl] = useState('')

  const dispatch = useDispatch()
  const token = getAuthToken()
  const { gameId, gameCode } = useParams()

  const { selectedCasinoGame } = useSelector(state => state.casinoGame)
  const { selectedWallet } = useSelector(state => state?.user || {})
  const isGameFav = selectedCasinoGame?.isFavorite ?? false
  const { hasDemo } = selectedCasinoGame || {}

  // Check if game is from Tequity Originals by provider name
  const isOriginalGame = selectedCasinoGame?.provider?.name?.toLowerCase() === ORIGINAL_GAME_PROVIDER

  // Generate game URL for Vegas games
  const generateVegasGameUrl = (isDemo) => {
    // Get configuration from environment variables
    const siteId = process.env.REACT_APP_VEGAS_SITE_ID
    const gameLaunchBaseUrl = process.env.REACT_APP_VEGAS_GAME_LAUNCH_BASE_URL

    if (!siteId || !gameLaunchBaseUrl) {
      setIframeLoading(false)
      return
    }

    // Get platform automatically
    const userAgent = navigator.userAgent.toLowerCase()
    const platform = /mobile|android|iphone|ipad|phone/i.test(userAgent) ? 'mobile' : 'desktop'

    let coinType
    switch (selectedWallet?.currency?.code) {
      case 'SC':
        coinType = 'sweepcoins'
        break
      case 'GC':
        coinType = 'goldcoins'
        break
      default:
        coinType = ''
        break
    }

    // Get amount type based on demo mode
    const amountType = isDemo ? 'demo' : coinType

    try {
      // Build URL manually to avoid encoding
      const queryParams = [
        `game_config_id=${gameCode}`,
        `site_id=${siteId}`,
        `token=${token}`,
        'language=en',
        `platform=${platform}`,
        `amount_type=${amountType}`,
        `lobby_url=${process.env.REACT_APP_APP_USER_FRONTEND_URL}${ROUTE_PATHS.CASINO}`
      ].join('&')
      const url = `${gameLaunchBaseUrl}/?${queryParams}`
      console.log({ url })
      setGameUrl(url)
      setIframeLoading(false)
    } catch (error) {
      console.error('❌ Failed to generate game URL:', error)
      setIframeLoading(false)
    }
  }

  // Generate game URL for Tequity Originals games via backend API
  const generateTequityGameUrl = async (isDemo) => {
    try {
      console.log('🎮 Launching Tequity game:', gameCode)

      const currency = selectedWallet?.currency?.code?.toLowerCase() || 'usd'
      const userAgent = navigator.userAgent.toLowerCase()
      const device = /mobile|android|iphone|ipad|phone/i.test(userAgent) ? 'mobile' : 'desktop'

      // Call backend launch endpoint
      const response = await dispatch(launchTequityGame({
        gameCode,
        currency,
        funMode: isDemo,
        lang: 'en',
        device,
        jurisdiction: null
      }))

      const { payload } = response

      if (payload && (payload?.launchUrl || payload?.result?.launchUrl)) {
        const url = `${payload?.launchUrl}&theme=livechance` || `${payload?.result?.launchUrl}&theme=livechance`
        console.log('✅ Tequity launch URL received:', url)
        setGameUrl(url)
        setIframeLoading(false)
      } else {
        console.error('❌ Tequity launch failed:', payload)
        setIframeLoading(false)
      }
    } catch (error) {
      console.error('❌ Error launching Tequity game:', error)
      setIframeLoading(false)
    }
  }

  // Main game URL generation dispatcher
  const generateGameUrl = (isDemo) => {
    if (isOriginalGame) {
      console.log('🎯 Detected Tequity Originals game')
      generateTequityGameUrl(isDemo)
    } else {
      console.log('🎯 Detected Vegas Software game')
      generateVegasGameUrl(isDemo)
    }
  }

  useEffect(() => {
    if (!token && hasDemo) setIsDemoMode(true)
    if ((token && selectedWallet?.currency?.code) || (!token && hasDemo)) {
      if (Number(selectedCasinoGame?.id) === Number(gameId)) {
        generateGameUrl(!token && hasDemo)
      }
    }
  }, [token, hasDemo, gameCode, selectedWallet?.currency?.code, selectedCasinoGame, gameId])

  useEffect(() => {
    (async () => {
      // Check if the currently selected casino game in Redux doesn't match the game ID from URL params
      if (Number(selectedCasinoGame?.id) !== Number(gameId)) {
        // Fetch the correct game data from API using the gameCode and pagination params
        const { payload: { res } } = await dispatch(getSelectedCasinoGame({ gameId }))
        // Update Redux store with the fetched game data (first row from results)
        dispatch(setSelectedCasinoGame(res?.rows?.[0]))
      }
    })()
  }, [selectedCasinoGame])

  const handleIframeLoad = () => {
    setIframeLoading(false)
  }

  useEffect(() => {
    dispatch(setShowSideBetList(false))
    // Add the class to the body when the component mounts
    document.body.classList.add('home-casino-iframe-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('home-casino-iframe-styles')
    }
  }, [])

  const favoriteGameHandler = (e) => {
    e?.stopPropagation()
    const game = { id: gameId, isFavorite: false }
    if (isGameFav) {
      dispatch(removeFavoriteGame({ game, gameData: selectedCasinoGame }))
    } else {
      dispatch(addFavoriteGame({ game, gameData: selectedCasinoGame }))
    }
  }

  const handleDemoModeChange = () => {
    setIsDemoMode(prev => !prev)
    generateGameUrl(!isDemoMode)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }, [])

  return (
    <section className='custom-wrapper'>
      <div className='game-section blackjack-section'>
        <div className={`${!isTheatreMode ? 'shrink-container' : ''}`}>
          <div className='game-wrap overflow-visible'>
            <div className='casino-iframe-container'>
              {iframeLoading && !gameUrl && <Loader component={LOADER.CASINO_GAME_PAGE} />}
              <iframe
                src={gameUrl}
                loading='eager'
                onLoad={handleIframeLoad}
                style={{ display: iframeLoading ? 'none' : 'block' }}
                className='mx-auto'
              />
            </div>
          </div>
          {!isOriginalGame && (
            <div className='footer-controllers-box justify-content-between d-flex position-relative'>
              <div className='col-auto align-self-center border-end border-dark border-2 d-flex align-items-center pe-3'>
                <button type='button' className='btn text-btn d-none d-md-block' onClick={() => setIsTheatreMode(prev => !prev)} data-placement='top' data-toggle='tooltip' title='Theater'>
                  {isTheatreMode ? <MaximizeIcon /> : <MinimizeIcon />}
                </button>
                <button type='button' className='btn text-btn' data-placement='top' data-toggle='tooltip' title='fav' onClick={favoriteGameHandler}>
                  {isGameFav ? <StarFillIcon /> : <StarIcon />}
                </button>
                <div className='form-check form-switch'>
                  <input className='form-check-input' type='checkbox' role='switch' id='flexSwitchCheckDefault' disabled={!hasDemo} value={isDemoMode} onChange={handleDemoModeChange} />
                  <label className='form-check-label' htmlFor='flexSwitchCheckDefault'>{!isDemoMode ? 'Demo Mode' : 'Game Mode'}</label>
                </div>
              </div>

              <div className='logo-box'>
                <img src='/assets/images/logo/logo-icon.svg' className='img-fluid d-block mx-auto' alt='Brand Logo' />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default memo(HomeCasinoGamePlay)
