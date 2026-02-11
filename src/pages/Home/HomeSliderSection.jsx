import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import Slider from 'react-slick'
import ImageLazyLoad from '../../components/ImageLazyLoad'
import SkeletonCard from '../../components/Skeleton/SkeletonCard'
import { getGameImages } from '../../redux-store/redux/thunk/gameSetting'
import { GAME_SLIDER_RESPONSIVE_BREAKPOINTS, gameDefaultDetails, ORIGINAL_GAME_PROVIDER } from '../../utils/constants'

import { capitalize } from 'lodash'
import { FireIcon, LeftIcon, RightIcon } from '../../icons'

const gameSlider = {
  dots: false,
  infinite: false,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 7,
  initialSlide: 0,
  variableWidth: true,
  prevArrow: <button type='button'><RightIcon /></button>,
  nextArrow: <button type='button'><LeftIcon /></button>,
  responsive: GAME_SLIDER_RESPONSIVE_BREAKPOINTS
}

const HomeSliderSection = ({ allFilter = false }) => {
  const dispatch = useDispatch()
  const { allGameImages } = useSelector(state => state.gameSetting)
  const { casinoPageGamesList, casinoGamePageLoading } = useSelector((state) => state.casinoGame)

  useEffect(() => {
    (async () => {
      if (!allGameImages?.length) await dispatch(getGameImages())
    })()
  }, [])

  // TODO: This is a heavy computation happening here.
  //  This data should be stored in the redux store instead because this will not change frequently.
  const gameDefaultDetailsMappedWithRealData = useMemo(() => {
    if (!casinoPageGamesList?.rows?.length) {
      return []
    }

    const tequityGames = casinoPageGamesList?.rows?.filter((casinoPageGame) => casinoPageGame?.provider?.name === ORIGINAL_GAME_PROVIDER)

    return gameDefaultDetails.reduce((prev, gameDefaultObj) => {
      const tequityGame = tequityGames?.filter((tequityGame) => tequityGame?.gameCode === gameDefaultObj.name)?.[0]

      if (tequityGame) {
        return [...prev, {
          ...gameDefaultObj,
          route: `/casino/play-game/${tequityGame?.id}/${tequityGame?.gameCode}`
        }]
      }

      return prev
    }, [])
  }, [casinoPageGamesList])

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
          {
            casinoGamePageLoading
              ? (
                <div className='skeleton-card-wrapper' aria-hidden='true'>
                  {Array.from({ length: 10 }).map((_, idx) => (<SkeletonCard key={idx} />))}
                </div>
                )
              : (
                  gameDefaultDetailsMappedWithRealData?.length
                    ? (
                      <Slider {...gameSlider}>
                        {allGameImages?.length > 0 && [...gameDefaultDetailsMappedWithRealData]?.map((gameDetail, i) => {
                          const game = allGameImages?.filter(item => item.name === gameDetail.name)?.[0]
                          if (game?.name !== 'atomic_roulette' && gameDetail?.route) {
                            return (
                              <div key={game?.id} className='theme-card-wrap'>
                                <div className='theme-card'>
                                  <div className='casino-img-wrap original-game-image-wrapper'>
                                    {!gameDetail?.comingSoon
                                      ? (
                                        <NavLink key={gameDetail.name} to={gameDetail.route} className='img-box'>
                                          <ImageLazyLoad
                                            src={game?.imageUrl}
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
                                            src={game?.imageUrl}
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
                          }
                          return null
                        })}
                      </Slider>
                      )
                    : (
                      <div className='text-center text-white mt-3'>
                        <h4>No Original Games Available</h4>
                      </div>
                      )
                )
          }
        </div>
      </div>
    </section>
  )
}

export default HomeSliderSection
