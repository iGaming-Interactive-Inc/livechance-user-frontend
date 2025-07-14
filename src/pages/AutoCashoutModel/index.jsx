import React from 'react'
import { useTranslation } from 'react-i18next'
import ErrorMessage from '../../components/ErrorMessage'
import { blockInvalidChar } from '../../utils/helper'

const AutoCashoutModel = ({
  handleClose,
  setRollOverCount,
  rollOverCount,
  roundStarted,
  confirmRollOver
}) => {
  const { t } = useTranslation('crashGame')

  const onCloseBtnClick = () => {
    handleClose(false)
  }

  return (
    <div
      className='modal fade show'
      id='logInModal'
      aria-modal='true'
      role='dialog'
      style={{ display: 'block' }}
    >
      <div className='modal-dialog modal-lg'>
        <div className='modal-content'>
          <div className='modal-body'>

            <div className='content-box'>
              <button
                type='button'
                className='btn-close rounded-circle border border-secondary btn-close-white'
                style={{ float: 'right' }}
                data-bs-dismiss='modal'
                onClick={() => onCloseBtnClick()}
              />
              <div className='row g-0'>
                <div className='col-md-12'>
                  <div className='side-content-box'>
                    <h1 className='modal-title'>{t('rollOver.title')}</h1>
                    <div className='modal-body'>
                      <div className='form-group'>
                        <input
                          type='number'
                          placeholder={t('rollOver.placeholder')}
                          className='form-control pr-0'
                          id='win_chance'
                          value={rollOverCount}
                          aria-describedby=''
                          onKeyDown={blockInvalidChar}
                          onChange={e => {
                            setRollOverCount(e.target.value)
                          }}
                        />
                        {rollOverCount > 100 && (
                          <ErrorMessage
                            className='color-red'
                            message={t('rollOver.rollsLimitMsg')}
                          />
                        )}
                        <div className='input-btn-box d-flex align-items-center'>
                          <a href='#' />
                        </div>
                      </div>
                      <div className='d-flex justify-content-center my-3 confirm-btn'>
                        <button
                          data-dismiss='modal'
                          type='button'
                          disabled={rollOverCount.length === 0 || !roundStarted}
                          onClick={confirmRollOver}
                          className='btn btn-primary'
                        >
                          {t('rollOver.confirmBtn')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AutoCashoutModel
