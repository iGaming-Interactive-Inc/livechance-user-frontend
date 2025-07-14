import React, { memo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getSponser } from '../../redux-store/redux/thunk/gameSetting'
import Loader from '../../components/Loader'
const Sponsor = () => {
  const dispatch = useDispatch()
  const { banner, sponserBannerLoading } = useSelector(state => state.gameSetting)

  useEffect(() => {
    dispatch(getSponser())
  }, [])

  return (
    <section className='carousel-section'>
      <div className='custom-container'>
        <div className='container'>
          <div id='sponsor' className='carousel slide' data-bs-ride='carousel'>
            <div className='carousel-indicators'>
              {banner?.map((info, index) => (
                <button
                  key={`sponsor-indicator-${index}`}
                  type='button'
                  data-bs-target='#sponsor'
                  data-bs-slide-to={`${index}`}
                  className='active'
                />
              ))}
            </div>

            <div className='carousel-inner cursor-pointer '>
              {banner && banner.length > 0
                ? (
                    banner?.map((info, index) => (
                      <div
                        key={`banner-Sponsor-${index}`}
                        className={`carousel-item ${index === 0 && 'active'}`}
                        onClick={() => window.open(info?.redirectUrl, '_blank')}

                      >
                        <img
                          src={info?.imageUrl}
                          className='img-fluid mx-auto d-block'
                          alt='Game Banner'
                          style={{ height: '310px' }}
                        />
                      </div>
                    ))
                  )
                : sponserBannerLoading
                  ? (
                    <Loader />
                    )
                  : (
                    <div className='carousel-item active'>
                      <img
                        src='/assets/images/stock-images/game-banner.png'
                        className='img-fluid mx-auto d-block'
                        alt='Game Banner'
                      />
                    </div>
                    )}
            </div>

            <div className='btn-group carousel-control' role='group'>
              <button
                className='btn carousel-control-prev'
                type='button'
                data-bs-target='#sponsor'
                data-bs-slide='prev'
              >
                <span className='carousel-control-prev-icon' />
              </button>
              <button
                className='btn carousel-control-next'
                type='button'
                data-bs-target='#sponsor'
                data-bs-slide='next'
              >
                <span className='carousel-control-next-icon' />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(Sponsor)
