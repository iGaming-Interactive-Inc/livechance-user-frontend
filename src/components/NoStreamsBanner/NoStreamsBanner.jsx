import React from 'react'
import { useTranslation } from 'react-i18next'
import './NoStreamsBanner.scss'

const NoStreamsBanner = ({ handleProtectedRoutes, userId }) => {
  const { t } = useTranslation('home')

  return (
    <div className='no-streams-banner'>
      <div className='banner-content'>
        <div className='text-group'>
          <div className='title-row'>
            <h4>{t('homeBanner.noStreams.title')}</h4>
          </div>
          <p>{t('homeBanner.noStreams.description')}</p>
        </div>
        <button
          className='go-live-banner-btn'
          onClick={() => handleProtectedRoutes(`/casino/game/atomic-roulette/host-stream-lobby/${userId}`)}
        >
          {t('homeBanner.noStreams.btn')}
        </button>
      </div>
    </div>
  )
}

export default NoStreamsBanner
