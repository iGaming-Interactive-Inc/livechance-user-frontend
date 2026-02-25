import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation, useParams } from 'react-router-dom'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import './home.scss'

import { useToast } from '../../components/CustomAddToast'
import { verifyEmail } from '../../redux-store/redux/thunk/Auth/Auth'
import { ROUTE_PATHS } from '../../utils/constants'
import HighlightedBetsSection from '../HighlightedBetsSection'
import HomeBannerSection from './HomeBannerSection'
import { GameFilter } from './homeFilterList'
import HomeFilterSection from './HomeFilterSection'
import HomeTabContentSection from './HomeTabContentSection'
import BetaBanner from './BetaBanner'
import { setShowLoginPopup } from '../../redux-store/redux-slices/gameSetting'
import { checkFraudVerification } from '../../utils/radar-functions/radarGeoFencing'
import { setRegionRestricted } from '../../redux-store/redux-slices/Users/user'

function Home (props) {
  const { child: Child } = props

  const { addToast } = useToast()
  const dispatch = useDispatch()
  const history = useHistory()
  const { pathname } = useLocation()
  const { userId, verificationToken, userName } = useParams()
  const isLoggedIn = useSelector(state => Boolean(state?.user?.user?.id))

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
    const verify = async () => {
      if (pathname.startsWith('/verify') && userId && verificationToken) {
        try {
          const param = { id: Number(userId), token: verificationToken }

          await dispatch(verifyEmail({ param, addToast, history }))

          const isAllowed = await checkFraudVerification(userName)

          if (!isAllowed?.passed) {
            dispatch(setRegionRestricted(true))
            return
          }

          history.push(ROUTE_PATHS.HOME)
        } catch (e) {
          addToast({ message: e.message, appearance: 'error' })
        }
      }
    }

    verify()
  }, [pathname])

  useEffect(() => {
    if (pathname === ROUTE_PATHS.LOGIN && isLoggedIn) {
      dispatch(setShowLoginPopup(false))
      history.push(ROUTE_PATHS.HOME)
    }
  }, [isLoggedIn, pathname])

  return (
    <>
      <main className='main-section'>
        <div className='custom-wrapper'>
          <>
            <BetaBanner />
            {/* Home Banner Section */}
            <HomeBannerSection />

            {/* Home Filter Section */}
            <div className='d-none d-sm-block'>
              <HomeFilterSection selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} />
            </div>

            {/* Atomic Roulette Banner */}
            {/* <AtomicRouletteBanner /> */}

            <div className='d-sm-none'>
              <HomeFilterSection selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} />
            </div>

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
