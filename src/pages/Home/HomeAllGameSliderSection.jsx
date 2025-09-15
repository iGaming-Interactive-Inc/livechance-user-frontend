import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import Slider from 'react-slick'
import ImageLazyLoad from '../../components/ImageLazyLoad'
import { getAllCasinoPageGames } from '../../redux-store/redux/thunk/Games/casinoGame'

import { capitalize } from 'lodash'
import { LeftIcon, RightIcon, SlotIcon, SlotsIcon } from '../../icons'

export const gameSlider = {
  dots: false,
  infinite: false,
  speed: 500,
  slidesToShow: 8,
  slidesToScroll: 6,
  initialSlide: 0,
  prevArrow: <button type='button'><RightIcon /></button>,
  nextArrow: <button type='button'><LeftIcon /></button>,
  responsive: [
    {
      breakpoint: 1299,
      settings: {
        slidesToShow: 5,
        slidesToScroll: 5
      }
    },
    {
      breakpoint: 1024,
      settings: {
        slidesToShow: 5,
        slidesToScroll: 5
      }
    },
    {
      breakpoint: 991,
      settings: {
        slidesToShow: 3,
        slidesToScroll: 3
      }
    },
    {
      breakpoint: 767,
      settings: {
        slidesToShow: 4,
        slidesToScroll: 4,
        rows: 2
      }
    },
    {
      breakpoint: 575,
      settings: {
        slidesToShow: 3,
        slidesToScroll: 3,
        rows: 2
      }
    }
  ]
}

const HomeAllGameSliderSection = ({ pathname }) => {
  const dispatch = useDispatch()
  const [games, setGames] = useState([])
  const { casinoPageGamesList, casinoCategories } = useSelector(state => state.casinoGame)
  useEffect(() => {
    dispatch(getAllCasinoPageGames({ offset: 0 }))
  }, [])

  useEffect(() => {
    if (games?.length === 0) {
      // const enabledGame = [...casinoPageGamesList]?.sort((a, b) => +b.id - +a.id)
      setGames(casinoPageGamesList?.rows)
    }
  }, [casinoPageGamesList])

  return (
    <section className='game-slider-section all-game-slider-section'>
      <div className=''>
        {(pathname === 'Video Slots' || pathname === 'Game Show' || pathname === 'Live Baccarat') &&
          casinoCategories?.filter(item => item.gameCategory === pathname)?.map((item) => {
            // Filter games for the current category
            const filteredGames = games?.filter(
              (game) => game.gameCategory.gameCategory === pathname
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
                    <div key={game?.id} className='theme-card-wrap'>
                      <div className='theme-card'>
                        <div className='casino-img-wrap'>
                          <NavLink
                            key={game?.id}
                            to={`/casino/play-game/${game?.id}/${game?.gameCode}`}
                            className='img-box'
                          >
                            <ImageLazyLoad
                              src={game?.image}
                              placeholderImg='/assets/images/stock-images/livechance-fallback.png'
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
                  ))}
                </div>
              </div>
            )
          })}
        {pathname !== 'Video Slots' && pathname !== 'Game Show' && pathname !== 'Live Baccarat' && games?.length > 0 &&
          casinoCategories?.slice(0, 6)?.map((item) => {
            // Filter games for the current category
            const filteredGames = games?.filter(
              (game) => game.gameCategory.gameCategory === item.gameCategory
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
                    <span className='text fw-medium'>{item.gameCategory}</span>
                  </h1>
                  <NavLink to={`/casino/games/${item.gameCategory}`} className='see-more'>
                    See More
                  </NavLink>
                </div>
                {
                  filteredGames?.length > 4
                    ? (
                      <Slider {...gameSlider}>
                        {filteredGames?.length > 0
                          ? (
                              filteredGames.map((gameDetail) => {
                                const { image, id, gameCode } = gameDetail || {}

                                return (
                                  <div key={id} className='theme-card-wrap'>
                                    <div className='theme-card'>
                                      <div className='casino-img-wrap'>
                                        <NavLink
                                          key={id}
                                          to={`/casino/play-game/${id}/${gameCode}`}
                                          className='img-box'
                                        >
                                          <ImageLazyLoad
                                            src={image}
                                            placeholderImg='/assets/images/stock-images/livechance-fallback.png'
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
                                )
                              })
                            )
                          : (
                            <p>No games available for this category</p>
                            )}

                      </Slider>)
                    : (
                      <div className='casino-container'>
                        {filteredGames?.map(game => {
                          return (
                            <div className='casino-game' type='button' key={game.id}>
                              <div key={game.id} className='theme-card-wrap'>
                                <div className='theme-card'>
                                  <div className='casino-img-wrap'>
                                    <NavLink
                                      key={game.id}
                                      to={`/casino/play-game/${game.id}/${game.gameCode}`}
                                      className='img-box'
                                    >
                                      <ImageLazyLoad
                                        src={game?.image}
                                        placeholderImg='/assets/images/stock-images/livechance-fallback.png'
                                      />
                                      <div className='card-overlay'>
                                        <h4>{capitalize('play now')}</h4>
                                      </div>
                                    </NavLink>
                                  </div>
                                </div>
                              </div>
                              <div className='live-player'>
                                {/* <span /> */}
                                {/* <div className='mx-1 text-white fw-bold'> 10 </div> */}
                                {/* <div className='text-white'>{game.gameName}</div> */}
                              </div>
                            </div>
                          )
                        })}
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
