import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import Slider from 'react-slick'
import ImageLazyLoad from '../../components/ImageLazyLoad'
import { getGameImages } from '../../redux-store/redux/thunk/gameSetting'
import { ROUTE_PATHS } from '../../utils/constants'

import { capitalize } from 'lodash'
import { FireIcon, LeftIcon, RightIcon } from '../../icons'

const gameSlider = {
  dots: false,
  infinite: false,
  speed: 500,
  slidesToShow: 6,
  slidesToScroll: 1,
  initialSlide: 0,
  variableWidth: true,
  prevArrow: <button type='button'><RightIcon /></button>,
  nextArrow: <button type='button'><LeftIcon /></button>,
  responsive: [
    {
      breakpoint: 1299,
      settings: {
        slidesToShow: 4,
        slidesToScroll: 4
      }
    },
    {
      breakpoint: 1024,
      settings: {
        slidesToShow: 4,
        slidesToScroll: 4
      }
    },
    {
      breakpoint: 991,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 2
      }
    },
    {
      breakpoint: 767,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 2
      }
    },

    {
      breakpoint: 575,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 2
      }
    }
  ]
}

const gameDefaultDetails = [
  {
    nameUrl: '/assets/images/stock-images/blackjack-img.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    route: ROUTE_PATHS.BLACKJACK_GAME,
    name: 'blackjack'
  },
  {
    nameUrl: '/assets/images/stock-images/roulette-img.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    route: ROUTE_PATHS.ROULETTE,
    name: 'roulette'
  },
  {
    nameUrl: '/assets/images/stock-images/dice-img.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    route: ROUTE_PATHS.DICE_GAME,
    name: 'dice'
  },
  {
    nameUrl: '/assets/images/stock-images/crash-img.png',
    altGameImgUrl: '/assets/images/stock-images/livechance-fallback.png',
    route: ROUTE_PATHS.CRASH_GAME,
    name: 'crash'
  }
  // {
  //   nameUrl: '/assets/images/stock-images/atomic-roulette.png',
  //   altGameImgUrl: '/assets/images/stock-images/girl-2.png',
  //   route: ROUTE_PATHS.ATOMIC_ROULETTE_LANDING,
  //   name: 'atomic_roulette'
  // }
]

const HomeSilderSection = ({ allFilter = false }) => {
  const dispatch = useDispatch()
  const { allGameImages } = useSelector(state => state.gameSetting)

  useEffect(() => {
    (async () => {
      if (!allGameImages?.length) await dispatch(getGameImages())
    })()
  }, [])

  return (
    <section className='game-slider-section all-game-slider-section mb-0'>
      <div className=''>
        <div className='casino-game '>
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

              return (
                <div key={game?.id} className='theme-card-wrap'>
                  <div className='theme-card'>
                    <div className='casino-img-wrap'>
                      <NavLink key={gameDetail.name} to={gameDetail.route} className='img-box'>
                        <ImageLazyLoad
                          src={(game?.enabled && game?.imageUrl) ? game?.imageUrl : gameDetail.altGameImgUrl}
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
            })}
          </Slider>
        </div>
      </div>
    </section>
  )
}

export default HomeSilderSection
