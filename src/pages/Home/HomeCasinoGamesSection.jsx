import React, { useCallback, useState } from 'react'
import ImageLazyLoad from '../../components/ImageLazyLoad'
import { useHistory } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { getAllCasinoGameFromProvider } from '../../redux-store/redux/thunk/Games/casinoGame'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'

const limit = 20
const HomeCasinoGamesSection = ({ casinoGameList, selectedFilter, casinoListLoading }) => {
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const history = useHistory()
  const [offset, setOffset] = useState(20)

  const goToPlayGamePage = useCallback(async (gameData) => {
    const { gameCode, hasDemo, id } = gameData
    if (isLoggedIn || (!isLoggedIn && hasDemo)) {
      dispatch(setSelectedCasinoGame(gameData))
      history.push(`/casino/play-game/${id}/${gameCode}`)
    }
  }, [isLoggedIn])

  const fetchMore = () => {
    dispatch(getAllCasinoGameFromProvider({ gameCategory: selectedFilter, offset, limit }))
    setOffset(prev => prev + limit)
  }

  return (
    <section className='home-filter-section'>
      <div className='container'>
        <div className='casino-container'>
          {casinoGameList?.rows?.map(game => (
            <div className='casino-game' type='button' key={game.id} onClick={() => goToPlayGamePage(game)} data-bs-toggle={isLoggedIn || (!isLoggedIn && game?.hasDemo) ? '' : 'modal'} data-bs-target={isLoggedIn || (!isLoggedIn && game?.hasDemo) ? '' : '#loginModal'}>
              <ImageLazyLoad
                src={game?.image}
                placeholderImg='/assets/images/stock-images/livechance-fallback.png'
              />
              <div className='live-player'>
                {/* <span /> */}
                {/* <div className='mx-1 text-white fw-bold'> 10 </div> */}
                {/* <div className='text-white'>{game.gameName}</div> */}
              </div>
            </div>
          ))}
        </div>
        <button
          className={`btn btn-outline-primary d-flex mx-auto my-2 pt-2 px-4 ${casinoGameList?.rows?.length >= casinoGameList?.count ? 'd-none' : ''} `}
          disabled={casinoGameList?.rows?.length >= casinoGameList?.count}
          onClick={() => {
            if (casinoGameList?.rows?.length < casinoGameList?.count) {
              fetchMore()
            }
          }}
        >
          {casinoListLoading
            ? (
              <div style={{ width: '60px' }}>
                <Loader component={LOADER.TABLE_CELL} />
              </div>
              )
            : 'Load More'}
        </button>
      </div>
    </section>
  )
}

export default HomeCasinoGamesSection
