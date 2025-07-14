import React, { useEffect, lazy, useState, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import {
  setSelectedWallet,
  showLoginOtpHandle
} from '../../redux-store/redux-slices/Users/user'
import Login from '../../pages/Login'
import Register from '../../pages/Register'
import Popup from '../Popup'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import { userLogout } from '../../redux-store/redux/thunk/Auth/Auth'
import { useHistory, useLocation, withRouter, NavLink } from 'react-router-dom'
import {
  getAllCurrency,
  // getEncourageWordsSetting,
  getGameSetting,
  setUpdateAffilateCount
} from '../../redux-store/redux/thunk/gameSetting'
import LoginOtpPopUp from '../../pages/QrCode/OtpPopup'
import {
  setAffilateCode,
  setShowLoginPopup,
  setShowsignUpPopup
} from '../../redux-store/redux-slices/gameSetting'
import RoundHistoryModal from '../../pages/AHOriginalsGames/CrashGame/CrashGameResultSection/RoundHistoryModel'
import WalletSetting from '../CurrencyDropdown/WalletSetting'
import { ROUTE_PATHS } from '../../utils/constants'
import Wallet from '../../pages/Wallet'
import ForgetPassword from '../../pages/ForgetPassword'
import GamePopup from '../GamePopup'
import WalletPopupContent from '../GamePopupContent/WalletPopupContent'
import './header.scss'
import '../../pages/Casino/casinoPage.scss'
import { setShowNotification, setShowSearchPopup, setShowSideBetList } from '../../redux-store/redux-slices/settings'
import { BetListIcon, UserIcon, HeaderSearchIcon, BellSolidIcon, WhiteSearch, RewardIcon, KycMenuIcon, LogOutIcon, MyProfileMenuIcon, SettingMenuIcon, TransactionMenuIcon } from '../../icons'
import { setAppendNewAllBets } from '../../redux-store/redux-slices/games'
import AllRoundHistory from '../../pages/AHOriginalsGames/CrashGame/CrashGameResultSection/AllRoundHistoryModal'
import SelectedMyBetHistory from '../../pages/AHOriginalsGames/DiceGame/components/BetHistoryModal/SelectedMyBetHistory'
import { resetCasinoLaunchData } from '../../redux-store/redux-slices/Games/casinoGame'
import useCurrentGameAllBetsSocket from '../../socket-resources/hooks/useCurrentGameAllBetsSocket'
import { getAllFavoriteGames, getCustomGameDetails } from '../../redux-store/redux/thunk/game'
import SearchPopup from '../SearchPopup'
// import { invert } from 'lodash'
import MyProfile from '../MyProfile'
import Statistics from '../Statistics'
import Bonus from '../Bonus'

const Loader = lazy(() => import('../Loader'))
const WalletSubscription = lazy(() => import('../../components/WalletSubscription'))

const Header = (props) => {
  const { showLandingPage } = props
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

  const { addToast } = useToasts()
  const history = useHistory()
  const { search } = useLocation()
  const affiliateCode = new URLSearchParams(search).get('affiliateCode')
  const { showLoginOtp, loading, showRoundHistoryModel } = useSelector(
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
  const { user, selectedWallet } = useSelector((state) => state.user)
  const { systemGameData, allCurrencies, showsignUpPopup, showLoginPopup } = useSelector((state) => state.gameSetting)
  const { showSideBetList, showSearchPopup, showNotification } = useSelector(state => state?.settings)
  const { casinoLaunchData } = useSelector(state => state.casinoGame)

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

  useEffect(async () => {
    if (token) {
      try {
        dispatch(fetchUserInformation())
        dispatch(getAllFavoriteGames({ data: { offset: 0, limit: 20 } }))
      } catch (e) {
        addToast(e.message, { appearance: 'error' })
      }
    }
  }, [token])

  useEffect(() => {
    if (affiliateCode) {
      dispatch(setShowsignUpPopup(true))
      dispatch(setAffilateCode(affiliateCode))
      dispatch(setUpdateAffilateCount({ affiliateCode }))
    }
  }, [window.location.pathname, affiliateCode])

  const handlesignUpPopClose = () => {
    if (affiliateCode && !token) {
      dispatch(setShowsignUpPopup(false))
      history.push('/')
    }
  }

  const handleLogInPopClose = () => {
    dispatch(setShowLoginPopup(false))
  }

  useEffect(() => {
    musicSoundRef.current = new Audio()
    musicSoundRef.current.src = '/assets/images/file_example_MP3_700KB.mp3'
    musicSoundRef.current.loop = true
    dispatch(getCustomGameDetails())
    if (window.location.pathname === '/signUp') {
      dispatch(setShowsignUpPopup(true))
    } else if (window.location.pathname === '/login') {
      dispatch(setShowLoginPopup(true))
    }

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
    if (user) {
      if (!selectedWallet) {
        if (user?.userSetting?.currencyId) {
          dispatch(setSelectedWallet(user?.userSetting?.currencyId))
        } else {
          const currentWallet =
            user.wallets.find((ele) => ele.primary) || user.wallets[0]
          dispatch(setSelectedWallet(currentWallet))
        }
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

  const handleLogOut = () => {
    dispatch(userLogout({ history, addToast }))
    localStorage.removeItem('rollOver')
    localStorage.removeItem('user')
  }

  const handleLogoClick = useCallback(() => {
    if (casinoLaunchData) dispatch(resetCasinoLaunchData())
  }, [casinoLaunchData])

  const handleSideBetListToggle = useCallback(() => {
    dispatch(setShowSideBetList(!showSideBetList))
  }, [showSideBetList])

  const handleShowNotification = useCallback(() => {
    dispatch(setShowNotification(!showNotification))
  }, [showNotification])

  return (
    <>
      {/* NEW HEADER DESIGN START */}
      <header className={`sticky-top ${!!showLandingPage && 'd-none'}`}>
        <nav className='navbar'>
          <div className='container p-0 px-lg-3 navbar-container'>
            <div className='d-flex justify-content-center align-items-center flex-shrink-0'>
              <NavLink to={ROUTE_PATHS.HOME} className='navbar-brand' onClick={handleLogoClick}>
                <img src='/assets/images/logo/logo-1.png' className='img-fluid mx-auto desktop-logo' alt='Brand-logo' />
                <img src='/assets/images/logo/logo-2.png' className='img-fluid mx-auto mobile-logo' alt='Brand-logo' />
              </NavLink>
              <small className='d-none d-xl-block sub-text'>- EXCLUSIVE CRYPTO BETA -</small>
            </div>
            {!!token && !isDemoGame &&
              <WalletSubscription
                handleSelectWallet={handleSelectWallet}
                setShowWalletSetting={setShowWalletSetting}
                setShowWalletPopup={setShowWalletPopup}
              />}
            <div className='menu-wrap'>
              <div className='btn-box'>
                {token
                  ? (
                    <>
                      {/* <button type='button' className='btn text-btn desktop-btn'>
                        <SearchIcon />
                        <span className='ms-2'>Search</span>
                      </button> */}
                      <NavLink
                        className='btn account-btn text-btn align-items-center after-logged-btn'
                        to={ROUTE_PATHS.REWARDS}
                      >
                        <RewardIcon />
                      </NavLink>
                      <button
                        className={`btn btn-primary search-btn text-btn border-0 after-logged-btn ${showSearchPopup ? 'active' : ''}`}
                        onClick={() => dispatch(setShowSearchPopup(true))}
                      >
                        <WhiteSearch />
                      </button>
                      <div className='dropdown'>
                        <button className='btn text-btn after-logged-btn' type='button' id='profileMenuButton' data-bs-toggle='dropdown' aria-expanded='false'>
                          <UserIcon />
                        </button>
                        <ul className='dropdown-menu dropdown-menu-end' aria-labelledby='profileMenuButton'>
                          {/* <li>
                            <a href='#' className='dropdown-item' data-bs-toggle='modal' data-bs-target='#walletModal'>
                              <img src='/assets/images/common/wallet.png' className='icon' alt='wallet' width={15} />
                              <span className='text'>Wallet</span>
                            </a>
                          </li> */}
                          <li>
                            {/* <a href='#' className='dropdown-item' onClick={() => setProfilePopup(true)}> */}
                            <NavLink to={ROUTE_PATHS.PROFILE.ROOT} className='dropdown-item'>
                              <MyProfileMenuIcon />
                              <span className='text'>My Profile</span>
                              {/* </a> */}
                            </NavLink>
                          </li>
                          {/* <li>
                            <a href='#' className='dropdown-item' onClick={() => setStatisticPopup(true)}>
                              <UserIcon />
                              <span className='text'>Statistics</span>
                            </a>
                          </li> */}
                          {/* <li>
                            <a href='#' className='dropdown-item' onClick={() => setBonusPopup(true)}>
                              <img src='/assets/images/common/wallet.png' className='icon' alt='wallet' width={15} />
                              <span className='text'>Bonus</span>
                            </a>
                          </li> */}
                          <li>
                            <NavLink to='/transactions' className='dropdown-item'>
                              <span className='icon'>
                                <TransactionMenuIcon />
                              </span>
                              <span className='text'>Transactions</span>
                            </NavLink>
                          </li>
                          <li>
                            <NavLink to='/settings' className='dropdown-item'>
                              <span className='icon'>
                                <SettingMenuIcon />
                              </span>
                              <span className='text'>Settings</span>
                            </NavLink>
                          </li>
                          <li>
                            <NavLink to={ROUTE_PATHS.KYC} className='dropdown-item'>
                              <span className='icon'>
                                <KycMenuIcon />
                              </span>
                              <span className='text'>KYC Verification</span>
                            </NavLink>
                          </li>
                          <li>
                            <a href='#' className='dropdown-item' onClick={handleLogOut}>
                              <span className='icon'>
                                <LogOutIcon />
                              </span>
                              <span className='text'>Logout</span>
                            </a>
                          </li>
                        </ul>
                      </div>
                      {/* Open bet List */}
                      <button type='button' className='btn text-btn desktop-btn after-logged-btn' id='bet-list-button' onClick={handleSideBetListToggle} title='Bet List'>
                        <BetListIcon />
                      </button>

                      {/* Open Side notification */}
                      <button
                        className={`btn btn-primary notification-btn text-btn border-0 after-logged-btn ${showNotification ? 'active' : ''}`}
                        onClick={handleShowNotification}
                      >
                        <BellSolidIcon fill='var(--gray-20)' />
                      </button>
                    </>
                    )
                  : (
                    <>
                      <button
                        className={`btn btn-primary search-btn text-btn border-0 after-logged-btn ${showSearchPopup ? 'active' : ''}`}
                        onClick={() => dispatch(setShowSearchPopup(true))}
                      >
                        <HeaderSearchIcon fill='var(--gray-20)' />
                      </button>
                      <button type='button' className='btn text-btn fw-light' data-bs-toggle='modal' data-bs-target='#loginModal'>{t('login')}</button>
                      <button type='button' className='btn secondary-btn-color signUp-btn' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('register')}</button>
                    </>
                    )}
              </div>
            </div>
          </div>
        </nav>
      </header>
      {/* NEW HEADER DESIGN END */}

      <Login showLoginPopUp={showLoginPopup} handleLogInPopClose={handleLogInPopClose} />
      <Register setShowPopup={setShowPopup} showsignUpPopup={showsignUpPopup} handlesignUpPopClose={handlesignUpPopClose} />
      <ForgetPassword />
      <GamePopup className={walletPopup && 'popupHide'} id='walletModal' title='Wallet'>
        <WalletPopupContent setWalletPopup={setWalletPopup} />
      </GamePopup>
      {loading && <Loader />}

      {showPopup && (
        // Popup after successful reset password link sent
        <Popup
          handleClose={() => {
            setShowPopup(false)
          }}
          content={t('signUp.registerEmailPopupContent')}
        />
      )}
      {/* {showsignUpPopup && <Register setShowPopup={setShowPopup} />} */}
      {showResetMailPopup && (
        <Popup
          handleClose={() => {
            setShowResetMailPopup(false)
          }}
          content={t('signin.resetMailSentSuccessContent')}
        />
      )}
      {/* {showLoginPopup && <Login />} */}

      {showLoginOtp && (
        <LoginOtpPopUp
          showPopup={showLoginOtp}
          handleClose={showLoginOtpHandle}
        />
      )}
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
