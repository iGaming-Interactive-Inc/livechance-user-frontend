import React from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

const GameLimitSection = () => {
  const { selectedWallet } = useSelector((state) => state.user)
  const { systemGameData } = useSelector((state) => state.gameSetting)
  const { t } = useTranslation('profile')

  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('profileSideNavigator.GameLimits')}</h1>
            <div className='list-box'>
              <div className='list-item'>
                <span className='label-text'>{t('GameLimits.minimumBet')}:</span>
                <span className='badge-text'>{`${systemGameData ? systemGameData[0].minBet[selectedWallet?.currency?.code.toUpperCase()] : null}  ${selectedWallet?.currency?.code.toUpperCase()} `}</span>
              </div>
              <div className='list-item'>
                <span className='label-text'>{t('GameLimits.maximumBet')}:</span>
                <span className='badge-text'>{`${systemGameData ? systemGameData[0].maxBet[selectedWallet?.currency?.code.toUpperCase()] : null}  ${selectedWallet?.currency?.code.toUpperCase()} `}</span>
              </div>
              <div className='list-item'>
                <span className='label-text'>{t('GameLimits.maxWinFor1Bet')}:</span>
                <span className='badge-text'>{`${systemGameData ? systemGameData[0].maxProfit[selectedWallet?.currency?.code.toUpperCase()] : null}  ${selectedWallet?.currency?.code.toUpperCase()} `}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default GameLimitSection
