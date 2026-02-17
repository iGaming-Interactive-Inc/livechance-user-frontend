import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
// import { capitalize } from 'lodash'
import AllGamesCard from '../../components/GamesCard'
import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'
import { getRecentlyPlayedGames } from '../../redux-store/redux/thunk/game'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { gameDefaultDetails, ORIGINAL_GAME_PROVIDER, ROUTE_PATHS } from '../../utils/constants'

const limit = 20
const getIcon = (name) => gameDefaultDetails.find(g => g.name === name)?.gameSquareIcon
const customGamesPage = {
  // crash: { path: ROUTE_PATHS.CRASH_GAME, imgUrl: getIcon('crash') },
  // blackjack: { path: ROUTE_PATHS.BLACKJACK_GAME, imgUrl: getIcon('blackjack') },
  // roulette: { path: ROUTE_PATHS.ROULETTE, imgUrl: getIcon('roulette') },
  // dice: { path: ROUTE_PATHS.DICE_GAME, imgUrl: getIcon('dice') },
  atomicRoulette: { path: ROUTE_PATHS.ATOMIC_ROULETTE, imgUrl: getIcon('atomic_roulette') },
  atomic_roulette: { path: ROUTE_PATHS.ATOMIC_ROULETTE, imgUrl: getIcon('atomic_roulette') },
  'atomic-roulette': { path: ROUTE_PATHS.ATOMIC_ROULETTE, imgUrl: getIcon('atomic_roulette') }
}

const GAME_TYPES = {
  CUSTOM: 'custom',
  CASINO: 'casino'
}

// Helpers to identify Atomic Roulette game by various naming conventions
const isAtomicRouletteName = (name = '') => {
  const norm = String(name).toLowerCase().replace(/[\s_-]/g, '')
  return norm === 'atomicroulette'
}

const isAtomicRouletteGame = (game = {}) => {
  return isAtomicRouletteName(game?.gameCode) || isAtomicRouletteName(game?.gameName) || isAtomicRouletteName(game?.name)
}

const RecentlyPlayedGamesSection = () => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const { recentlyPlayedGames } = useSelector(state => state.games)
  const [recentGames, setRecentGames] = useState([])

  const normalizeGameName = (name = '') => name.replace('-game', '').toLowerCase()

  const goToPlayGamePage = useCallback(async (gameData) => {
    const { gameCode, gameId } = gameData
    if (isLoggedIn) {
      dispatch(setSelectedCasinoGame(gameData))
      history.push(`/casino/play-game/${gameId}/${gameCode}`)
    }
  }, [isLoggedIn])

  useEffect(() => {
    if (recentlyPlayedGames?.rows?.length > 0) {
      const uniqueIds = [...new Set(recentlyPlayedGames.rows.map((it) => it.gameId))]
      const recGames = uniqueIds.map((id) => recentlyPlayedGames.rows.find((it) => it.gameId === id)).map(game => {
        if (game?.type === GAME_TYPES.CASINO && game?.provider?.name === ORIGINAL_GAME_PROVIDER) {
          const detail = gameDefaultDetails.find(g => g.name === game.gameCode)
          if (detail) {
            return { ...game, image: detail.gameSquareIcon }
          }
        }
        return game
      })
      // Exclude Atomic Roulette from Recently Played list
      setRecentGames(recGames.filter(g => !isAtomicRouletteGame(g)))
    }
  }, [recentlyPlayedGames])

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('home-wrap-styles')
    dispatch(getRecentlyPlayedGames({ offset: 0, limit }))
    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('home-wrap-styles')
    }
  }, [])

  const onCustomGameClick = (game) => {
    const norm = normalizeGameName(game?.gameName)
    history.push(customGamesPage[norm]?.path)
  }

  return (
    <section className='main-section'>
      <section className='home-filter-section'>
        <div className='container'>
          <h2 className='text-white mb-2'>Recently Played Games</h2>
          <div className='casino-container'>
            {recentlyPlayedGames?.count
              ? recentGames?.map(game => {
                  if (/* game?.type === GAME_TYPES.CUSTOM */!game?.image) {
                    const key = `${GAME_TYPES.CUSTOM}${game?.gameId}`
                    const norm = normalizeGameName(game?.gameName)
                    const img = customGamesPage[norm]?.imgUrl
                    const path = customGamesPage[norm]?.path
                    const item = { id: key, image: img, path, hasDemo: true }
                    return (
                      <AllGamesCard
                        key={key}
                        item={item}
                        onGamePlayRedirect={(it) => { if (it?.path) onCustomGameClick(game) }}
                        cardClasses='casino-card'
                        isLoggedIn={isLoggedIn}
                      />
                    )
                  }
                  return (
                    <AllGamesCard
                      key={`${GAME_TYPES.CASINO}${game?.gameId}`}
                      item={game}
                      onGamePlayRedirect={goToPlayGamePage}
                      cardClasses='casino-card'
                      isLoggedIn={isLoggedIn}
                    />
                  )
                })
              : null}
          </div>
          {!recentlyPlayedGames?.count && <div className='d-flex justify-content-center mt-5 text-white h4'>No games found.</div>}
        </div>
      </section>
    </section>
  )
}

export default RecentlyPlayedGamesSection
