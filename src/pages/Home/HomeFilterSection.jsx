import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getAllCasinoCategory } from '../../redux-store/redux/thunk/Games/casinoGame'
import { HeaderSearchIcon } from '../../icons'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { setShowSearchPopup } from '../../redux-store/redux-slices/settings'
import AtomicRoulette from './AtomicRouletteBanner'

const HomeFilterSection = (selectedFilter, setSelectedFilter, show) => {
  const dispatch = useDispatch()

  const { showSearchPopup } = useSelector(state => state?.settings)
  useEffect(() => {
    dispatch(getAllCasinoCategory({}))
  }, [])

  return (
    <section className=''>
      <div className='lobby-search-filter'>
        <button
          className={`btn btn-primary search-btn position-relative ${showSearchPopup ? 'active' : ''}`}
          onClick={() => dispatch(setShowSearchPopup(true))}
        >
          <input type='search' placeholder='Search Game' readOnly />
          <div className='icon'>
            <HeaderSearchIcon fill='#00E0EA' />
          </div>
        </button>
      </div>

      <AtomicRoulette />

    </section>
  )
}

export default HomeFilterSection
