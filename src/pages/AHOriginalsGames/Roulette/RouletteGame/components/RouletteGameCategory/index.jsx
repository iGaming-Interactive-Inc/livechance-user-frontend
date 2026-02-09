import React, { useCallback, useEffect } from 'react'
import { useHistory } from 'react-router-dom'
import '../../roulette.scss'
import { useDispatch, useSelector } from 'react-redux'
import { gameDefaultDetails, ROUTE_PATHS } from '../../../../../../utils/constants'
import { setSelectedCasinoGame } from '../../../../../../redux-store/redux-slices/Games/casinoGame'
import { getAllCasinoGameFromProvider } from '../../../../../../redux-store/redux/thunk/Games/casinoGame'
import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import AllGamesCard from '../../../../../../components/GamesCard'

const RouletteGameCategory = () => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const { casinoGameList } = useSelector(state => state.casinoGame)

  useEffect(() => {
    dispatch(getAllCasinoGameFromProvider({ name: 'roulette', offset: 0 }))
  }, [])

  const goToPlayGamePage = useCallback(async (gameData) => {
    const { gameCode, hasDemo, id } = gameData
    if (isLoggedIn || (!isLoggedIn && hasDemo)) {
      dispatch(setSelectedCasinoGame(gameData))
      history.push(`/casino/play-game/${id}/${gameCode}`)
    }
  }, [isLoggedIn])

  return (
    <main className='main-section original-games-category mt-4'>
      <section>
        <div className='container'>
          <h2 className='text-white mb-4'>Roulette</h2>
          <div className='casino-container'>
            <AllGamesCard
              item={{ id: 'custom-roulette', image: gameDefaultDetails.find(g => g.name === 'roulette')?.nameUrl, path: ROUTE_PATHS.ROULETTE, hasDemo: true }}
              onGamePlayRedirect={(it) => { if (it?.path) history.push(it.path) }}
              cardClasses='casino-card'
              isLoggedIn={isLoggedIn}
            />
            {casinoGameList?.rows?.map((game) => (
              <AllGamesCard
                key={game.id}
                item={game}
                onGamePlayRedirect={goToPlayGamePage}
                cardClasses='casino-card'
                isLoggedIn={isLoggedIn}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default RouletteGameCategory
