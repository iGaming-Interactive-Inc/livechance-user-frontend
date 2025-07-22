import React, { useEffect, useState } from 'react'
import Slider from 'react-slick'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons'
import { useDispatch, useSelector } from 'react-redux'
import { CircleRightArrow } from '../../icons'
import { getCasinoProvidersList } from '../../redux-store/redux/thunk/Games/casinoGame'
import { setShowSearchPopup } from '../../redux-store/redux-slices/settings'
import SearchPopup from '../../components/SearchPopup'

const HomeProviderSection = () => {
  const dispatch = useDispatch()
  // const { addToast } = useToasts()
  // const [games, setGames] = useState([])
  const { showSearchPopup } = useSelector(state => state?.settings)
  const { providers } = useSelector(state => state.casinoGame)
  const [load, setLoad] = useState(true)
  const [providerId, setProviderId] = useState('')

  useEffect(() => {
    dispatch(getCasinoProvidersList({}))
  }, [])

  const gameSlider = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: providers?.rows?.filter(provider => provider?.status)?.length < 5 ? providers?.rows?.filter(provider => provider?.status)?.length : 5,
    slidesToScroll: providers?.rows?.filter(provider => provider?.status)?.length < 5 ? providers?.rows?.filter(provider => provider?.status)?.length : 5,
    initialSlide: 0,
    prevArrow: <button type='button'><FontAwesomeIcon icon={faArrowLeft} /></button>,
    nextArrow: <button type='button'><FontAwesomeIcon icon={faArrowRight} /></button>,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3,
          slidesToScroll: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3,
          slidesToScroll: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3,
          slidesToScroll: providers?.rows?.filter(provider => provider?.status)?.length < 3 ? providers?.rows?.filter(provider => provider?.status)?.length : 3
        }
      }
    ]
  }

  return (
    <section className='game-slider-section all-game-slider-section'>
      <div className=''>
        <div className='casino-game provider-section'>
          <div className='game-heading'>
            <h1 className='section-title section-icon-title'>
              <span className='icon'>
                <CircleRightArrow />
              </span>
              <span className='text'>Our Providers</span>
            </h1>
          </div>
          <Slider {...gameSlider}>
            {providers?.rows?.length > 0 && providers?.rows?.filter(provider => provider?.status)?.map((provider, i) => {
              // const game = allGameImages?.filter(item => item.name === gameDetail.name)?.[0]

              return (
                <div key={provider?.id} className='theme-card' id={provider?.id}>
                  <div className='provider-logo'>
                    <img
                      src={provider?.logo}
                      loading='lazy'
                      style={{
                        filter: load ? 'blur(20px)' : 'none',
                        transition: load ? 'none' : 'filter 0.1s ease-out'
                      }}
                      onLoad={() => {
                        setLoad(false)
                      }}
                      onClick={() => {
                        setProviderId(provider?.id)
                        dispatch(setShowSearchPopup(true))
                      }}
                    />
                  </div>
                  {/* <div className='provider-badge-wrap'>
                  {provider?.name}
                </div> */}
                </div>
              )
            })}
          </Slider>
        </div>
        {showSearchPopup && (
          <SearchPopup providerId={providerId} setShowSearchPopup={setShowSearchPopup} />
        )}
      </div>
    </section>
  )
}

export default HomeProviderSection
