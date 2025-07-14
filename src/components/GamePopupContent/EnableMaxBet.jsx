import React from 'react'
import { useTranslation } from 'react-i18next'

const EnableMaxBet = ({ handleMaxBtnEnable }) => {
  const { t } = useTranslation('gameCommon')
  return (
    <div className='d-flex justify-content-center align-items-center flex-column'>
      <p className='pera-text'>{t('maxPopup.content')}</p>
      <button type='button' className='btn secondary-btn' data-bs-dismiss='modal' aria-label='Close' onClick={handleMaxBtnEnable}>{t('maxPopup.btn')}</button>
    </div>
  )
}

export default EnableMaxBet
