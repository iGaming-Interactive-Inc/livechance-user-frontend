import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import { HeaderSearchIcon } from '../../icons'
// import { setShowSearchPopup } from '../../redux-store/redux-slices/settings'
import { getAllCasinoCategory } from '../../redux-store/redux/thunk/Games/casinoGame'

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
          // onClick={() => dispatch(setShowSearchPopup(true))}
        >
          <input type='search' placeholder='Search Game' readOnly />
          <div className='icon'>
            <HeaderSearchIcon fill='#00E0EA' />
          </div>
        </button>
      </div>

    </section>
  )
}

export default HomeFilterSection
