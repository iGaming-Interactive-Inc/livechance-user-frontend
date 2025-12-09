import React, { useCallback, useEffect } from 'react'
import { useHistory } from 'react-router-dom'
import '../blackjack.scss'
import { gameDefaultDetails, ROUTE_PATHS } from '../../../../../utils/constants'
import { useDispatch, useSelector } from 'react-redux'
import { getAllCasinoGameFromProvider } from '../../../../../redux-store/redux/thunk/Games/casinoGame'
import { getAuthToken } from '../../../../../utils/common-services/cookie.services'
import { setSelectedCasinoGame } from '../../../../../redux-store/redux-slices/Games/casinoGame'
import AllGamesCard from '../../../../../components/GamesCard'

const BlackjackGameCategory = () => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const { casinoGameList } = useSelector(state => state.casinoGame)

  useEffect(() => {
    dispatch(getAllCasinoGameFromProvider({ gameCategory: 'Live Blackjack', offset: 0, limit: 20 }))
  }, [])

  const goToPlayGamePage = useCallback(async (gameData) => {
    const { gameCode, hasDemo, id } = gameData
    if (isLoggedIn || (!isLoggedIn && hasDemo)) {
      dispatch(setSelectedCasinoGame(gameData))
      history.push(`/casino/play-game/${id}/${gameCode}`)
    }
  }, [isLoggedIn])

  return (
    <main className='main-section'>
      <section>
        <div className='custom-wrapper '>
          <h3 style={{ color: '#ffffff' }}>Blackjack</h3>
          <div className='casino-container'>
            <AllGamesCard
              item={{ id: 'custom-blackjack', image: gameDefaultDetails[2]?.nameUrl, path: ROUTE_PATHS.BLACKJACK_GAME, hasDemo: true }}
              onGamePlayRedirect={(it) => { if (it?.path) history.push(it.path) }}
              cardClasses='casino-card'
              isLoggedIn={isLoggedIn}
            />
            {casinoGameList?.['Live Blackjack']?.rows?.map((game) => (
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

export default BlackjackGameCategory
