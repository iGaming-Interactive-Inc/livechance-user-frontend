import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useHistory } from 'react-router-dom'

import {
  AllGamesIcon,
  AtomicRouletteIcon,
  BaccaratIcon,
  BecomeAPartnerIcon,
  BlackJackIcon,
  BlogIcon,
  CollapseMenuIcon,
  FavoritesIcon,
  FeedbackIcon,
  GameShowsIcon,
  GlobalIcon,
  LiveSupportIcon,
  LoyaltyProgramIcon,
  PromotionIcon,
  RecentIcon,
  RouletteIcon, SlotIcon,
  SponsorshipIcon
} from '../../icons'
import { setShowSideNav } from '../../redux-store/redux-slices/settings'
import { getItem, setItem } from '../../utils/common-services/localstorage.services'
import { DEFAULT_LANGUAGE_OPTIONS, ROUTE_PATHS } from '../../utils/constants'

import HomeFilterSection from '../../pages/Home/HomeFilterSection'
import { setSelectedCasinoGameType } from '../../redux-store/redux-slices/Games/casinoGame'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import CustomSelect from '../CustomSelect'
import { CasinoGameTypeList } from './constant'
import './sideNavBar.scss'
import MyProfileModal from '../MyProfileModal'

const SideNavbar = ({ isToggled, toggleClass }) => {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const { user } = useSelector(state => state.user)

  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const [isAsideOpen, setIsAsideOpen] = useState(false)
  const [showProfilePopup, setShowProfilePopup] = useState(false)
  const sliderRef = useRef()
  const history = useHistory()
  const setWindowDimensions = () => {
    setWindowWidth(window.innerWidth)
    setWindowHeight(window.innerHeight)
  }

  const handleProtectedRoutes = (currentPath) => {
    if (getAuthToken()) {
      history.push(currentPath)
      return
    }
    const loginModal = new window.bootstrap.Modal(document.getElementById('loginModal'))
    loginModal.show()
  }

  const handleGameTypeSelection = (value) => {
    switch (value) {
      case CasinoGameTypeList.BACCARAT:
        dispatch(setSelectedCasinoGameType('Live Baccarat'))
        break
      case CasinoGameTypeList.SLOTS:
        dispatch(setSelectedCasinoGameType('Video Slots'))
        break
      case CasinoGameTypeList.GAME_SHOW:
        dispatch(setSelectedCasinoGameType('Game Show'))
        break
    }
  }

  const handleSelectLanguageChange = (selectedOption) => {
    console.log(selectedOption)
  }

  const handleClickOutside = (event) => {
    if (sliderRef.current && !sliderRef.current.contains(event.target) && isAsideOpen) {
      console.log('Hello')
      setIsAsideOpen(true)
    }
  }

  useEffect(() => {
    /**
     * Alert if clicked on outside of element
    */
    // Bind the event listener
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      // Unbind the event listener on clean up
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sliderRef, isAsideOpen])

  useEffect(() => {
    dispatch(setShowSideNav(getItem('showSideNav')))
  }, [])

  useEffect(() => {
    window.addEventListener('resize', setWindowDimensions)
    return () => {
      window.removeEventListener('resize', setWindowDimensions)
    }
  }, [])

  useEffect(() => {
    if (windowWidth <= 768) {
      setItem('showSideNav', false)
      dispatch(setShowSideNav(false))
    }
  }, [windowHeight, windowWidth])

  return (
    <>
      {/* <Header /> */}
      {/* NEW SIDEBAR DESIGN START */}
      <div className={`sidebar
        ${isToggled ? 'sidebar-open-bg' : 'sidebar-close-bg'}
         ${isAsideOpen ? 'mob-sidebar-open-bg' : 'mob-sidebar-close-bg'}`}
      >
        <aside ref={sliderRef}>
          <div className='sidenav-warp'>
            <div className='sidenav-list'>
              <div className='sub-list d-none d-sm-block' onClick={toggleClass}>
                <a href='#' className='list-item' data-placement='top' data-toggle='tooltip'>
                  <span className='icon collapse-icon'>
                    <CollapseMenuIcon />
                  </span>
                  <span className='text fw-light'>Collapse menu</span>
                </a>
              </div>

              {isLoggedIn &&
                (
                  <div className='level-section d-flex cursor-pointer' onClick={() => setShowProfilePopup(true)}>
                    <div className='level-img d-flex justify-content-center align-items-center position-relative'>
                      <img src='/assets/images/level.png' alt='level img' />
                      <span className='position-absolute inset-0 d-flex justify-content-center align-items-center'>
                        {user?.level ? user?.level : '1'}
                      </span>
                    </div>
                    <div className='user-info'>
                      <div className='d-flex justify-content-between'>
                        <span>{user?.userName}</span>
                        <span>{user?.level ? `Level ${user?.level}` : 'Level 1'}</span>
                      </div>
                      <div className='progress'>
                        <div className='progress-bar' role='progressbar' aria-label='Success example' style={{ width: '25%' }} aria-valuenow='25' aria-valuemin='0' aria-valuemax='100' />
                      </div>
                    </div>
                    {
                      showProfilePopup && <MyProfileModal user={user} showModal={showProfilePopup} onClose={() => setShowProfilePopup(!showProfilePopup)} />
                    }
                  </div>)}

              <div className='sidebar-menu d-sm-none'>
                <HomeFilterSection
                  show='true'
                />
              </div>

              <div className='sub-list'>
                {/* All Games */}
                <NavLink
                  to={ROUTE_PATHS.CASINO}
                  exact
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='All Games'
                  onClick={() => dispatch(setSelectedCasinoGameType('All'))}
                >
                  <span className='icon'>
                    <AllGamesIcon />
                  </span>
                  <span className='text'>All Games</span>
                </NavLink>

                {/* Favorite */}
                <NavLink
                  to={ROUTE_PATHS.FAV_CATEGORY}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title={t('sideNavBar.comingSoon')}
                  onClick={() => handleProtectedRoutes(ROUTE_PATHS.FAV_CATEGORY)}
                >
                  <span className='icon'>
                    <FavoritesIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.favorites')}</span>
                </NavLink>

                {/* Recent */}
                <NavLink
                  to={ROUTE_PATHS.RECENTLY_PLAYED}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title={t('sideNavBar.comingSoon')}
                  onClick={() => handleProtectedRoutes(ROUTE_PATHS.RECENTLY_PLAYED)}
                >
                  <span className='icon'>
                    <RecentIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.recent')}</span>
                </NavLink>
              </div>

              <div className='sub-list custom-game-list'>
                {/* Slot Games */}
                <NavLink to={ROUTE_PATHS.SLOTS} className='list-item' data-placement='top' data-toggle='tooltip' title={t('sideNavBar.comingSoon')} onClick={() => handleGameTypeSelection(CasinoGameTypeList.SLOTS)}>
                  <span className='icon'>
                    <SlotIcon className='slot-icon' />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.slots')}</span>
                </NavLink>

                {/* Game Show */}
                <NavLink to={ROUTE_PATHS.GAME_SHOW} className='list-item' data-placement='top' data-toggle='tooltip' title={t('sideNavBar.comingSoon')} onClick={() => handleGameTypeSelection(CasinoGameTypeList.GAME_SHOW)}>
                  <span className='icon'>
                    <GameShowsIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.shows')}</span>
                </NavLink>

                {/* Blackjack Game */}
                <NavLink
                  to={ROUTE_PATHS.ALL_BLACKJACK_GAMES}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Blackjack'
                >
                  <span className='icon'>
                    <BlackJackIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.blackjack')}</span>
                </NavLink>

                {/* Roulette Game */}
                <NavLink
                  to={ROUTE_PATHS.ALL_ROULETTE_GAMES}
                  className='list-item'
                  data-placement='top'
                  data-toggle='roulette'
                  title='Roulette'
                >
                  <span className='icon icon-roulette'>
                    <RouletteIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.roulette')}</span>
                </NavLink>

                {/* Atomic Roulette Game */}
                <NavLink
                  to={ROUTE_PATHS.LOBBY_STREAMS_LIST}
                  className='list-item'
                  data-placement='top'
                  data-toggle='atomic_roulette'
                  title='Atomic-Roulette'
                >
                  <span className='icon'>
                    <AtomicRouletteIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.atomicRoulette')}</span>
                </NavLink>

                {/* Baccarat Game */}
                <NavLink
                  to={ROUTE_PATHS.BACCARAT}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title={t('sideNavBar.comingSoon')}
                  onClick={() => handleGameTypeSelection(CasinoGameTypeList.BACCARAT)}
                >
                  <span className='icon'>
                    <BaccaratIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.baccarat')}</span>
                </NavLink>
              </div>

              <div className='sub-list'>

                {/* Feedbacks */}
                <NavLink
                  to={ROUTE_PATHS.FEEDBACK_PAGE} className='list-item' data-placement='top' data-toggle='tooltip' title='Feedback'
                  onClick={() =>
                    handleProtectedRoutes(ROUTE_PATHS.FEEDBACK_PAGE)}
                >
                  <span className='icon'>
                    <FeedbackIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.feedback')}</span>
                </NavLink>

                {/* Partner Program */}
                <NavLink
                  to={ROUTE_PATHS.PARTNER_PROGRAM} className='list-item' data-placement='top' data-toggle='tooltip' title='Partner Program'
                  onClick={() => history.push(ROUTE_PATHS.PARTNER_PROGRAM)}
                >
                  <span className='icon'>
                    <BecomeAPartnerIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.partnerProgram')}</span>
                </NavLink>

                {/* Loyalty Program */}
                <NavLink
                  to={ROUTE_PATHS.LOYALTY_PROGRAM} className='list-item' data-placement='top' data-toggle='tooltip' title='Loyalty Program'
                  onClick={() => history.push(ROUTE_PATHS.LOYALTY_PROGRAM)}
                >
                  <span className='icon'>
                    <LoyaltyProgramIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.loyaltyProgram')}</span>
                </NavLink>

                {/* BLOG */}
                <NavLink
                  to={ROUTE_PATHS.BLOG} className='list-item' data-placement='top' data-toggle='tooltip' title='Blog'
                  onClick={() => history.push(ROUTE_PATHS.BLOG)}
                >
                  <span className='icon'>
                    <BlogIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.blog')}</span>
                </NavLink>

                {/* LIVE_SUPPORT */}
                <NavLink
                  to={ROUTE_PATHS.LIVE_SUPPORT} className='list-item' data-placement='top' data-toggle='tooltip' title='Live Support'
                  onClick={() => history.push(ROUTE_PATHS.LIVE_SUPPORT)}
                >
                  <span className='icon'>
                    <LiveSupportIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.liveSupport')}</span>
                </NavLink>

                {/* PROMOTION */}
                <NavLink
                  to={ROUTE_PATHS.PROMOTION} className='list-item' data-placement='top' data-toggle='tooltip' title='Loyalty Program'
                  onClick={() => history.push(ROUTE_PATHS.PROMOTION)}
                >
                  <span className='icon'>
                    <PromotionIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.promotions')}</span>
                </NavLink>

                {/* SPONSORSHIP */}
                <NavLink
                  to={ROUTE_PATHS.SPONSORSHIP} className='list-item' data-placement='top' data-toggle='tooltip' title='Loyalty Program'
                  onClick={() => history.push(ROUTE_PATHS.SPONSORSHIP)}
                >
                  <span className='icon'>
                    <SponsorshipIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.sponsorships')}</span>
                </NavLink>

                {/* Language */}
                <div className='language-selection'>
                  <CustomSelect
                    className='language-select'
                    icon={<GlobalIcon />}
                    options={DEFAULT_LANGUAGE_OPTIONS}
                    placeholder='Select Language'
                    onChange={handleSelectLanguageChange}
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* <div className={`mobile-bottom-bar ${isAsideOpen ? 'open' : 'close'}`}>
        <ul className='mobile-nav-wrap mb-0 d-flex justify-content-center list-unstyled'>
          <li className='nav-item text-center' onClick={() => setIsAsideOpen(!isAsideOpen)}>
            {
              !isAsideOpen
                ? (
                  <div>
                    <p className='m-0'>
                      <MenuIcon className='me-2 color-change' /> Open Menu
                    </p>
                  </div>
                  )
                : (
                  <div>
                    <CloseIcon className='mb-2 color-change' />
                    <p className='m-0'>
                      Close Menu
                    </p>
                  </div>
                  )
            }

          </li>
        </ul>
      </div> */}

    </>
  )
}

export default React.memo(SideNavbar)
