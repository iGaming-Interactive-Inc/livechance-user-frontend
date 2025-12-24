import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import Slider from 'react-slick'
import ImageLazyLoad from '../../components/ImageLazyLoad'
import { getGameImages } from '../../redux-store/redux/thunk/gameSetting'
import { GAME_SLIDER_RESPONSIVE_BREAKPOINTS, gameDefaultDetails } from '../../utils/constants'

import { capitalize } from 'lodash'
import { FireIcon, LeftIcon, RightIcon } from '../../icons'

const gameSlider = {
  dots: false,
  speed: 500,
  initialSlide: 0,
  variableWidth: true,
  prevArrow: <button type='button'><RightIcon /></button>,
  nextArrow: <button type='button'><LeftIcon /></button>,
  responsive: GAME_SLIDER_RESPONSIVE_BREAKPOINTS
}

const HomeSliderSection = ({ allFilter = false }) => {
  const dispatch = useDispatch()
  const { allGameImages } = useSelector(state => state.gameSetting)

  useEffect(() => {
    (async () => {
      if (!allGameImages?.length) await dispatch(getGameImages())
    })()
  }, [])

  return (
    <section className='game-slider-section all-game-slider-section mb-0'>
      <div className='position-relative'>
        <div className='original-casino-game'>
          {
            allFilter && (
              <div className='game-heading'>
                <h1 className='section-title section-icon-title'>
                  <span className='icon'>
                    <FireIcon />
                  </span>
                  <span className='text fw-semi-bold'>Originals</span>
                </h1>
              </div>)
          }
          <Slider {...gameSlider}>
            {allGameImages?.length > 0 && [...gameDefaultDetails, ...gameDefaultDetails]?.map((gameDetail, i) => {
              const game = allGameImages?.filter(item => item.name === gameDetail.name)?.[0]
              if (game && game?.id !== '5') {
                return (
                  <div key={game?.id} className='theme-card-wrap'>
                    <div className='theme-card'>
                      <div className='casino-img-wrap original-game-image-wrapper'>
                        {!gameDetail?.comingSoon
                          ? (
                            <NavLink key={gameDetail.name} to={gameDetail.route} className='img-box'>
                              <ImageLazyLoad
                                src={(game?.enabled && game?.imageUrl) ? game?.imageUrl : gameDetail.nameUrl}
                                placeholderImg='/assets/images/stock-images/livechance-fallback.png'
                                className='img-fluid original-game-image'
                                alt='Img'
                              />
                              <div className='card-overlay'>
                                <h4>{capitalize('play now')}</h4>
                              </div>
                            </NavLink>
                            )
                          : (
                            <div className='img-box'>
                              <ImageLazyLoad
                                src={(game?.enabled && game?.imageUrl) ? game?.imageUrl : gameDetail.nameUrl}
                                placeholderImg='/assets/images/stock-images/livechance-fallback.png'
                                className='img-fluid original-game-image'
                                alt='Img'
                              />
                              <div className='card-overlay coming-soon'>
                                <h4>{capitalize('coming soon')}</h4>
                              </div>
                            </div>
                            )}
                      </div>
                    </div>
                  </div>
                )
              } else return null
            })}
          </Slider>
        </div>
      </div>
    </section>
  )
}

export default HomeSliderSection
