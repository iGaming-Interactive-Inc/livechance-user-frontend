import React, { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router'
import { userLogout } from '../../redux-store/redux/thunk/Auth/Auth'
import { setLoader } from '../../redux-store/redux-slices/Users/user'
import { ROUTE_PATHS } from '../../utils/constants'

function ProfileSideNavigator (props) {
  const { user } = useSelector((state) => state.user)
  const history = useHistory()
  const dispatch = useDispatch()
  const { t } = useTranslation('profile')

  const handleLogOut = async () => {
    dispatch(setLoader(true))
    dispatch(userLogout(history))
  }

  return (

    <div className='col-md-4'>
      {/* <!-- PROFILE OPTIONS SECTION START --> */}
      <section className='profile-options-section'>
        <div className='profile-options-card'>
          <img src='/assets/images/stock-images/my-profile-bg-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Options BG' />
          <img src='/assets/images/stock-images/my-profile-bg-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Options BG' />
          <img src='/assets/images/stock-images/my-profile-bg-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Options BG' />
          <div className='content-box'>
            <div className='profile-img-box'>
              <div className='profile-img-box'>
                <div className='img-box'>

                  <img
                    src={`${user?.profileImageUrl
                      ? user?.profileImageUrl
                      : '/assets/images/stock-images/profile-img.png'
                    }`} className='img-fluid mx-auto d-block profile-img' alt='Profile  Img'
                  />
                </div>
                <h6 className='email-id-text'>{user?.email ? user?.email : null}</h6>
              </div>
            </div>
            <hr className='custom-hr' />
            <div className='profile-options-box'>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.ROOT ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.ROOT)}
              >

                <span className='icon'>
                  <img src='/assets/images/svg/icon-user.svg' className='img-fluid' alt='User icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.profile')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.BET_HISTORY ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.BET_HISTORY)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-bet-history.svg' className='img-fluid' alt='Bet History icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.betHistory')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.TRANSACTIONS ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.TRANSACTIONS)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-transactions.svg' className='img-fluid' alt='Transactions icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.transactions')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.DEPOSIT ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.DEPOSIT)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-deposit.svg' className='img-fluid' alt='Deposit icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.Deposit')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.CASHOUT ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.CASHOUT)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-withdraw.svg' className='img-fluid' alt='Withdraw icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.Withdraw')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.GAME_LIMITS ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.GAME_LIMITS)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-game-limits.svg' className='img-fluid' alt='Game Limits icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.GameLimits')}</span>
              </a>
              {/* <a className={`profile-options-link cursor-pointer ${window.location.pathname === '/bonus' ? 'active' : null}`}>
              <a className={`profile-options-link cursor-pointer ${window.location.pathname === '/profile/bonus' ? 'active' : null}`}>
                <span className='icon'>
                  <img src='/assets/images/svg/icon-bonus.svg' className='img-fluid' alt='Bonus icon' />
                </span>
                <span className='text'>Bonus</span>
              </a> */}
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.REFERRAL ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.REFERRAL)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-referral.svg' className='img-fluid' alt='Referral icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.Referral')}</span>
              </a>
              <a
                className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.PROFILE.CHANGE_PASSWORD ? 'active' : null}`}
                onClick={() => history.push(ROUTE_PATHS.PROFILE.CHANGE_PASSWORD)}
              >
                <span className='icon'>
                  <img src='/assets/images/svg/icon-change-password.svg' className='img-fluid' alt='Change Password icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.ChangePassword')}</span>
              </a>
              <a className={`profile-options-link cursor-pointer ${window.location.pathname === ROUTE_PATHS.TERMS_AND_CONDITION ? 'active' : null}`} onClick={() => history.push(ROUTE_PATHS.TERMS_AND_CONDITION)}>
                <span className='icon'>
                  <img src='/assets/images/svg/icon-terms-conditions.svg' className='img-fluid' alt='Terms Conditions icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.TermsConditions')}</span>
              </a>
              <a className='profile-options-link cursor-pointer' onClick={() => handleLogOut()}>
                <span className='icon'>
                  <img src='/assets/images/svg/icon-logout.svg' className='img-fluid' alt='Logout icon' />
                </span>
                <span className='text'>{t('profileSideNavigator.LogOut')}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* <!-- PROFILE OPTIONS SECTION END --> */}
    </div>

  )
}

export default memo(ProfileSideNavigator)
