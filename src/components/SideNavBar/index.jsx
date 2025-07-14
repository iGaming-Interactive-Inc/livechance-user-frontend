import React, { useEffect, useRef, useState } from 'react'
import { NavLink, useHistory } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'

import { setShowSideNav } from '../../redux-store/redux-slices/settings'
import { getItem, setItem } from '../../utils/common-services/localstorage.services'
import { ROUTE_PATHS } from '../../utils/constants'
import {
  BlackJackIcon, CloseXIcon, MenuIcon, RouletteIcon, SlotsIcon,
  AtomicRouletteIcon, FeedbackIcon, LoyaltyProgramIcon,
  BlogIcon, LiveSupportIcon, PromotionIcon, SponsorshipIcon,
  CollapseMenuIcon, AllGamesIcon, FavoritesIcon, RecentIcon,
  GameShowsIcon, BecomeAPartnerIcon,
  GlobalIcon,
  BaccaratIcon
} from '../../icons'

import './sideNavBar.scss'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { setSelectedCasinoGameType } from '../../redux-store/redux-slices/Games/casinoGame'
import { CasinoGameTypeList } from './constant'
import CustomSelect from '../CustomSelect'
import { DEFAULT_LANGUAGE_OPTIONS } from '../../pages/AHOriginalsGames/Roulette/AtomicRoulette/Game/constants'

function SideNavbar () {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const [isAsideOpen, setIsAsideOpen] = useState(false)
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
  useEffect(() => {
    /**
     * Alert if clicked on outside of element
     */
    function handleClickOutside (event) {
      if (sliderRef.current && !sliderRef.current.contains(event.target) && isAsideOpen) {
        console.log('Hello')
        setIsAsideOpen(false)
      }
    }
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

  // sidebar toggle class
  const [isToggled, setIsToggled] = useState(false)
  const toggleClass = () => {
    setIsToggled(!isToggled)
  }

  return (
    <>
      {/* NEW SIDEBAR DESIGN START */}
      <aside
        ref={sliderRef}
        className={`${isAsideOpen ? 'sidebar-open' : ''} ${isToggled ? 'IsCollapsed' : 'aside'}`}
      >
        <div className='btn-wrap'>
          <NavLink
            to={ROUTE_PATHS.CASINO}
            className='btn custom-btn custom-btn-color casino-btn'
            isActive={(_, location) => {
              const isCasinoRoutes = !!location.pathname.match(ROUTE_PATHS.HOME) || !!location.pathname.match(ROUTE_PATHS.CRASH_GAME) ||
                !!location.pathname.match(ROUTE_PATHS.DICE_GAME) || !!location.pathname.match(ROUTE_PATHS.DICE_GAME_DEMO) ||
                !!location.pathname.match(ROUTE_PATHS.MINE_GAME) || !!location.pathname.match(ROUTE_PATHS.GAME_CATEGORY) ||
                !!location.pathname.match(ROUTE_PATHS.FAV_CATEGORY) || !!location.pathname.match(ROUTE_PATHS.CASINO_GAMES) ||
                !!location.pathname.match(ROUTE_PATHS.BLACKJACK_GAME) || !!location.pathname.match(ROUTE_PATHS.ROULETTE) ||
                !!location.pathname.match(ROUTE_PATHS.RECENTLY_PLAYED || !!location.pathname.match(ROUTE_PATHS.BACCARAT) || !!location.pathname.match(ROUTE_PATHS.SLOTS) ||
                  !!location.pathname.match(ROUTE_PATHS.GAME_SHOW))

              if (isCasinoRoutes || location.pathname === '/casino') {
                return true
              }
              return false
            }}
            title='Casino'
            onClick={() => dispatch(setSelectedCasinoGameType('All'))}
          >
            <span className='text'>{t('sideNavBar.tabs.casino')}</span>
          </NavLink>

          <a href='#' className='btn custom-btn sports-btn' title={t('sideNavBar.comingSoon')}>
            <span className='text'>{t('sideNavBar.tabs.sports')}</span>
          </a>

          <div className='d-block d-md-none'>
            {/* <LanguageSwitcher /> */}
          </div>
        </div>
        <div className='sidenav-warp'>
          {/* <NavLink to={ROUTE_PATHS.CASINO} className='text-decoration-none' onClick={() => setIsAsideOpen(false)}>
            <h6 className='title-text'>{t('sideNavBar.tabs.casino')}</h6>
          </NavLink> */}
          <div className='sidenav-list'>

            <div className='sub-list' onClick={toggleClass}>
              <a href='#' className='list-item' data-placement='top' data-toggle='tooltip'>
                <span className='icon collapse-icon'>
                  <CollapseMenuIcon />
                </span>
                <span className='text fw-light'>Collapse Menu</span>
              </a>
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

            <div className='sub-list'>
              {/* Slot Games */}
              <NavLink to={ROUTE_PATHS.SLOTS} className='list-item' data-placement='top' data-toggle='tooltip' title={t('sideNavBar.comingSoon')} onClick={() => handleGameTypeSelection(CasinoGameTypeList.SLOTS)}>
                <span className='icon'>
                  <SlotsIcon />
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
                to={ROUTE_PATHS.ATOMIC_ROULETTE}
                className='list-item'
                data-placement='top'
                data-toggle='atomic_roulette'
                title='Atomic-Roulette'
                onClick={() => setIsAsideOpen(false)}
              >
                <span className='icon'>
                  <AtomicRouletteIcon />
                </span>
                <span className='text'><span style={{ color: 'red' }}>LIVE</span> {t('sideNavBar.casinoTabsList.atomicRoulette')}</span>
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
      </aside>
      <div className='sidebar-overlay' />

      <div className='mobile-bottom-bar d-md-none'>
        <ul className='mobile-nav-wrap mb-0 d-flex justify-content-center'>
          <li className='nav-item flex-0'>
            <span className='nav-link' onClick={() => setIsAsideOpen(!isAsideOpen)}>
              <span className='icon'>
                {isAsideOpen ? <CloseXIcon /> : <MenuIcon />}
              </span>
              <span className='text'>{t('sideNavBar.menu')}</span>
            </span>
          </li>

        </ul>
      </div>
    </>
  )
}

export default React.memo(SideNavbar)
