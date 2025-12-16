import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useParams } from 'react-router-dom'
import ContentNotFound from '../../../components/ContentNotFound'
import AllGamesCard from '../../../components/GamesCard'
import { setSelectedCasinoGame } from '../../../redux-store/redux-slices/Games/casinoGame'
import { getAllCasinoPageGames } from '../../../redux-store/redux/thunk/Games/casinoGame'
import { getAuthToken } from '../../../utils/common-services/cookie.services'
import { giveNamesInProperFormat } from '../../../utils/common-functions'

const CasinoGamesCategoryWise = () => {
  const dispatch = useDispatch()
  const history = useHistory()
  const isLoggedIn = getAuthToken()
  const params = useParams()

  const [games, setGames] = useState([])

  const { casinoPageGamesList } = useSelector(state => state.casinoGame)

  const getCategoryName = () => {
    switch (params.gameCategory) {
      case 'slots':
        return 'Slots'
      case 'game-show':
        return 'Live Dealers'
      default:
        return giveNamesInProperFormat(params.gameCategory)
    }
  }

  const goToPlayGamePage = useCallback(
    async (gameData) => {
      const { gameCode, hasDemo, id } = gameData
      if (isLoggedIn || (!isLoggedIn && hasDemo)) {
        dispatch(setSelectedCasinoGame(gameData))
        history.push(`/casino/play-game/${id}/${gameCode}`)
      }
    },
    [isLoggedIn]
  )

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [params.gameCategory])

  useEffect(() => {
    const payload = {
      offset: 0
    }
    const gameCategory = params.gameCategory

    if (gameCategory === 'slots') {
      payload.gameCategory = gameCategory
    } else if (gameCategory === 'game-show') {
      payload.gameCategory = 'live_dealers'
    } else if (gameCategory === 'baccarat') {
      payload.name = 'baccarat'
    } else if (gameCategory === 'blackjack-category') {
      payload.name = 'blackjack'
    } else if (gameCategory === 'roulette') {
      payload.name = 'roulette'
    }

    dispatch(getAllCasinoPageGames(payload))
  }, [params.gameCategory])

  useEffect(() => {
    setGames(casinoPageGamesList?.rows)
  }, [casinoPageGamesList])

  return (
    <>
      <section className='main-section'>
        <section className='home-filter-section'>
          <div className='container'>
            <h2 className='text-white mb-4'>{getCategoryName(params.gameCategory)}</h2>
            {games?.length &&
              <section className='global-casino-section mb-2 pb-2'>
                {games?.length === 0
                  ? (
                    <ContentNotFound message='No Result Found!!!' />
                    )
                  : (
                    <div className='card-group'>
                      {games?.map((game) => {
                        return (
                          <AllGamesCard
                            key={game?.id}
                            game={game}
                            item={game}
                            onGamePlayRedirect={goToPlayGamePage}
                            cardClasses='casino-card'
                            isLoggedIn={isLoggedIn}
                          />
                        )
                      })}
                    </div>
                    )}
              </section>}
          </div>
        </section>
      </section>

    </>
  )
}

export default CasinoGamesCategoryWise
