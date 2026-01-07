import React from 'react'
import { useTranslation } from 'react-i18next'
import CommonPopup from '../../../../../../components/CommonPopup'
import { CommonButton } from '../../../../../../components/CustomButton'
import './GoLiveConfirmationPopup.scss'

const GoLiveConfirmationPopup = ({ isOpen, onClose, onGoLive, onOpenRules }) => {
  const { t } = useTranslation('atomicRoulette')

  if (!isOpen) return null

  return (
    <CommonPopup
      modalCloseHandler={onClose}
      closeOnOutsideClick
      hideCloseButton
      id='go-live-modal'
      classes='go-live-confirmation-popup'
      modalBodyClasses='p-0'
      modalDialogClass='go-live-modal-dialog justify-content-center'
      modalContentClass='go-live-modal-content'
    >
      <div className='go-live-popup-content'>
        <div className='go-live-popup-header'>
          <h3>{t('goLivePopup.title')}</h3>
          <p className='subtitle'>
            {t('goLivePopup.subtitle').split(t('goLivePopup.streamingRules')).map((text, index, array) => (
              <span key={index}>
                {text}
                {index < array.length - 1 && (
                  <span
                    className='rules-link'
                    onClick={() => {
                      onOpenRules()
                      onClose()
                    }}
                  >
                    {t('goLivePopup.streamingRules')}
                  </span>
                )}
              </span>
            ))}
          </p>
        </div>

        <div className='main-content-with-footer'>
          <div className='rules-container'>
            <div className='rules-section not-allowed'>
              <h4 className='section-title'>{t('goLivePopup.notAllowed.title')}</h4>
              <ul className='rules-list'>
                <li>{t('goLivePopup.notAllowed.rule1')}</li>
                <li>{t('goLivePopup.notAllowed.rule2')}</li>
                <li>{t('goLivePopup.notAllowed.rule3')}</li>
                <li>{t('goLivePopup.notAllowed.rule4')}</li>
                <li>{t('goLivePopup.notAllowed.rule5')}</li>
                <li>{t('goLivePopup.notAllowed.rule6')}</li>
              </ul>
            </div>

            <div className='rules-section allowed'>
              <h4 className='section-title'>{t('goLivePopup.allowed.title')}</h4>
              <ul className='rules-list'>
                <li>{t('goLivePopup.allowed.rule1')}</li>
                <li>{t('goLivePopup.allowed.rule2')}</li>
                <li>{t('goLivePopup.allowed.rule3')}</li>
              </ul>
            </div>
          </div>

          <p className='footer-text'>
            {t('goLivePopup.footer')}
          </p>
          <div className='d-flex gap-3 mt-4'>
            <CommonButton
              variant='secondary'
              className='popup-btn cancel'
              label={t('goLivePopup.cancel')}
              onClick={onClose}
            />
            <CommonButton
              variant='primary'
              className='popup-btn go-live'
              label={t('goLivePopup.goLive')}
              onClick={() => {
                onGoLive()
                onClose()
              }}
            />
          </div>
        </div>
      </div>

    </CommonPopup>
  )
}

export default GoLiveConfirmationPopup
