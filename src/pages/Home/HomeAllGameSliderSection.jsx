import { useEffect, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useHistory } from 'react-router-dom'
import Slider from 'react-slick'
import { getAllCasinoPageGames } from '../../redux-store/redux/thunk/Games/casinoGame'
import { LeftIcon, RightIcon, SlotIcon, SlotsIcon } from '../../icons'
import { giveNamesInProperFormat } from '../../utils/common-functions'
import { GAME_SLIDER_RESPONSIVE_BREAKPOINTS } from '../../utils/constants'
import AllGamesCard from '../../components/GamesCard'
import GameSliderSkeleton from '../../components/Skeleton/GameSliderSkeleton'
import { getAuthToken } from '../../utils/common-services/cookie.services'

export const gameSlider = {
  dots: false,
  infinite: false,
  speed: 500,
  initialSlide: 0,
  variableWidth: true,
  prevArrow: <button type='button'><RightIcon /></button>,
  nextArrow: <button type='button'><LeftIcon /></button>,
  responsive: GAME_SLIDER_RESPONSIVE_BREAKPOINTS
}

const HomeAllGameSliderSection = ({ pathname }) => {
  const dispatch = useDispatch()
  const history = useHistory()
  const isLoggedIn = getAuthToken()
  const [games, setGames] = useState([])
  const { casinoPageGamesList, casinoCategories } = useSelector(state => state.casinoGame)
  const goToPlayGamePage = useCallback((game) => {
    const { id, gameCode } = game || {}
    if (!id || !gameCode) return
    history.push(`/casino/play-game/${id}/${gameCode}`)
  }, [history])
  useEffect(() => {
    dispatch(getAllCasinoPageGames({ offset: 0 }))
  }, [])

  useEffect(() => {
    setGames(casinoPageGamesList?.rows)
  }, [casinoPageGamesList])

  return (
    <section className='game-slider-section all-game-slider-section'>
      <div className=''>
        {(pathname === 'Video Slots' || pathname === 'Game Show' || pathname === 'Live Baccarat') &&
          casinoCategories?.filter(item => item.gameCategory === pathname)?.map((item) => {
            // Filter games for the current category
            const filteredGames = games?.filter(
              (game) => game?.gameCategory?.gameCategory === pathname
            )
            // Return the slider for each category
            return (
              <div key={item.gameCategory} className='casino-game'>
                {/* <h3 style={{ color: '#ffffff' }}>{item.gameCategory}</h3> */}
                <div className='d-flex justify-content-start align-items-center game-heading'>
                  <h1 className='section-title section-icon-title'>
                    <span className='icon'>
                      <SlotIcon />
                    </span>
                    <span className='text'>{item.gameCategory}</span>
                  </h1>
                  <NavLink to={`/casino/games/${item.gameCategory}`} className='see-more'>
                    See More
                    {/* <LeftIcon /> */}
                  </NavLink>
                </div>
                <div className='casino-container'>
                  {filteredGames?.map(game => (
                    <AllGamesCard
                      key={game?.id}
                      item={game}
                      onGamePlayRedirect={goToPlayGamePage}
                      cardClasses='casino-card'
                      isLoggedIn={isLoggedIn}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        {pathname !== 'Video Slots' && pathname !== 'Game Show' && pathname !== 'Live Baccarat' && !games?.length && (
          <div style={{ marginTop: '1rem' }}>
            <GameSliderSkeleton />
          </div>
        )}
        {pathname !== 'Video Slots' && pathname !== 'Game Show' && pathname !== 'Live Baccarat' && games?.length > 0 &&
          casinoCategories?.slice(0, 6)?.map((item) => {
            // Filter games for the current category
            const filteredGames = games?.filter(
              (game) => game?.gameCategory?.gameCategory === item.gameCategory
            )

            // Return the slider for each category
            return (
              <div key={item.gameCategory} className='casino-game'>
                {/* <h3 style={{ color: '#ffffff' }}>{item.gameCategory}</h3> */}
                <div className='d-flex align-items-center justify-content-between game-heading'>
                  <h1 className='section-title section-icon-title'>
                    <span className='icon'>
                      <SlotsIcon />
                    </span>
                    <span className='text fw-medium'>{giveNamesInProperFormat(item.gameCategory)}</span>
                  </h1>
                  <NavLink to={`/casino/games/${item.gameCategory}`} className='see-more'>
                    See More
                  </NavLink>
                </div>
                {
                  filteredGames?.length > 0
                    ? (
                      <Slider {...gameSlider}>
                        {filteredGames?.length > 0
                          ? (
                              filteredGames.map((gameDetail) => (
                                <AllGamesCard
                                  key={gameDetail?.id}
                                  item={gameDetail}
                                  onGamePlayRedirect={goToPlayGamePage}
                                  cardClasses='casino-card'
                                  isLoggedIn={isLoggedIn}
                                />
                              ))
                            )
                          : (
                            <p>No games available for this category</p>
                            )}

                      </Slider>)
                    : (
                      <div className='casino-container'>
                        {filteredGames?.map(game => (
                          <AllGamesCard
                            key={game?.id}
                            item={game}
                            onGamePlayRedirect={goToPlayGamePage}
                            cardClasses='casino-card'
                            isLoggedIn={isLoggedIn}
                          />
                        ))}
                      </div>)
                }
              </div>
            )
          })}
      </div>
    </section>
  )
}

export default HomeAllGameSliderSection
