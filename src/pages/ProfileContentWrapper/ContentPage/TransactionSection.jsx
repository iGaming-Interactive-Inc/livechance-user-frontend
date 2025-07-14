import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import 'react-phone-input-2/lib/style.css'
import { useDispatch } from 'react-redux'
import { setTransactions } from '../../../redux-store/redux-slices/Users/user'
import Transaction from '../../Transaction/Transaction'

const TransactionSection = () => {
  const dispatch = useDispatch()
  const { t } = useTranslation('transaction')

  useEffect(() => {
    // Set user to redux
    return () => {
      dispatch(setTransactions([]))
    }
  }, [])
  return (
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
  )
}

export default TransactionSection
