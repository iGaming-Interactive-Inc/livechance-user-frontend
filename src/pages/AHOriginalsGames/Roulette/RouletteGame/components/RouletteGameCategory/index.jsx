import React, { useCallback, useEffect } from 'react'
import { NavLink, useHistory } from 'react-router-dom'
import '../../roulette.scss'
import { useDispatch, useSelector } from 'react-redux'
import ImageLazyLoad from '../../../../../../components/ImageLazyLoad'
import { ROUTE_PATHS } from '../../../../../../utils/constants'
import { setSelectedCasinoGame } from '../../../../../../redux-store/redux-slices/Games/casinoGame'
import { getAllCasinoGameFromProvider } from '../../../../../../redux-store/redux/thunk/Games/casinoGame'
import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'
import { capitalize } from 'lodash'

const RouletteGameCategory = () => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const { casinoGameList } = useSelector(state => state.casinoGame)

  useEffect(() => {
    dispatch(getAllCasinoGameFromProvider({ gameCategory: 'Live Roulette', offset: 0, limit: 20 }))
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
        <div className='container'>
          <h3 style={{ color: '#ffffff' }}>Roulette</h3>
          <div className='casino-container'>
            <div className='theme-card-wrap'>
              <div className='theme-card'>
                <div className='casino-img-wrap'>
                  <NavLink to={ROUTE_PATHS.ROULETTE} className='img-box'>
                    <ImageLazyLoad
                      src='https://after-hour-staging-storage.s3.ap-south-1.amazonaws.com/game_images/AHGameIcon_Roulette_5f977ea5-79e4-412a-b027-0e3c4afd203a.jpeg'
                      placeholderImg='/assets/images/stock-images/girl-1.png'
                      className='img-fluid'
                      alt='Img'
                    />
                    <div className='card-overlay'>
                      <h4>{capitalize('play now')}</h4>
                    </div>
                  </NavLink>
                </div>
              </div>
            </div>
            {casinoGameList?.['Live Roulette']?.rows?.map((game, i) => {
              return (
                <div key={game.id} className='theme-card-wrap'>
                  <div className='theme-card'>
                    <div className='casino-img-wrap'>
                      <div type='button' onClick={() => goToPlayGamePage(game)} data-bs-toggle={isLoggedIn || (!isLoggedIn && game?.hasDemo) ? '' : 'modal'} data-bs-target={isLoggedIn || (!isLoggedIn && game?.hasDemo) ? '' : '#loginModal'} className='img-box'>
                        <ImageLazyLoad
                          src={game?.image}
                          placeholderImg='/assets/images/stock-images/livechance-fallback.png'
                          className='img-fluid'
                          alt='Img'
                        />
                        <div className='card-overlay'>
                          <h4>{capitalize('play now')}</h4>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}

export default RouletteGameCategory
