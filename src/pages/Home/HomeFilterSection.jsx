import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getAllCasinoCategory } from '../../redux-store/redux/thunk/Games/casinoGame'
import { HeaderSearchIcon, LiveIcon } from '../../icons'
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
      <div className='atomic-roulette d-flex justify-content-between align-items-center'>
        <div className='atomic-content'>
          <h2>
            LIVE
            <span>
              Atomic Roulette <sup>BET</sup>
            </span>
          </h2>
          <p className='m-0'>
            Live Player Auto-Roulette synced to the Atomic Clock.
          </p>
          <button className='common-btn w-100 border-0 mb-2'>
            Play Now
          </button>
          <button className='live-btn bg-transparent w-100 d-flex justify-content-center align-items-center gap-2'>
            <LiveIcon /> Go Live
          </button>
        </div>

        <div className='atomic-img'>
          <img src="/assets/images/atomic-process.png" alt='atomic process' />
        </div>
      </div>
    </section>
  )
}

export default HomeFilterSection
