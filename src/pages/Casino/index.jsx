import { useDispatch } from 'react-redux'
import { useLocation } from 'react-router-dom'
import './casinoPage.scss'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { useEffect, useState } from 'react'
import { getAllCasinoCategory } from '../../redux-store/redux/thunk/Games/casinoGame'
import HomeAllGameSliderSection from '../Home/HomeAllGameSliderSection'
import HomeSliderSection from '../Home/HomeSliderSection'
import { GameFilter } from '../Home/homeFilterList'
import HomeFilterSection from '../Home/HomeFilterSection'
import HomeProviderSection from '../Home/HomeProviderSection'

const CasinoPage = () => {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const path = pathname?.split('/casino/game/')?.[1]

  const [selectedFilter, setSelectedFilter] = useState(GameFilter[4].id)

  useEffect(() => {
    dispatch(getAllCasinoCategory({}))
  }, [])

  return (
    <>
      <main className='main-section'>
        <section className='shrink-container'>
          <div>
            {path !== 'video-slot' && path !== 'game-show' && path !== 'baccarat' &&
              <>
                <HomeFilterSection selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} />
                <HomeSliderSection allFilter />
              </>}
            <HomeAllGameSliderSection pathname={path === 'video-slot' ? 'Video Slots' : path === 'game-show' ? 'Game Show' : path === 'baccarat' && 'Live Baccarat'} />
            {path !== 'video-slot' && path !== 'game-show' && path !== 'baccarat' && <HomeProviderSection />}
          </div>
        </section>
      </main>
    </>
  )
}

export default CasinoPage
