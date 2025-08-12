import React, { memo, useEffect, useState, useCallback } from 'react'
import Slider from 'react-slick'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons'
import { useDispatch, useSelector } from 'react-redux'
import { getBanner } from '../../redux-store/redux/thunk/gameSetting'
import LazyLoadImage from '../../components/ImageLazyLoad'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import EmblaSlider from "../../pages/EmblaSlider/EmblaSlider";
import "../../pages/EmblaSlider/emblaStyle.scss";

const homeSlider = {
  dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  prevArrow: <button type='button'><FontAwesomeIcon icon={faAngleLeft} /></button>,
  nextArrow: <button type='button'><FontAwesomeIcon icon={faAngleRight} /></button>
}

const HomeBannerSection = () => {
  const dispatch = useDispatch()
  const [banners, setBanners] = useState([])
  const { homeBanner } = useSelector(state => state.gameSetting)

  const fetchBanners = useCallback(async () => {
    try {
      if (!homeBanner?.banners?.length) await dispatch(getBanner())
    } catch (error) {
      console.error('Error fetching banners:', error)
    }
  }, [dispatch, homeBanner?.banners])

  useEffect(() => {
    if (homeBanner?.banners) {
      const enabledBanner = homeBanner?.banners?.filter((banner) => banner.enabled)
      setBanners(enabledBanner)
    }
  }, [homeBanner?.banners])

  useEffect(() => {
    fetchBanners()
  }, [])

  return (
    <section className='home-banner-section'>
      <div className=''>
        <Slider {...homeSlider}>
          {banners?.length > 0
            ? (
              banners.map((banner) => (
                <a href={banner?.redirectUrl} target='_blank' className='img-box text-decoration-none' key={banner.id} rel='noreferrer'>
                  {/* <LazyLoadImage src={banner?.imageUrl} className='img-fluid desktop-banner' alt='Img' /> */}
                  <div className='position-relative d-none d-sm-block'>
                    <LazyLoadImage src='/assets/images/banner/banner-1.png' className='img-fluid desktop-banner' alt='Img' />
                    <div className=' position-absolute banner-content'>
                      <p className='free-play text-uppercase'>
                        Free to Play
                      </p>
                      <h2>
                        PLAY TO WIN
                      </h2>
                      <p className='no-purchase'>
                        No purchase necessary, start winning today.
                      </p>
                      <button className='common-btn w-100'>
                        Start Winning
                      </button>
                    </div>
                  </div>

                  <div className='position-relative d-sm-none'>
                    <LazyLoadImage src='/assets/images/banner/mobile-banner.png' className='img-fluid' alt='Img' />
                    <div className=' position-absolute banner-content flex-column'>
                      <p className='free-play text-uppercase'>
                        Free to Play
                      </p>
                      <h2>
                        PLAY TO WIN
                      </h2>
                      <p className='no-purchase'>
                        No purchase necessary, start winning today.
                      </p>
                      <button className='common-btn w-100'>
                        Start Winning
                      </button>
                    </div>
                  </div>
                  {/* <LazyLoadImage src={banner?.mobileImageUrl || '/assets/images/stock-images/mobile-home-banner-img.png'} className='img-fluid mobile-banner' alt='Img' /> */}
                </a>
              ))
            )
            : (
              <div className='img-loader'>
                <Loader component={LOADER.TABLE_CELL} />
              </div>
            )}
        </Slider>
        <EmblaSlider />
      </div>
    </section>
  )
}

export default memo(HomeBannerSection)
