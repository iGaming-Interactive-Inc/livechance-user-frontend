import React, { lazy, useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useHistory, useLocation, withRouter } from 'react-router-dom'

import {
  HamburgerMenuIcon,
  WhiteSearch
} from '../../icons'
import AllRoundHistory from '../../pages/AHOriginalsGames/CrashGame/CrashGame/components/CrashGameResultSection/AllRoundHistoryModal'
import RoundHistoryModal from '../../pages/AHOriginalsGames/CrashGame/CrashGame/components/CrashGameResultSection/RoundHistoryModel'
import SelectedMyBetHistory from '../../pages/AHOriginalsGames/DiceGame/components/BetHistoryModal/SelectedMyBetHistory'
import '../../pages/Casino/casinoPage.scss'
import ForgetPassword from '../../pages/ForgetPassword'
import Login from '../../pages/Login'
import LoginOtpPopUp from '../../pages/QrCode/OtpPopup'
import Register from '../../pages/Register'
import Wallet from '../../pages/Wallet'
import { setAppendNewAllBets } from '../../redux-store/redux-slices/games'
// import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'
import {
  setAffilateCode,
  setShowLoginPopup,
  setShowsignUpPopup
} from '../../redux-store/redux-slices/gameSetting'
import { setShowNotification, setShowSearchPopup, setShowSideBetList } from '../../redux-store/redux-slices/settings'
import {
  setSelectedWallet,
  showLoginOtpHandle
} from '../../redux-store/redux-slices/Users/user'
import { getAllFavoriteGames, getCustomGameDetails } from '../../redux-store/redux/thunk/game'
import {
  getAllCurrency,
  // getEncourageWordsSetting,
  getGameSetting,
  setUpdateAffilateCount
} from '../../redux-store/redux/thunk/gameSetting'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import useCurrentGameAllBetsSocket from '../../socket-resources/hooks/useCurrentGameAllBetsSocket'
import { getAuthToken, setCurrentSelectedCurrency, getFirstBonusPurchasedFlag, setFirstBonusPurchasedFlag } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'
import WalletSetting from '../CurrencyDropdown/WalletSetting'
import GamePopup from '../GamePopup'
import WalletPopupContent from '../GamePopupContent/WalletPopupContent'
import Popup from '../Popup'
import SearchPopup from '../SearchPopup'
import './header.scss'
// import { invert } from 'lodash'
import Bonus from '../Bonus'
import { useToast } from '../CustomAddToast'
import MyProfile from '../MyProfile'
import Statistics from '../Statistics'
import WelcomeBonusPopup from '../BonusPopup/WelcomeBonusPopup'
import FirstPurchaseBonusPopup from '../BonusPopup/FirstPurchaseBonusPopup'
import LimitedTimeOfferPopup from '../BonusPopup/LimitedTimeOfferPopup'
import { loadSweepPackages } from '../../redux-store/redux/thunk/purchase/purchase'

const Loader = lazy(() => import('../Loader'))
const WalletSubscription = lazy(() => import('../../components/WalletSubscription'))

const Header = (props) => {
  const { showLandingPage, toggleMobileSideMenu } = props
  const { t } = useTranslation('home')
  const token = !!getAuthToken()
  const isDemoGame = window?.location?.pathname?.match('/demo')
  // const { address, isConnected } = useAccount()
  const [showPopup, setShowPopup] = useState(false)
  const [showWalletSetting, setShowWalletSetting] = useState(false)
  const [showResetMailPopup, setShowResetMailPopup] = useState(false)
  const [showWalletPopup, setShowWalletPopup] = useState(false)
  const [walletPopup, setWalletPopup] = useState(false)
  const [profilePopup, setProfilePopup] = useState(false)
  const [statisticPopup, setStatisticPopup] = useState(false)
  const [bonusPopup, setBonusPopup] = useState(false)
  const [showWelcomeBonusPopup, setShowWelcomeBonusPopup] = useState(false)
  const [showFirstPurchaseBonusPopup, setShowFirstPurchaseBonusPopup] = useState(false)
  const [showLimitedTimeOfferPopup, setShowLimitedTimeOfferPopup] = useState(false)

  const { addToast } = useToast()
  const history = useHistory()
  const { search, pathname } = useLocation()
  const affiliateCode = new URLSearchParams(search).get('affiliateCode')
  const { showLoginOtp, loading, showRoundHistoryModel, welcomeBonus } = useSelector(
    (state) => state.user
  )
  const { gameMusic } = useSelector(
    (state) => state.gameSetting
  )
  const { showCrashGameHistoryModal } = useSelector(
    (state) => state.crashGame
  )
  const { showDiceSelectBetHistory } = useSelector(state => state.diceGame)

  const musicSoundRef = useRef(null)

  const dispatch = useDispatch()
  const { user, selectedWallet, fetchingUserInfo } = useSelector((state) => state.user)
  const { systemGameData, allCurrencies, showsignUpPopup, showLoginPopup } = useSelector((state) => state.gameSetting)
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)
  const { showSearchPopup } = useSelector(state => state?.settings)

  const getActiveStream = (hostName, lobbyListing) => {
    return lobbyListing.find(
      (stream) => stream.hostName === hostName && stream.isLiveStreamActive
    )
  }

  const handleJoinStreamRedirect = useCallback(() => {
    const isPendingRedirect = sessionStorage.getItem('pendingInviteRedirect')
    if (isPendingRedirect === 'true') {
      const pendingHostName = sessionStorage.getItem('pendingInviteHostName')
      const lobbyListing = atomicRouletteRunningRounds?.data?.lobbyListing || []

      const activeStream = getActiveStream(pendingHostName, lobbyListing)

      if (activeStream) {
        const joinStreamPath = ROUTE_PATHS.PLAYER_DEFAULT_LOBBY_PAGE
          .replace(':streamerId', activeStream.userId)
          .replace(':streamId', activeStream.meetingId)

        sessionStorage.removeItem('pendingInviteRedirect')
        sessionStorage.removeItem('pendingInviteHostName')
        history.push(joinStreamPath, activeStream)
      } else {
        sessionStorage.removeItem('pendingInviteRedirect')
        sessionStorage.removeItem('pendingInviteHostName')
      }
    } else if (user?.signInCount && user?.signInCount === 1) {
      const lobbyListing = atomicRouletteRunningRounds?.data?.lobbyListing || []
      const activeStream = getActiveStream(user?.referrerCode, lobbyListing)
      const isFirstLoginJoinStream = sessionStorage.getItem('isFirstLoginJoinStream')
      if (activeStream && isFirstLoginJoinStream !== 'true') {
        const joinStreamPath = ROUTE_PATHS.PLAYER_DEFAULT_LOBBY_PAGE
          .replace(':streamerId', activeStream.userId)
          .replace(':streamId', activeStream.meetingId)
        history.push(joinStreamPath, activeStream)
        sessionStorage.setItem('isFirstLoginJoinStream', 'true')
      }
    }
  }, [history, atomicRouletteRunningRounds, user])

  const listenBlackjackGameAllBets = useCurrentGameAllBetsSocket('/blackJack-game')
  const listenRouletteGameAllBet = useCurrentGameAllBetsSocket('/roulette-game')
  const listenDiceGameAllBet = useCurrentGameAllBetsSocket('/dice-game')

  useEffect(() => {
    const cleanBlackjackGameAllBets = listenBlackjackGameAllBets(handleAllBetsRealTime)
    const cleanRouletteGameAllBets = listenRouletteGameAllBet(handleAllBetsRealTime)
    const cleanDiceGameAllBets = listenDiceGameAllBet(handleAllBetsRealTime)
    return () => {
      cleanBlackjackGameAllBets()
      cleanRouletteGameAllBets()
      cleanDiceGameAllBets()
    }
  }, [])

  const handleAllBetsRealTime = ({ data }) => {
    const latestBets = []
    latestBets.push(data.bets)
    if (latestBets?.length) dispatch(setAppendNewAllBets({ latestBets }))
  }

  useEffect(() => {
    if (token) {
      try {
        dispatch(fetchUserInformation())
        dispatch(getAllFavoriteGames({ data: { offset: 0, limit: 20 } }))
        dispatch(loadSweepPackages({ page: 1, limit: 10 }))
      } catch (e) {
        addToast({ message: e.message, appearance: 'error' })
      }
    }
  }, [token, dispatch, addToast])

  useEffect(() => {
    if (affiliateCode) {
      dispatch(setShowsignUpPopup(true))
      dispatch(setAffilateCode(affiliateCode))
      dispatch(setUpdateAffilateCount({ affiliateCode }))
    }
  }, [window.location.pathname, affiliateCode])

  const handlesignUpPopClose = () => {
    dispatch(setShowsignUpPopup(false))
    if (affiliateCode && !token) {
      history.push('/')
    }
  }

  const handleSwitchToLogin = () => {
    dispatch(setShowsignUpPopup(false))
    dispatch(setShowLoginPopup(true))
  }

  const handleSwitchToRegister = () => {
    dispatch(setShowLoginPopup(false))
    dispatch(setShowsignUpPopup(true))
  }

  const handleLogInPopClose = () => {
    dispatch(setShowLoginPopup(false))
  }

  useEffect(() => {
    if (pathname === '/signUp') {
      dispatch(setShowsignUpPopup(true))
    } else if (pathname === '/login') {
      dispatch(setShowLoginPopup(true))
    }
  }, [pathname])

  useEffect(() => {
    musicSoundRef.current = new Audio()
    musicSoundRef.current.src = '/assets/images/file_example_MP3_700KB.mp3'
    musicSoundRef.current.loop = true
    dispatch(getCustomGameDetails())

    return () => {
      musicSoundRef.current.pause()
    }
  }, [])

  useEffect(() => {
    // Set user to redux
    if (gameMusic) {
      musicSoundRef?.current?.play()
    } else {
      musicSoundRef.current?.pause()
    }
  }, [gameMusic])

  useEffect(() => {
    setWalletPopup(false)
  }, [walletPopup])

  useEffect(() => {
    if (user?.isPurchasePackageDone === false && fetchingUserInfo === false && pathname === ROUTE_PATHS.HOME && token && !showWelcomeBonusPopup) {
      const isFirstBonusPurchased = getFirstBonusPurchasedFlag()

      if (isFirstBonusPurchased !== 'true') {
        const isFirstBonusDisplayed = sessionStorage.getItem('isFirstBonusDisplayed')
        if (user.signInCount && user.signInCount === 1 && isFirstBonusDisplayed) {
          setShowFirstPurchaseBonusPopup(true)
        } else if (user.signInCount && user.signInCount > 1) {
          setShowFirstPurchaseBonusPopup(true)
        }
      } else {
        // If purchase already done (flag set), redirect if pending
        handleJoinStreamRedirect()
      }
    } else if (user?.isPurchasePackageDone && pathname === ROUTE_PATHS.HOME) {
      if (showFirstPurchaseBonusPopup) {
        setShowFirstPurchaseBonusPopup(false)
      }
      if (showLimitedTimeOfferPopup) {
        setShowLimitedTimeOfferPopup(false)
      }
      // If purchase already done, redirect if pending
      handleJoinStreamRedirect()
    }
    if (pathname !== ROUTE_PATHS.home && showFirstPurchaseBonusPopup) {
      setShowFirstPurchaseBonusPopup(false)
    }
    if (pathname !== ROUTE_PATHS.home && showLimitedTimeOfferPopup) {
      setShowLimitedTimeOfferPopup(false)
    }
  }, [pathname, token, showWelcomeBonusPopup, user?.isPurchasePackageDone, fetchingUserInfo])

  useEffect(() => {
    if (user) {
      if (!selectedWallet) {
        if (user?.userSetting?.currencyId) {
          // Set current selected currency in local storage so we can have the currency symbol
          setCurrentSelectedCurrency(user?.userSetting?.currencyId)
          dispatch(setSelectedWallet(user?.userSetting?.currencyId))
        } else {
          const currentWallet =
            user.wallets.find((ele) => ele.primary) || user.wallets[0]
          setCurrentSelectedCurrency(currentWallet?.currencyId)
          dispatch(setSelectedWallet(currentWallet))
        }
      }

      const isFirstBonusDisplayed = sessionStorage.getItem('isFirstBonusDisplayed')
      const shouldShowWelcomeBonus = Boolean(user.signInCount && user.signInCount === 1 && isFirstBonusDisplayed !== 'true')

      if (shouldShowWelcomeBonus) {
        setShowWelcomeBonusPopup(true)
        sessionStorage.setItem('isFirstBonusDisplayed', 'true')
      }
    }
  }, [user])

  useEffect(() => {
    if (!allCurrencies?.length) dispatch(getAllCurrency())
  }, [allCurrencies])

  useEffect(() => {
    if (!systemGameData?.length) dispatch(getGameSetting())
  }, [systemGameData])

  const handleSelectWallet = useCallback((wallet) => {
    dispatch(setSelectedWallet(wallet))
  }, [])

  const handleLogoClick = useCallback(() => {
    // Logo click handler - no casino launch data to reset
    history.push(ROUTE_PATHS.HOME)
  }, [])

  // const handleSideBetListToggle = useCallback(() => {
  //   dispatch(setShowSearchPopup(false))
  //   dispatch(setShowNotification(false))
  //   dispatch(setShowSideBetList(!showSideBetList))
  // }, [showSideBetList])
  //
  // const handleShowNotification = useCallback(() => {
  //   dispatch(setShowSideBetList(false))
  //   dispatch(setShowSearchPopup(false))
  //   dispatch(setShowNotification(!showNotification))
  // }, [showNotification])

  // useEffect(() => {
  //   addToast({ message: 'Hello error!', appearance: 'error' })
  //   addToast({ message: 'Hello success!', appearance: 'success' })
  //   addToast({ message: 'Hello warning!', appearance: 'warning' })
  //   addToast({ message: 'Hello bad request!', appearance: 'badRequest' })
  // }, [])

  // useEffect(() => {
  //   const toasts = [
  //     { message: 'Hello error!', appearance: 'error' },
  //     { message: 'Hello success!', appearance: 'success' },
  //     { message: 'Hello warning!', appearance: 'warning' },
  //     { message: 'Hello bad request!', appearance: 'badRequest' }
  //   ]

  //   let index = 0
  //   const intervalId = setInterval(() => {
  //     addToast(toasts[index])
  //     index = (index + 1) % toasts.length // loop back to the start of the array
  //   }, 1000) // 1000ms = 1s

  //   return () => clearInterval(intervalId) // clean up the interval when the component unmounts
  // }, [])

  return (
    <>
      {/* NEW HEADER DESIGN START */}

      <header className={`sticky-top d-flex  ${!!showLandingPage && 'd-none'} justify-content-between align-items-center`}>
        <div className='d-flex justify-content-between align-items-center w-100 h-100'>
          <div className='d-flex justify-content-start align-items-center flex-1'>
            <NavLink to={ROUTE_PATHS.HOME} onClick={handleLogoClick} className='header-logo'>
              {token
                ? (
                  <>
                    <img src='/assets/images/logo/logo-icon.svg' className='d-block d-sm-none logo-icon-only' alt='Brand-logo' />
                    <img src='/assets/images/logo/logo.svg' className='img-fluid d-none d-sm-block' alt='Brand-logo' />
                  </>
                  )
                : (
                  <img src='/assets/images/logo/logo.svg' className='img-fluid mx-auto d-block' alt='Brand-logo' />
                  )}
            </NavLink>
          </div>
          {!!token && !isDemoGame &&
            <WalletSubscription
              handleSelectWallet={handleSelectWallet}
              setShowWalletSetting={setShowWalletSetting}
              setShowWalletPopup={(val) => {
                setShowWalletPopup(val)
                if (val) window.dispatchEvent(new CustomEvent('sensitive-overlay-opened'))
              }}
            />}
          <div className='menu-wrap'>
            <div className='btn-box d-flex gap-4 align-items-center'>
              {token
                ? (
                  <>
                    <button
                      className={`border-0 bg-transparent d-none d-sm-block ${showSearchPopup ? 'active' : ''}`}
                      onClick={() => {
                        dispatch(setShowNotification(false))
                        dispatch(setShowSideBetList(false))
                        dispatch(setShowSearchPopup(true))
                      }}
                    >
                      <WhiteSearch />
                    </button>

                    {/* <div className='dropdown d-none d-sm-block'> */}
                    {/*  <button */}
                    {/*    className='border-0 bg-transparent profile-menu position-relative' */}
                    {/*    type='button' */}
                    {/*    id='profileMenuButton' */}
                    {/*    data-bs-toggle='dropdown' */}
                    {/*    aria-expanded='false' */}
                    {/*    onClick={() => { */}
                    {/*      dispatch(setShowNotification(false)) */}
                    {/*      dispatch(setShowSideBetList(false)) */}
                    {/*      dispatch(setShowSearchPopup(false)) */}
                    {/*    }} */}
                    {/*  > */}
                    {/*    <UserIcon /> */}
                    {/*    <span className='count-number position-absolute'> */}
                    {/*      2 */}
                    {/*    </span> */}
                    {/*  </button> */}
                    {/*  <ul */}
                    {/*    className='dropdown-menu dropdown-menu-end p-0 overflow-hidden' */}
                    {/*    aria-labelledby='profileMenuButton' */}
                    {/*  > */}
                    {/*    <li> */}
                    {/*      <NavLink to={ROUTE_PATHS.PROFILE.ROOT} className='dropdown-item'> */}
                    {/*        <MyProfileMenuIcon /> */}
                    {/*        <span className='text flex-1'>My Profile</span> */}
                    {/*        <RightArrowIcon style={{ width: '8px' }} /> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <NavLink to={ROUTE_PATHS.PROFILE.ROOT} className='dropdown-item'> */}
                    {/*        <BetListIcon /> */}
                    {/*        <span className='text'>Bet History</span> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <NavLink to='#' onClick={handleShowNotification} className='dropdown-item'> */}
                    {/*        <BellSolidIcon /> */}
                    {/*        <span className='text'>Notification<span className='notification-number'>(2 New)</span></span> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <NavLink to='/transactions' className='dropdown-item'> */}
                    {/*        <span className='icon'> */}
                    {/*          <TransactionMenuIcon /> */}
                    {/*        </span> */}
                    {/*        <span className='text'>Transactions</span> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <NavLink to='/settings' className='dropdown-item'> */}
                    {/*        <span className='icon'> */}
                    {/*          <SettingMenuIcon /> */}
                    {/*        </span> */}
                    {/*        <span className='text'>Settings</span> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <NavLink to={ROUTE_PATHS.KYC} className='dropdown-item'> */}
                    {/*        <span className='icon'> */}
                    {/*          <KycMenuIcon /> */}
                    {/*        </span> */}
                    {/*        <span className='text'>KYC Verification</span> */}
                    {/*      </NavLink> */}
                    {/*    </li> */}
                    {/*    <li> */}
                    {/*      <a href='#' className='dropdown-item logout-menu' onClick={handleLogOut}> */}
                    {/*        <span className='icon'> */}
                    {/*          <LogOutIcon /> */}
                    {/*        </span> */}
                    {/*        <span className='text'>Logout</span> */}
                    {/*      </a> */}
                    {/*    </li> */}
                    {/*  </ul> */}
                    {/* </div> */}

                    <button
                      type='button'
                      className='border-0 bg-transparent px-1 d-block d-sm-none'
                      id='hamburger-menu-button'
                      onClick={() => {
                        toggleMobileSideMenu()
                      }}
                    >
                      <HamburgerMenuIcon />
                    </button>

                    {/* <button type='button' className='border-0 bg-transparent d-none d-sm-block' id='bet-list-button' onClick={handleSideBetListToggle} title='Bet List'> */}
                    {/*  <BetListIcon /> */}
                    {/* </button> */}

                    {/* <button */}
                    {/*  className={`border-0 bg-transparent notification-btn d-none d-sm-block  ${showNotification ? 'active' : ''}`} */}
                    {/*  onClick={handleShowNotification} */}
                    {/* > */}
                    {/*  <BellSolidIcon /> */}
                    {/* </button> */}
                  </>
                  )
                : (
                  <>
                    <button
                      type='button'
                      className='border-0 bg-transparent border'
                      onClick={() => dispatch(setShowLoginPopup(true))}
                    >
                      {t('login')}
                    </button>
                    <button
                      type='button'
                      className='signUp-btn border-0'
                      onClick={() => dispatch(setShowsignUpPopup(true))}
                    >
                      {t('register')}
                    </button>
                  </>
                  )}
            </div>
          </div>
        </div>
      </header>
      {/* NEW HEADER DESIGN END */}

      <Login
        showLoginPopUp={showLoginPopup}
        handleLogInPopClose={handleLogInPopClose}
        handleSwitchToRegister={handleSwitchToRegister}
      />
      <Register
        setShowPopup={setShowPopup}
        showsignUpPopup={showsignUpPopup}
        handlesignUpPopClose={handlesignUpPopClose}
        handleSwitchToLogin={handleSwitchToLogin}
      />
      <ForgetPassword />
      <GamePopup
        className={walletPopup && 'popupHide'}
        id='walletModal'
        modalContentClass='wallet-popup'
        handleCloseModal={() => setWalletPopup(false)}
      >
        <WalletPopupContent setWalletPopup={setWalletPopup} />
      </GamePopup>
      {loading && <Loader />}

      {showPopup && (

        <Popup
          handleClose={() => {
            setShowPopup(false)
          }}
          content={t('signUp.registerEmailPopupContent')}
        />
      )}

      {showResetMailPopup && (
        <Popup
          handleClose={() => {
            setShowResetMailPopup(false)
          }}
          content={t('signin.resetMailSentSuccessContent')}
        />
      )}

      {showLoginOtp && (
        <LoginOtpPopUp
          showPopup={showLoginOtp}
          handleClose={showLoginOtpHandle}
        />
      )}
      {
        showWelcomeBonusPopup && (
          <WelcomeBonusPopup
            welcomeBonus={welcomeBonus}
            onCancel={() => {
              setShowWelcomeBonusPopup(false)
            }}
          />
        )
      }
      {
        showFirstPurchaseBonusPopup && (
          <FirstPurchaseBonusPopup
            onCancel={() => {
              setShowFirstPurchaseBonusPopup(false)
              setShowLimitedTimeOfferPopup(true)
            }}
            onPurchaseSuccess={() => {
              setShowFirstPurchaseBonusPopup(false)
              setFirstBonusPurchasedFlag()
              dispatch(fetchUserInformation())
              handleJoinStreamRedirect()
            }}
            onPurchaseFailure={() => {
              setShowFirstPurchaseBonusPopup(false)
              handleJoinStreamRedirect()
            }}
          />
        )
      }
      {
        showLimitedTimeOfferPopup && (
          <LimitedTimeOfferPopup
            onCancel={() => {
              setShowLimitedTimeOfferPopup(false)
              handleJoinStreamRedirect()
            }}
            onPurchaseSuccess={() => {
              setShowLimitedTimeOfferPopup(false)
              setFirstBonusPurchasedFlag()
              dispatch(fetchUserInformation())
              handleJoinStreamRedirect()
            }}
          />
        )
      }
      {showRoundHistoryModel && <RoundHistoryModal />}
      {showDiceSelectBetHistory && <SelectedMyBetHistory />}
      {showCrashGameHistoryModal && <AllRoundHistory />}
      {showWalletSetting && (
        <WalletSetting onClose={() => setShowWalletSetting(false)} />
      )}
      {showWalletPopup && <Wallet setShowWalletPopup={setShowWalletPopup} />}
      {profilePopup && <MyProfile setProfilePopup={setProfilePopup} />}
      {statisticPopup && <Statistics setStatisticPopup={setStatisticPopup} />}
      {bonusPopup && <Bonus setBonusPopup={setBonusPopup} />}
      {showSearchPopup && (
        <SearchPopup setShowSearchPopup={setShowSearchPopup} />
      )}
    </>
  )
}

export default React.memo(withRouter(Header))
