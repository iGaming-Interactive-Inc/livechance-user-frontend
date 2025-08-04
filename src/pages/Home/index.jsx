import './home.scss'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useHistory, useLocation, useParams } from 'react-router-dom'
import { useToasts } from 'react-toast-notifications'
import HighlightedBetsSection from '../HighlightedBetsSection'
import HomeBannerSection from './HomeBannerSection'
import HomeFilterSection from './HomeFilterSection'
import { verifyEmail } from '../../redux-store/redux/thunk/Auth/Auth'
import { GameFilter } from './homeFilterList'
import HomeTabContentSection from './HomeTabContentSection'
import { ROUTE_PATHS } from '../../utils/constants'

function Home (props) {
  const { child: Child } = props

  const { addToast } = useToasts()
  const dispatch = useDispatch()
  const history = useHistory()
  const { pathname } = useLocation()
  const { userId, verificationToken } = useParams()

  const [selectedFilter, setSelectedFilter] = useState(GameFilter[4].id)

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('home-wrap-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('home-wrap-styles')
    }
  }, [])

  useEffect(() => {
    if (pathname.split('/')[1] === 'verify' && userId && verificationToken) {
      try {
        const param = { id: Number(userId), token: verificationToken }
        dispatch(verifyEmail({ param, addToast, history }))
        history.push(ROUTE_PATHS.HOME)
      } catch (e) {
        addToast(e.message, { appearance: 'error' })
      }
    }
  }, [pathname])
  return (
    <>
      <main className='main-section'>
        <div className='custom-wrapper'>
          <>
            {/* Home Banner Section */}
            <HomeBannerSection />
            {/* Home Filter Section */}
            <HomeFilterSection selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} />
            {/* Home Silder Section */}
            <HomeTabContentSection selectedFilter={selectedFilter} />
            {/* All bets, My Bets and High roller */}
          </>
          {Child && (<Child />)}
        </div>
      </main>
      <HighlightedBetsSection />
    </>
  )
}

export default Home
