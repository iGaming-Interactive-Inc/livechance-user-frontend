import React, { useState, useEffect } from 'react'
import 'react-phone-input-2/lib/style.css'
import { useDispatch, useSelector } from 'react-redux'
import ProfileSideNavigator from '../ProfileWrapper/ProfileSideNavigator'
import Transaction from './Transaction'
import currencyList from '../../utils/currency.json'
import Refrerral from '../ProfileWrapper/Referral'
import { setTransactions } from '../../redux-store/redux-slices/Users/user'
import { useTranslation } from 'react-i18next'
const index = () => {
  const { user, selectedWallet } = useSelector((state) => state.user)
  const [userData, setUserData] = useState({})
  const dispatch = useDispatch()
  const { t } = useTranslation('transaction')

  useEffect(() => {
    // Set user to redux
    if (user) {
      setUserData(user)
    }
  }, [user])

  useEffect(() => {
    // Set user to redux

    return () => {
      const transaction = {
        rows: [],
        count: 0
      }
      dispatch(setTransactions(transaction))
    }
  }, [])

  return (
    <>
      <main className='main-section my-profile-page container-fluid'>
        <div className='container'>
          <div className='row'>
            <ProfileSideNavigator />
            <div className='col-md-8'>
              <section className='profile-details-section'>
                <div className='profile-details-card'>

                  <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
                  <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
                  <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

                  <div className='content-box'>
                    <div className='upper-details-box'>
                      <div className='row'>
                        <div className='col-sm-6'>
                          <div className='basic-details-box'>
                            <h6 className='basic-details-text'>
                              <span className=' icon'>
                                <img
                                  src='/assets/images/svg/icon-user.svg'
                                  className='img-fluid'
                                  alt='User  icon'
                                />
                              </span>
                              <span className='text'>
                                {userData && (userData?.firstName || 'Not Available')}
                              </span>
                            </h6>
                            <h6 className='basic-details-text'>
                              <span className=' icon'>
                                <img
                                  src='/assets/images/svg/icon-email.svg'
                                  className='img-fluid'
                                  alt='Email  icon'
                                />
                              </span>
                              <span className='text'>
                                {userData && (userData?.email || 'Not Available')}
                              </span>
                            </h6>
                          </div>
                        </div>
                        <div className='col-sm-6 d-sm-flex justify-content-sm-end'>
                          <div className='basic-details-box d-flex justify-content-between align-items-center flex-row flex-sm-column'>
                            <h6 className='balance-title'>{t('transaction.realBalance')}</h6>
                            <button
                              className='btn mainBtn'
                              data-bs-toggle='dropdown'
                              aria-expanded='false'
                            >
                              <span className='icon-left'>
                                <img
                                  src='/assets/images/svg/icon-wallet.svg'
                                  className='img-fluid'
                                  alt='Wallet  icon'
                                />
                              </span>
                              <span className='text'>
                                <span>{selectedWallet ? parseFloat(selectedWallet.amount).toFixed(6) : '0.000000'}</span>
                                <img alt='' src={currencyList[selectedWallet?.currency?.code.toLowerCase()]?.coinImg} className='mx-2' width='20' height='21' />
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <hr className='custom-hr' />
                    <Refrerral />
                  </div>
                </div>

                <div className='profile-details-card'>

                  <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
                  <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
                  <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

                  <div className='content-box'>
                    <div className='upper-details-box'>
                      <div className='basic-details-box'>
                        <h1 className='section-title'>{t('transaction.title')}</h1>
                        <Transaction />

                      </div>
                    </div>
                  </div>
                </div>
              </section>

            </div>

          </div>
        </div>

      </main>

    </>
  )
}

export default index
