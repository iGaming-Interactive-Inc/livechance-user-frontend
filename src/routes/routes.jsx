import { lazy, useLayoutEffect, useRef, useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Route, Switch, useLocation } from 'react-router-dom'
import Footer from '../components/Footer'
import Header from '../components/Header'
import SideNavBar from '../components/SideNavBar'
import { getAuthToken } from '../utils/common-services/cookie.services'
import PrivateRoute from './HOC/PrivateRoutes/index'
import PublicRoutes from './HOC/PublicRoutes/index'
import routes from './routesList'
import NotificationSideBar from '../pages/NotificationSideBar'
import SideBetHistory from '../pages/SideBetHistory'
import { useTranslation } from 'react-i18next'
import LiveStatsContent from '../components/GamePopupContent/LiveStatsContent'
import { handleLiveStatsVisibilityChange } from '../utils/helper'
import DraggablePopup from '../components/GamePopup/DraggablePopup'
import { resetLiveStatsData } from '../redux-store/redux-slices/games'
import { getAtomicRouletteLobbyListing } from '../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
const NotFoundComponent = lazy(() => import('../components/404'))

const RouteRenderer = (route, showLandingPage) => {
  const { component: Component, child: Child, showFooter = false } = route
  const isAuthenticated = !!getAuthToken()

  return (
    <>
      {route?.isPrivate
        ? (
          <PrivateRoute
            isAuthenticated={isAuthenticated}
            Component={Component}
            child={Child}
          />
          )
        : (
          <PublicRoutes
            isAuthenticated={isAuthenticated}
            Component={Component}
            child={Child}
          />
          )}
      {(!showLandingPage && showFooter) && <Footer />}
    </>
  )
}

const Wrapper = ({ showLandingPage }) => {
  const { showSideBetList, showNotification, showSideNav } = useSelector(state => state?.settings)

  const { liveStatsData } = useSelector(state => state.games)
  const { t } = useTranslation('home')
  const location = useLocation()
  const dispatch = useDispatch()
  const myRef = useRef(null)

  useEffect(() => {
    const fetchLobby = () => {
      dispatch(getAtomicRouletteLobbyListing({}))
    }
    fetchLobby()
    const intervalId = setInterval(fetchLobby, 10000)
    return () => clearInterval(intervalId)
  }, [dispatch])

  useLayoutEffect(() => {
    myRef.current.scrollTo(0, 0)
  }, [myRef.current, location.pathname])

  const [isToggled, setIsToggled] = useState(true)
  const [sideMobileMenuOpen, setMobileSideMenuOpen] = useState(false)

  useEffect(() => {
    if (!showSideNav) setIsToggled(false)
  }, [showSideNav])

  const toggleClass = () => {
    setIsToggled(!isToggled)
  }

  const toggleMobileSideMenu = () => {
    if (window.innerWidth <= 1024) {
      setMobileSideMenuOpen(prevSideMobileMenuOpen => !prevSideMobileMenuOpen)
    } else {
      setIsToggled(prevIsToggled => !prevIsToggled)
    }
  }

  const resetLiveStats = () => {
    dispatch(resetLiveStatsData())
  }

  return (
    <>
      <Header toggleMobileSideMenu={toggleMobileSideMenu} />

      <section className='d-flex'>
        <SideNavBar
          toggleClass={toggleClass}
          toggleMobileSideMenu={toggleMobileSideMenu}
          isToggled={isToggled}
          sideMobileMenuOpen={sideMobileMenuOpen}
          setMobileSideMenuOpen={setMobileSideMenuOpen}
        />
        <div ref={myRef} className={`page-container ${showSideBetList ? 'open-bets' : ''} ${isToggled ? 'sidebar-open' : 'sidebar-close'}`}>
          <Switch>
            {routes.map((route) => (
              <Route
                path={route.path}
                key={route.path}
                exact
                render={() => RouteRenderer(route, showLandingPage)}
              />
            ))}
            <Route component={() => <NotFoundComponent />} />
          </Switch>
        </div>
        {!showLandingPage && showSideBetList && (<SideBetHistory />)}
        {!showLandingPage && !showSideBetList && showNotification && (<NotificationSideBar />)}
        {/* LIVE STATS MODAL START */}
        <DraggablePopup id='liveStatsModal' title={t('liveStats')} onClose={() => handleLiveStatsVisibilityChange(false)}>
          <LiveStatsContent liveStatsData={liveStatsData} resetLiveStats={resetLiveStats} />
        </DraggablePopup>
      </section>
    </>
  )
}

const CustomRoutes = () => {
  const { showLandingPage } = useSelector((state) => state.settings)
  // const location = useLocation()
  // const isCasinoGamePlayPage = location.pathname?.split('/')[2] === 'play-game'
  return (
    <>
      <>
        {/* {(!showLandingPage && !isCasinoGamePlayPage) && (<SideNavBar />)} */}
        <Wrapper showLandingPage={showLandingPage} />
      </>
    </>
  )
}

export default CustomRoutes
