import React from 'react'
import { useTranslation } from 'react-i18next'
import './UserDisclaimer.scss'

const UserDisclaimer = (props) => {
  const { setUserDisclaimerModal, userDisclaimerModal } = props
  const { t } = useTranslation('diceGame')

  return (
    <div
      className='modal fade show'
      id='user_disclaimer'
      style={{ display: 'block' }}
      onClick={() => {
        setUserDisclaimerModal(state => ({ ...state, show: false }))
      }}
    >
      <div className='modal-dialog modal-dialog-centered'>
        <div
          className='modal-content user-disclaimer' onClick={(e) => {
            e.stopPropagation()
          }}
        >
          <div className='modal-header py-3 border-0 px-4'>
            <h5 className='modal-title fs-5 text-white ms-2'><img src='/assets/images/dice/new/equalizer-control.png' alt='Img' className='me-2 mb-1' />{t('userDisclaimer.title')}</h5>
            <button
              type='button' className='btn-close btn-close-white small' onClick={() => {
                setUserDisclaimerModal(state => ({ ...state, show: false }))
              }}
            />
          </div>
          <div className='modal-body'>
            <p className='text-muted text-center'>
              {t('userDisclaimer.content')}
            </p>
            <div className='form-check terms-form'>
              <input
                className='form-check-input input-checkbox mx-2'
                type='checkbox'
                value=''
                checked={!userDisclaimerModal.showAgain}
                onChange={() => {
                  setUserDisclaimerModal(state => ({ ...state, showAgain: !state.showAgain }))
                }}
              />
              <label className='form-check-label text-muted'>
                {t('userDisclaimer.dontShow')}
              </label>
            </div>
            <div className='d-flex justify-content-center my-3'>
              <button
                className='btn btn-bet dice-bet w-50'
                onClick={() => {
                  setUserDisclaimerModal(state => {
                    return { ...state, clicked: !state.showAgain, show: false }
                  })
                }}
              >
                {t('userDisclaimer.understand')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default React.memo(UserDisclaimer)
