import React, { useEffect } from 'react'
// import { useTranslation } from 'react-i18next'
// import { GameFilter } from './homeFilterList'
import { useDispatch, useSelector } from 'react-redux'
import { getAllCasinoCategory } from '../../redux-store/redux/thunk/Games/casinoGame'
import { HeaderSearchIcon } from '../../icons'
// import Slider from 'react-slick'
// import { settings } from '../../helpers/slidersSettings'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { setShowSearchPopup } from '../../redux-store/redux-slices/settings'

const HomeFilterSection = ({ selectedFilter, setSelectedFilter }) => {
  const dispatch = useDispatch()
  // const [selectedFilter] = useState(GameFilter[0].id)
  // const { t } = useTranslation('home')
  // const { casinoCategories } = useSelector(state => state.casinoGame)
  const { showSearchPopup } = useSelector(state => state?.settings)

  // const handleTabChange = useCallback((filterId) => {
  //   setSelectedFilter(filterId)
  // }, [])

  // const chategorySettings = {
  //   ...settings,
  //   slidesToScroll: 1,
  //   slidesToShow: 1,
  //   infinite: casinoCategories?.length > 0
  // }

  useEffect(() => {
    dispatch(getAllCasinoCategory({}))
  }, [])

  return (
    <section className='container'>
      <div className='lobby-search-filter'>
        <button
          className={`btn btn-primary search-btn position-relative ${showSearchPopup ? 'active' : ''}`}
          onClick={() => dispatch(setShowSearchPopup(true))}
        >
          <input type='search' placeholder='Search Game' readOnly />
          <div className='icon'>
            <HeaderSearchIcon fill='var(--gray-20)' />
          </div>
        </button>
      </div>
      {/* <div className='home-filter-section'>
        <div>
          <div className='home-filter-nav'>
            <Slider {...chategorySettings}>
              {GameFilter.slice(4, 6)?.map((filter) => (
                <a href='#' className={`nav-link d-flex ${selectedFilter === filter.id ? 'active' : ''}`} key={filter.id} onClick={() => handleTabChange(filter.id)}>
                  <span className='icon'>
                    {filter.icon}
                  </span>
                  <span className='text'>{t(filter.name)}</span>
                </a>
              ))}
              {casinoCategories?.map((filter) => (
                <a href='#' className={`nav-link d-flex ${selectedFilter === filter.gameCategory ? 'active' : ''}`} key={filter.id} onClick={() => handleTabChange(filter.gameCategory)}>
                  <span className='icon'>
                    <LiveCasinoIcon />
                  </span>
                  <span className='text'>{filter.gameCategory}</span>
                </a>
              ))}
            </Slider>
          </div>
        </div>
      </div> */}
    </section>
  )
}

export default HomeFilterSection
