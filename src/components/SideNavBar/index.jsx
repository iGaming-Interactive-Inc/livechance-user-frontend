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
  HamburgerMenuIcon,
  FavoritesIcon,
  GameShowsIcon,
  LiveSupportIcon,
  PromotionIcon,
  RecentIcon,
  RouletteIcon, SlotIcon,
  SponsorshipIcon
} from '../../icons'
import { setShowSideNav, setShowNotification, setShowSearchPopup, setShowSideBetList } from '../../redux-store/redux-slices/settings'
import { getItem, setItem } from '../../utils/common-services/localstorage.services'
import { ROUTE_PATHS } from '../../utils/constants'

import HomeFilterSection from '../../pages/Home/HomeFilterSection'
import { setSelectedCasinoGameType } from '../../redux-store/redux-slices/Games/casinoGame'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { CasinoGameTypeList } from './constant'
import './sideNavBar.scss'
import MyProfileModal from '../MyProfileModal'
import LevelIcon from '../common/LevelIcon'
import { getCurrentLevelProgressPercentage } from '../../utils/common-functions'

const SideNavbar = ({ isToggled, toggleClass, sideMobileMenuOpen, setMobileSideMenuOpen }) => {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const { user = {} } = useSelector(state => state.user)
  const { showNotification, showSideBetList } = useSelector(state => state.settings)

  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  // const [isAsideOpen, setIsAsideOpen] = useState(true)
  const [showProfilePopup, setShowProfilePopup] = useState(false)
  const sliderRef = useRef()
  const history = useHistory()
  const setWindowDimensions = () => {
    setWindowWidth(window.innerWidth)
    setWindowHeight(window.innerHeight)
  }

  const currentXp = user?.currentXp
  let percentage = 0
  if (currentXp) {
    percentage = getCurrentLevelProgressPercentage(currentXp)
  }

  const closeMobileMenu = () => {
    if (windowWidth <= 1024 && sideMobileMenuOpen) {
      setMobileSideMenuOpen(false)
    }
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
    closeMobileMenu()
  }

  const handleClickOutside = (event) => {
    // Ignore clicks on hamburger menu button to prevent double-toggle
    const isHamburgerClick = event.target.closest && event.target.closest('#hamburger-menu-button')
    if (isHamburgerClick) return

    if (sliderRef.current && !sliderRef.current.contains(event.target) && sideMobileMenuOpen) {
      // Explicitly close the menu instead of toggling to avoid race conditions
      setMobileSideMenuOpen(false)
    }
  }

  const getSideMenuToggleClass = () => {
    const isMobileWidth = windowWidth <= 1024

    if (isMobileWidth && sideMobileMenuOpen) {
      return 'mob-sidebar-open-bg'
    }

    if (!isMobileWidth && isToggled) {
      return 'sidebar-open-bg'
    }

    return 'sidebar-close-bg mob-sidebar-close-bg'
  }

  // Toggle LiveChat widget (maximize/minimize) embedded via public/index.html
  // Falls back to navigating to the Live Support route if the widget isn't available
  const openLiveSupportChat = () => {
    try {
      const widget = window?.LiveChatWidget
      // If the v2 stub is present, prefer it. Its .call() is safe before load (it queues), but .get() throws.
      if (widget?.call) {
        // Try to read current state; if getters aren't ready yet, just enqueue an open.
        try {
          if (widget.get) {
            const state = widget.get('state')
            const visibility = state && state.visibility
            if (visibility === 'maximized') {
              widget.call('minimize')
            } else {
              widget.call('show')
              widget.call('maximize')
            }
            return true
          }
        } catch (e) {
          // Getters not ready yet (mobile/slow networks). Queue an open and do not fallback to route.
          widget.call('show')
          widget.call('maximize')
          return true
        }
        // If no getters at all, still attempt to open.
        widget.call('show')
        widget.call('maximize')
        return true
      }
      // Legacy LC_API fallback (best-effort)
      if (window?.LC_API) {
        if (typeof window.LC_API.minimize_chat_window === 'function' && window?.LC_API?.chat_window_opened) {
          window.LC_API.minimize_chat_window()
        } else if (typeof window.LC_API.open_chat_window === 'function') {
          window.LC_API.open_chat_window()
        } else {
          return false
        }
        return true
      }
    } catch (err) {}
    return false
  }

  useEffect(() => {
    // Register outside click only when mobile side menu is open
    if (windowWidth <= 1024 && sideMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
    // If menu is closed or not on mobile, do not register the listener
    return undefined
  }, [windowWidth, sideMobileMenuOpen])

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
    } else {
      setItem('showSideNav', true)
      dispatch(setShowSideNav(true))
    }
  }, [windowHeight, windowWidth])

  return (
    <>
      {/* <Header /> */}
      {/* NEW SIDEBAR DESIGN START */}
      <div className={`sidebar ${getSideMenuToggleClass()}`}>
        <aside ref={sliderRef}>
          <div className='sidenav-warp'>
            <div className='sidenav-list'>
              <div className='sub-list d-none d-sm-block' onClick={toggleClass}>
                <div className='list-item' data-placement='top' data-toggle='tooltip'>
                  <span className='icon collapse-icon'>
                    <HamburgerMenuIcon />
                  </span>
                  <span className='text fw-light'>Collapse menu</span>
                </div>
              </div>

              {isLoggedIn &&
                (
                  <div className='level-section d-flex cursor-pointer' onClick={() => setShowProfilePopup(true)}>
                    <div className='level-img d-flex justify-content-center align-items-center position-relative'>
                      <LevelIcon level={user?.level} />
                    </div>
                    <div className='user-info'>
                      <div className='d-flex justify-content-between'>
                        <span>{user?.userName}</span>
                        <span>{user?.level ? `Level ${user?.level}` : 'Level 1'}</span>
                      </div>
                      <div className='progress'>
                        <div className='progress-bar' role='progressbar' aria-label='Success example' style={{ width: `${percentage}%` }} aria-valuenow='25' aria-valuemin='0' aria-valuemax='100' />
                      </div>
                    </div>
                  </div>)}

              <div className='sidebar-menu d-sm-none'>
                <HomeFilterSection
                  show='true'
                />
              </div>

              <div className='sub-list'>
                {/* All Games */}
                <NavLink
                  to={ROUTE_PATHS.HOME}
                  exact
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Home'
                  onClick={() => {
                    dispatch(setSelectedCasinoGameType('All'))
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <AllGamesIcon />
                  </span>
                  <span className='text'>Home</span>
                </NavLink>

                {/* Favorite */}
                <NavLink
                  to={ROUTE_PATHS.FAV_CATEGORY}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title={t('sideNavBar.comingSoon')}
                  onClick={() => {
                    handleProtectedRoutes(ROUTE_PATHS.FAV_CATEGORY)
                    closeMobileMenu()
                  }}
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
                  onClick={() => {
                    handleProtectedRoutes(ROUTE_PATHS.RECENTLY_PLAYED)
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <RecentIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.recent')}</span>
                </NavLink>
              </div>

              <div className='sub-list custom-game-list'>
                {/* Atomic Roulette Game */}
                <NavLink
                  to={ROUTE_PATHS.LOBBY_STREAMS_LIST}
                  className='list-item'
                  data-placement='top'
                  data-toggle='atomic_roulette'
                  title='Atomic-Roulette'
                  onClick={closeMobileMenu}
                >
                  <span className='icon'>
                    <AtomicRouletteIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.atomicRoulette')}</span>
                </NavLink>

                {/* Slot Games */}
                <NavLink
                  to={ROUTE_PATHS.SLOTS} className='list-item' data-placement='top' data-toggle='tooltip' title={t('sideNavBar.comingSoon')} onClick={() => {
                    handleGameTypeSelection(CasinoGameTypeList.SLOTS)
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <SlotIcon className='slot-icon' />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.slots')}</span>
                </NavLink>

                {/* Game Show */}
                <NavLink
                  to={ROUTE_PATHS.GAME_SHOW} className='list-item' data-placement='top' data-toggle='tooltip' title={t('sideNavBar.comingSoon')} onClick={() => {
                    handleGameTypeSelection(CasinoGameTypeList.GAME_SHOW)
                    closeMobileMenu()
                  }}
                >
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
                  onClick={closeMobileMenu}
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
                  onClick={closeMobileMenu}
                >
                  <span className='icon icon-roulette'>
                    <RouletteIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.roulette')}</span>
                </NavLink>

                {/* Baccarat Game */}
                <NavLink
                  to={ROUTE_PATHS.BACCARAT}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title={t('sideNavBar.comingSoon')}
                  onClick={() => {
                    handleGameTypeSelection(CasinoGameTypeList.BACCARAT)
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <BaccaratIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.baccarat')}</span>
                </NavLink>
              </div>

              <div className='sub-list'>
                {/* Static items as requested */}
                {/* History */}
                <a
                  href='#'
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Bet History'
                  onClick={(e) => {
                    e.preventDefault()
                    dispatch(setShowSideBetList(!showSideBetList))
                    dispatch(setShowSearchPopup(false))
                    dispatch(setShowNotification(false))
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <RecentIcon />
                  </span>
                  <span className='text'>History</span>
                </a>

                {/* Transactions */}
                <NavLink
                  to={ROUTE_PATHS?.TRANSACTIONS || '#'}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Transactions'
                  onClick={closeMobileMenu}
                >
                  <span className='icon'>
                    <SponsorshipIcon />
                  </span>
                  <span className='text'>Transactions</span>
                </NavLink>

                {/* Notifications */}
                {/* Note: Using <a> with preventDefault instead of <NavLink> because this item has no route.
                    NavLink would apply an "active" class based on URL and trigger the glow effect defined in sideNavBar.scss. */}
                <a
                  href='#'
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Notifications'
                  onClick={(e) => {
                    e.preventDefault()
                    if (isLoggedIn) {
                      dispatch(setShowSideBetList(false))
                      dispatch(setShowSearchPopup(false))
                      dispatch(setShowNotification(!showNotification))
                    } else {
                      handleProtectedRoutes(ROUTE_PATHS.LOGIN)
                    }
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <PromotionIcon />
                  </span>
                  <span className='text'>Notifications</span>
                </a>

                {/* Settings */}
                {/* Note: Settings has a route. Use NavLink so it can receive the 'active' class and show the glow when the route is active. */}
                {/* <NavLink */}
                {/*  to={ROUTE_PATHS.SETTINGS} */}
                {/*  className='list-item' */}
                {/*  data-placement='top' */}
                {/*  data-toggle='tooltip' */}
                {/*  title='Settings' */}
                {/*  onClick={closeMobileMenu} */}
                {/* > */}
                {/*  <span className='icon'> */}
                {/*    <GlobalIcon /> */}
                {/*  </span> */}
                {/*  <span className='text'>Settings</span> */}
                {/* </NavLink> */}

                {/* Become a Partner */}
                <NavLink
                  to={ROUTE_PATHS.PARTNER_PROGRAM}
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Become a Partner'
                  onClick={closeMobileMenu}
                >
                  <span className='icon'>
                    <BecomeAPartnerIcon />
                  </span>
                  <span className='text'>Become a Partner</span>
                </NavLink>

                {/* Live Support (opens LiveChat widget) */}
                <a
                  href='#'
                  className='list-item'
                  data-placement='top'
                  data-toggle='tooltip'
                  title='Live Support'
                  onClick={(e) => {
                    e.preventDefault()
                    openLiveSupportChat()
                    closeMobileMenu()
                  }}
                >
                  <span className='icon'>
                    <LiveSupportIcon />
                  </span>
                  <span className='text'>{t('sideNavBar.casinoTabsList.liveSupport')}</span>
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
      {
        showProfilePopup && (
          <MyProfileModal
            user={user}
            showModal={showProfilePopup}
            onClose={() => {
              setShowProfilePopup(false)
            }}
            setShowProfilePopup={setShowProfilePopup}
          />
        )
      }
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
