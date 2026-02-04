import React from 'react'
import { useTranslation } from 'react-i18next'
import './NoStreamsBanner.scss'

const NoStreamsBanner = ({ onClick }) => {
  const { t } = useTranslation('home')

  return (
    <div className='no-streams-banner' onClick={onClick}>
      <div className='banner-content'>
        <p className='banner-subtitle'>{t('homeBanner.noStreams.subtitle')}</p>
        <h2 className='banner-title'>{t('homeBanner.noStreams.title')}</h2>
        <p className='banner-description'>{t('homeBanner.noStreams.description')}</p>
      </div>
    </div>
  )
}

export default NoStreamsBanner
