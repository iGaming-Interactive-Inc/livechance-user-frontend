import React from 'react'
import { useTranslation } from 'react-i18next'
import BetHistory from '../../BetHistory/BetHistory'

const BetHistoryContainer = () => {
  const { t } = useTranslation('profile')
  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('profileSideNavigator.betHistory')}</h1>
            {/* <div className='row justify-content-center'> */}
            <BetHistory />
            {/* </div> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BetHistoryContainer
