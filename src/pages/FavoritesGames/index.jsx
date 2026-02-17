import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
// import { capitalize } from 'lodash'
import AllGamesCard from '../../components/GamesCard'
import Loader from '../../components/Loader'
import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'
import { getAllFavoriteGames } from '../../redux-store/redux/thunk/game'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { gameDefaultDetails, LOADER, ORIGINAL_GAME_PROVIDER, ROUTE_PATHS } from '../../utils/constants'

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

// Helpers to identify Atomic Roulette entries
const isAtomicRouletteName = (name = '') => {
  const norm = String(name).toLowerCase().replace(/[\s_-]/g, '')
  return norm === 'atomicroulette'
}

const isAtomicRouletteFavItem = (item = {}) => {
  if (item?.Game) {
    return isAtomicRouletteName(item?.Game?.name || item?.name)
  }
  if (item?.CasinoGame) {
    return isAtomicRouletteName(item?.CasinoGame?.gameCode || item?.CasinoGame?.name)
  }
  return false
}
const favoritesGamesSection = () => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const [offset, setOffset] = useState(20)
  const [favGamesToShow, setFavGameToShow] = useState(null)
  const { favoriteGames, loading: favLoading } = useSelector(state => state.games)

  const goToPlayGamePage = useCallback(async (gameData) => {
    const { gameCode, id } = gameData
    if (isLoggedIn) {
      dispatch(setSelectedCasinoGame(gameData))
      history.push(`/casino/play-game/${id}/${gameCode}`)
    }
  }, [isLoggedIn])

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('home-wrap-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('home-wrap-styles')
    }
  }, [])

  useEffect(() => {
    if (favoriteGames) {
      const custom = favoriteGames?.customGames?.rows || []
      const casino = favoriteGames?.casinoGames?.rows || []
      const mappedCasino = casino.map(game => {
        if (game?.CasinoGame?.provider?.name === ORIGINAL_GAME_PROVIDER) {
          const detail = gameDefaultDetails.find(g => g.name === game.CasinoGame.gameCode)
          if (detail) {
            return { ...game, CasinoGame: { ...game.CasinoGame, image: detail.gameSquareIcon } }
          }
        }
        return game
      })
      // Exclude Atomic Roulette from both custom and casino favorites
      const customFiltered = custom.filter(it => !isAtomicRouletteFavItem(it))
      const mappedCasinoFiltered = mappedCasino.filter(it => !isAtomicRouletteFavItem(it))
      setFavGameToShow([...customFiltered, ...mappedCasinoFiltered])
    }
  }, [favoriteGames])

  const fetchMore = () => {
    dispatch(getAllFavoriteGames({ offset, limit }))
    setOffset(prev => prev + limit)
  }

  const onCustomGameClick = (game) => {
    const normalizedName = game?.name?.replace('-game', '')?.toLowerCase()
    const page = customGamesPage[normalizedName]
    history.push(page.path)
  }
  const normalizeGameName = (name = '') => name.replace('-game', '').toLowerCase()
  return (
    <section className='main-section'>
      <section className='home-filter-section'>
        <div className='container'>
          <h2 className='text-white mb-2'>Favorites Games</h2>
          <div className='casino-container'>
            {favGamesToShow?.length
              ? favGamesToShow?.map(game => {
                  if (game?.Game) {
                    const norm = normalizeGameName(game?.Game?.name)
                    const img = customGamesPage[norm]?.imgUrl
                    const path = customGamesPage[norm]?.path
                    const item = { id: `fav-custom-${norm}`, image: img, path, hasDemo: true }
                    return (
                      <AllGamesCard
                        key={item.id}
                        item={item}
                        onGamePlayRedirect={(it) => { if (it?.path) onCustomGameClick({ name: game?.Game?.name }) }}
                        cardClasses='casino-card'
                        isLoggedIn={isLoggedIn}
                      />
                    )
                  }
                  const casinoGame = game?.CasinoGame
                  return (
                    <AllGamesCard
                      key={casinoGame?.id}
                      item={casinoGame}
                      onGamePlayRedirect={goToPlayGamePage}
                      cardClasses='casino-card'
                      isLoggedIn={isLoggedIn}
                    />
                  )
                })
              : null}
          </div>

          {!favGamesToShow?.length && <div className='d-flex justify-content-center mt-5 text-white h4'>No games found.</div>}

          {Boolean(favGamesToShow?.length) && (
            <button
              className='btn btn-outline-primary d-flex mx-auto my-2 pt-2 px-4'
              disabled={favoriteGames?.casinoGames?.rows?.length >= favoriteGames?.casinoGames?.count}
              onClick={() => {
                if (favoriteGames?.casinoGames?.rows?.length < favoriteGames?.casinoGames?.count) {
                  fetchMore()
                }
              }}
            >
              {favLoading
                ? (
                  <div style={{ width: '60px' }}>
                    <Loader component={LOADER.TABLE_CELL} />
                  </div>
                  )
                : 'Load More'}
            </button>
          )}
        </div>
      </section>
    </section>
  )
}

export default favoritesGamesSection
